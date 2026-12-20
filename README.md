# Folio

Night archive of ongoing Pitchfork-and-Torch research desks.

Live: https://folio.jonbailey.xyz/

This site is a full-canvas 3D hall. Scroll walks the aisle. The notes themselves stay on GitHub.

## Install

Node.js 20 or newer.

```bash
npm install
npm test
npm run build
```

## Usage

`npm run dev` opens a local preview. Scroll to walk the hall, or step desk by desk with the arrow keys, Page Up / Page Down, Home, and End. Each desk links to the public notes.

`npm run build` writes the site into `dist/`. `npm run typecheck` checks the TypeScript.

## Fallbacks

- JavaScript off, no WebGL, or a failed load: the homepage prints the desks as a plain dossier.
- Reduced motion, or a scene error after boot: a still poster stands in for the walking camera. Captions and links keep working.
- Unknown address: `public/404.html`, with links back to every desk.
- A plain copy is always at `/a11y`.

## Desks

- [liber-research](https://github.com/Pitchfork-and-Torch/liber-research) - Liber Primus hypothesis lab. Not a solve.
- [voynich-research](https://github.com/Pitchfork-and-Torch/voynich-research) - Beinecke MS 408 notes. Not a translation.
- [INSTAR](https://instar.jonbailey.xyz/) - Desk 03, the school. Seven molts. Not a recruiter.
- [Gauntlet](https://github.com/Pitchfork-and-Torch/liber-research) - Desk 04. Eight named cipher families burned 2026-08-14: outguess, book-index, running-key, periodic, columnar, word-unit, acrostic, homophonic. All FAIL. Not a new method. No ninth family.

## Honesty

No new Liber Primus plaintext. No Voynich language, plant, or crib. Hall pages are invented set dressing.

Plain dossier (no canvas): https://folio.jonbailey.xyz/a11y

## Stack

Vite, React, Three.js (WebGL), React Three Fiber, Lenis, Motion, Zustand.

Self-hosted Clash Display and Satoshi are Fontshare faces under the ITF Free Font License. Do not resell the font files.

## Tests

`npm test` runs `scripts/cook_check.mjs`. It locks six desks, eight gauntlet families (all FAIL, no ninth), skip+main landmarks, honesty copy, the fallback pages, and the response headers. Cipher engines live in liber-research, not this hall.

## License

MIT. Copyright (c) 2026 Pitchfork-and-Torch.
