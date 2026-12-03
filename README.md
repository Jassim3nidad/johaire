# Johaire A. Pangandaman, CPA

A responsive accounting and bookkeeping portfolio built with Vite, accessible HTML/CSS, and a custom Three.js ledger sculpture.

## Run

```sh
npm ci
npm run dev
npm run check
npm run build
npm run preview
```

`dist/` is a standalone static website, deployable on Vercel or other static hosting. No keys, backend, or environment variables are required. The source repository is https://github.com/Jassim3nidad/johaire.git.

## Media and interaction

- `public/portrait.webp`: optimized AI-assisted tablet portrait, created with the built-in image generator using the supplied cutout as the sole identity reference. Source images are retained in `assets/`.
- `public/hero-poster.webp`: static studio composition; `scripts/poster.html` contains the reproducible layout.
- `src/ledger.js`: genuine modeled glass ledger, with mouse drag and keyboard-accessible rotation buttons. The same object moves through About, Services, and Case Studies.
- `public/ledger.glb`: optimized, reusable GLB (approximately 21 KB). `node scripts/create-ledger.mjs` recreates it and the five transparent PNGs, using Three.js and installed Edge.
- Reduced motion, small screens, or unavailable WebGL keep the text and still renders usable. The OS motion preference takes precedence. The page also renders useful content with JavaScript disabled.

### Video status

The requested Seedance 2.5 orbit video was **not produced**. Higgsfield connected successfully on December 3, 2026, but GPT Image 2.5 generation was rejected because it requires Basic or higher. The account reported a Free plan with 10 credits; the proposed 20-second, 1080p Seedance 2.5 orbit was quoted at 320 credits. No generation job started. Prepared prompts and parameters are saved in `assets/higgsfield-production.json`. The current hero uses an animated still, not a true 360-degree human orbit. All four passages and objects are implemented.

When the footage is available, place an optimized H.264 MP4 in `public/`, update `public/media.json` with its path, and replace the poster/foreground mask with the matching opening frame. `src/main.js` includes eased, bidirectional scroll seeking with no scroll interception. Short GOPs (roughly 0.25–0.5 seconds), a faststart MP4, and no audio are recommended. Verify face/body clearance and copy timing against the actual clip; the four passages currently occupy progress ranges 0.13–0.345, 0.345–0.56, 0.56–0.775, and 0.775–0.99. Real video reverse scrubbing cannot be verified without the final video.

## Content provenance

The supplied résumé is authoritative. Role dates are April 2025–Present (Clarity Tax) and April 2023–January 2024 (Optimum). The older presentation has conflicting Optimum dates and older summary text, which are not used. Australian topics are explicitly labeled as training. Case studies are anonymized résumé-backed examples without invented metrics. Sample screenshots from the slide deck are excluded to preserve client privacy. No LinkedIn link is published without further URL verification.

## Portrait generation prompt

Built-in image generation, identity-preserving edit: photorealistic professional portrait on transparent background; supplied man as the sole identity reference; preserve facial features, natural skin tone, hairstyle, build, cream barong, and dark trousers. Face forward, relaxed closed-mouth expression, holding a slim graphite tablet at waist height. Three-quarter standing composition with space around the head and arms. Low-key studio key light, subtle cool rim light, natural colors, precise alpha edges. No background, text, logos, readable data, or added jewelry.
