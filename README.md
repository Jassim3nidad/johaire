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
- `public/hero-poster.webp`: static studio composition for sharing and the portrait fallback; `scripts/poster.html` contains the reproducible layout.
- `public/hero-orbit.mp4`: 20.04-second, 1280×720, silent Higgsfield Seedance 2.5 orbit. `public/orbit-poster.webp` is its first decoded frame. The opening instead displays `public/orbit-opening-hq.webp`, a 2560×1440 WebP made from the original generated still, with a matching inline SVG silhouette to put the live title behind the subject. The high-resolution still fades into the footage as the orbit starts.
- `src/ledger.js`: genuine modeled glass ledger, with mouse drag and keyboard-accessible rotation buttons. The same object moves through About, Services, and Case Studies.
- `public/ledger.glb`: optimized, reusable GLB (approximately 21 KB). `node scripts/create-ledger.mjs` recreates it and the five transparent PNGs, using Three.js and installed Edge.
- Reduced motion, small screens, or unavailable WebGL keep the text and still renders usable. The OS motion preference takes precedence. The page also renders useful content with JavaScript disabled.

### Video status

The orbit was generated and integrated on December 4, 2026 using Higgsfield's free unlimited allowance at 720p. The opening still used GPT Image 2.5 at medium quality; the orbit used Seedance 2.5 with matching start/end references. Both cost 0 credits. Prompts, job IDs, and source details are saved in `assets/higgsfield-production.json`; original media is retained in `assets/orbit-original.mp4` and `assets/orbit-opening.png`.

`public/media.json` activates the optimized video. It is encoded as H.264 (CRF 20, 12-frame GOP at 24 fps, scene-cut keyframes disabled, faststart, no audio), approximately 5 MB. The title fades over the held opening frame before playback starts at 12% scroll progress. Four passages occupy progress windows 0.18–0.36, 0.38–0.55, 0.59–0.77, and 0.79–0.955. The remaining scroll drives the video through to its frontal return. Seeking works in both directions without intercepting scrolling.

The private host initially reported a zero-length video seek range despite buffering the file. The loader now fetches the complete MP4 and assigns a `blob:` URL so scrolling can seek independently of host byte-range support. A failed fetch leaves the portrait fallback usable. The title fade no longer applies a blur filter. Higher-resolution moving footage is still unavailable: a user-approved 10-credit 1080p enhancement was rejected by Higgsfield's trial entitlement before a job was created.

Mobile (900px and below), reduced-motion, and data-saving visitors keep the static portrait and readable service panels without requesting the video. A video load error restores the portrait choreography. Resizing to desktop or enabling motion starts video loading when eligible. Browser checks covered forward/reverse seeks, all four passages, the motion toggle, desktop/mobile transitions, no video downloads for mobile/reduced-motion initial loads, and forced media failure. Layouts were inspected at 1440×900 and 1024×768. The footage is an AI reconstruction; side/back details are inferred from the supplied front portrait.

## Content provenance

The supplied résumé is authoritative. Role dates are April 2025–Present (Clarity Tax) and April 2023–January 2024 (Optimum). The older presentation has conflicting Optimum dates and older summary text, which are not used. Australian topics are explicitly labeled as training. Case studies are anonymized résumé-backed examples without invented metrics. Sample screenshots from the slide deck are excluded to preserve client privacy. No LinkedIn link is published without further URL verification.

## Portrait generation prompt

Built-in image generation, identity-preserving edit: photorealistic professional portrait on transparent background; supplied man as the sole identity reference; preserve facial features, natural skin tone, hairstyle, build, cream barong, and dark trousers. Face forward, relaxed closed-mouth expression, holding a slim graphite tablet at waist height. Three-quarter standing composition with space around the head and arms. Low-key studio key light, subtle cool rim light, natural colors, precise alpha edges. No background, text, logos, readable data, or added jewelry.
