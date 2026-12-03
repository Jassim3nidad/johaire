import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// All marks are abstract geometry. No financial or client information is used.
export function createLedgerModel(kind = 'ledger') {
  const group = new THREE.Group();
  group.name = `Johaire_${kind}`;
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x365b64, metalness: 0.32, roughness: 0.24, transmission: 0.46, thickness: 0.08, transparent: true, opacity: 0.74, clearcoat: 0.7, side: THREE.DoubleSide });
  const metal = new THREE.MeshStandardMaterial({ color: 0x71858c, roughness: 0.29, metalness: 0.93 });
  const ink = new THREE.MeshStandardMaterial({ color: 0x516a70, roughness: 0.5, metalness: 0.35 });
  const light = new THREE.MeshStandardMaterial({ color: 0x82e5ec, emissive: 0x31a6b4, emissiveIntensity: 0.6, roughness: 0.35, metalness: 0.25 });
  const edge = new THREE.MeshStandardMaterial({ color: 0xc2dadd, metalness: 0.8, roughness: 0.25 });
  const boxGeometry = new THREE.BoxGeometry(1, 1, 1);
  const cylinderGeometry = new THREE.CylinderGeometry(1, 1, 1, 12);
  function box(name, size, at, material = glass, parent = group) {
    const mesh = new THREE.Mesh(boxGeometry, material);
    mesh.name = name;
    mesh.scale.set(...size);
    mesh.position.set(...at);
    parent.add(mesh);
    return mesh;
  }
  function rail(name, x, y, z, height, radius = 0.045) {
    const mesh = new THREE.Mesh(cylinderGeometry, metal);
    mesh.name = name;
    mesh.scale.set(radius, height, radius);
    mesh.position.set(x, y, z);
    group.add(mesh);
  }
  function sheet(x, y, z, width, height, rows = 7, index = 0) {
    box(`Frosted ledger plate ${index}`, [width, height, 0.055], [x, y, z]);
    box(`Ledger top edge ${index}`, [width, 0.014, 0.065], [x, y + height / 2, z], edge);
    box(`Ledger outer edge ${index}`, [0.014, height, 0.065], [x + width / 2, y, z], edge);
    box(`Ledger heading ${index}`, [width * 0.36, 0.065, 0.012], [x - width * 0.2, y + height * 0.32, z + 0.04], light);
    for (let r = 0; r < rows; r++) {
      const ry = y + height * 0.17 - r * height * 0.075;
      box(`Ledger row ${index}-${r}`, [width * 0.65, 0.018, 0.012], [x + width * 0.025, ry, z + 0.04], r === 2 || r === 5 ? light : ink);
      box(`Ledger marker ${index}-${r}`, [0.06, 0.06, 0.016], [x - width * 0.35, ry, z + 0.04], r === 2 ? light : ink);
    }
    box(`Ledger column ${index}`, [0.014, height * 0.57, 0.012], [x + width * 0.17, y - height * 0.06, z + 0.045], ink);
  }
  if (kind === 'payroll-calendar') {
    box('Calendar brushed metal body', [2.8, 2.6, 0.12], [0, 0, 0], metal);
    box('Calendar glass front', [2.66, 2.42, 0.06], [0, -0.02, 0.08]);
    box('Calendar header', [2.65, 0.42, 0.065], [0, 0.94, 0.12], ink);
    for (let y = 0; y < 3; y++) for (let x = 0; x < 5; x++) {
      box('Abstract payment marker', [0.29, 0.27, 0.065], [-0.91 + x * 0.46, 0.38 - y * 0.52, 0.14], (x + y * 2) % 4 === 0 ? light : glass);
    }
    rail('Left calendar binding', -0.85, 1.23, 0.17, 0.46, 0.065);
    rail('Right calendar binding', 0.85, 1.23, 0.17, 0.46, 0.065);
  } else if (kind === 'aligned-ledgers') {
    sheet(-0.83, 0.12, 0, 1.55, 2.6, 7, 1);
    sheet(0.93, -0.12, 0.38, 1.55, 2.6, 7, 2);
    for (let n = 0; n < 3; n++) box('Illuminated reconciliation connector', [0.63, 0.025, 0.025], [0.08, 0.12 - n * 0.39, 0.42], light);
  } else {
    const count = kind === 'filing-sheets' ? 4 : kind === 'ledger-plates' ? 3 : 5;
    for (let i = count - 1; i >= 0; i--) {
      sheet(i * 0.11 - 0.2, i * 0.13 - 0.26, -i * 0.27 + 0.5, 2.65, 3.25, 8, i);
    }
    if (kind === 'ledger') {
      rail('Brushed metal spine A', -1.66, 0.01, -0.07, 3.65, 0.055);
      rail('Brushed metal spine B', 1.66, 0.01, -0.07, 3.65, 0.055);
      for (let y of [-1.27, 0, 1.27]) {
        box('Metal cross rail', [3.42, 0.05, 0.055], [0, y, -0.77], metal);
        box('Cyan reconciliation path', [0.34, 0.024, 0.72], [-1.5, y + 0.08, -0.08], light);
      }
    }
  }
  return group;
}

