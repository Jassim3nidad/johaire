import fs from 'node:fs/promises';
import path from 'node:path';
import { createLedgerModel } from '../src/ledger.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { createServer } from 'vite';
import { chromium } from '@playwright/test';

// GLTFExporter uses FileReader in browsers. This equivalent supports its two
// Blob operations when exporting deterministic geometry on Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then(value => { this.result = value; this.onloadend?.(); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then(value => { this.result = `data:${blob.type};base64,${Buffer.from(value).toString('base64')}`; this.onloadend?.(); }); }
};
const root = process.cwd();
await fs.mkdir(path.join(root, 'public'), { recursive: true });
const model = createLedgerModel();
const glb = await new GLTFExporter().parseAsync(model, { binary: true });
await fs.writeFile(path.join(root, 'public/ledger.glb'), Buffer.from(glb));
const header = Buffer.from(glb);
if (header.readUInt32LE(0) !== 0x46546c67 || header.readUInt32LE(4) !== 2 || header.readUInt32LE(8) !== header.length) throw new Error('Invalid GLB header');
console.log(`Exported ledger.glb (${header.length.toLocaleString()} bytes)`);

const server = await createServer({ root, configFile: false, server: { host: '127.0.0.1', port: 5188, strictPort: true }, plugins: [{ name: 'ledger-render-route', configureServer(server) { server.middlewares.use('/__ledger_assets', (_req, res) => {
  res.setHeader('Content-Type', 'text/html');
  res.end('<!doctype html><html><body style="margin:0;background:transparent"><div id="art" style="width:1000px;height:1000px"></div><script type="module">import {createLedgerRenderer} from "/src/ledger.js"; window.makeAsset = (kind) => {window.asset?.dispose();window.asset = createLedgerRenderer(document.getElementById("art"), {kind, capture:true});return true;};</script></body></html>');
}); } }] });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 1000, height: 1000 }, deviceScaleFactor: 1 });
  page.on('pageerror', error => console.error(error.message));
  await page.goto('http://127.0.0.1:5188/__ledger_assets');
  await page.waitForFunction(() => typeof window.makeAsset === 'function');
  for (const [kind, file] of [['ledger', 'ledger-still'], ['ledger-plates', 'ledger-plates'], ['payroll-calendar', 'payroll-calendar'], ['filing-sheets', 'filing-sheets'], ['aligned-ledgers', 'aligned-ledgers']]) {
    await page.evaluate(kind => window.makeAsset(kind), kind);
    await page.waitForTimeout(100);
    const data = await page.evaluate(() => window.asset.capture());
    await fs.writeFile(path.join(root, `public/${file}.png`), Buffer.from(data.split(',')[1], 'base64'));
    console.log(`Rendered ${file}.png`);
  }
} finally {
  await browser?.close();
  await server.close();
}