export function createLedgerRenderer(container, options = {}) {
  const scene = new THREE.Scene();
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: Boolean(options.capture), powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  renderer.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;';
  container.append(renderer.domElement);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
  camera.position.set(0, 0, 9.5);
  const generator = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = generator.fromScene(room, 0.04);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.5;
  room.dispose();
  generator.dispose();
  scene.add(new THREE.HemisphereLight(0xdceff1, 0x10191e, 0.8));
  const key = new THREE.DirectionalLight(0xffffff, 1.8);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const cyan = new THREE.DirectionalLight(0x4cdde9, 1);
  cyan.position.set(4, 1, 1);
  scene.add(cyan);
  const model = createLedgerModel(options.kind);
  model.rotation.set(-0.18, -0.48, -0.08);
  scene.add(model);
  let disposed = false;
  let progress = 0;
  let userRotation = 0;
  let requestedFrame = 0;
  let width = 1;
  let height = 1;
  function draw() {
    requestedFrame = 0;
    if (!disposed && !document.hidden) renderer.render(scene, camera);
  }
  function render() {
    if (!requestedFrame && !disposed) requestedFrame = requestAnimationFrame(draw);
  }
  function updatePose() {
    const angle = progress * Math.PI * 1.2;
    model.rotation.set(-0.18 + Math.sin(progress * Math.PI) * 0.12, -0.48 + angle + userRotation, -0.08 + Math.sin(progress * Math.PI * 2) * 0.06);
    const s = 0.93 + Math.sin(progress * Math.PI) * 0.05;
    model.scale.setScalar(s);
    render();
  }
  function resize() {
    width = Math.max(1, container.clientWidth);
    height = Math.max(1, container.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = camera.aspect < 0.8 ? 11.2 : 9.5;
    camera.updateProjectionMatrix();
    render();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  resize();
  let startX = null;
  let startRotation = 0;
  function down(event) {
    if (event.pointerType === 'touch') return;
    startX = event.clientX;
    startRotation = userRotation;
    renderer.domElement.setPointerCapture(event.pointerId);
  }
  function move(event) {
    if (startX === null) return;
    userRotation = startRotation + (event.clientX - startX) * 0.008;
    updatePose();
  }
  function up() { startX = null; }
  renderer.domElement.addEventListener('pointerdown', down);
  renderer.domElement.addEventListener('pointermove', move);
  renderer.domElement.addEventListener('pointerup', up);
  renderer.domElement.addEventListener('pointercancel', up);
  function lost(event) {
    event.preventDefault();
    container.dispatchEvent(new CustomEvent('ledgerunavailable', { bubbles: true }));
  }
  renderer.domElement.addEventListener('webglcontextlost', lost);
  function visibility() { if (!document.hidden) render(); }
  document.addEventListener('visibilitychange', visibility);
  return {
    model, renderer, scene, camera,
    setProgress(value) { progress = Math.max(0, Math.min(1, Number(value) || 0)); updatePose(); },
    setPulse(value) { cyan.intensity = 1 + Math.max(0, Math.min(1, value)) * 0.4; render(); },
    rotate(delta) { userRotation += delta; updatePose(); },
    render,
    capture() { renderer.render(scene, camera); return renderer.domElement.toDataURL('image/png'); },
    dispose() {
      disposed = true;
      if (requestedFrame) cancelAnimationFrame(requestedFrame);
      resizeObserver.disconnect();
      document.removeEventListener('visibilitychange', visibility);
      renderer.domElement.removeEventListener('pointerdown', down);
      renderer.domElement.removeEventListener('pointermove', move);
      renderer.domElement.removeEventListener('pointerup', up);
      renderer.domElement.removeEventListener('pointercancel', up);
      renderer.domElement.removeEventListener('webglcontextlost', lost);
      const geometries = new Set();
      const materials = new Set();
      model.traverse(child => { if (child.isMesh) { geometries.add(child.geometry); materials.add(child.material); } });
      geometries.forEach(g => g.dispose());
      materials.forEach(m => m.dispose());
      environment.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}

// Parent owns the continuous scene container's left/right position so that it
// can align to the actual content breakpoints. This API rotates the same mesh.
export const initLedger = createLedgerRenderer;
