# andreasoto.dev

My portfolio. The home page is a galaxy: every project, role and skill is a star, and the lines between them are the connections. Projects open out of their star.

Live at [andreasoto.dev](https://andreasoto.dev).

## What's in here

- `src/components/Galaxy.tsx`: the home page. A Canvas 2D star map with a WebGL black hole in the middle. The black hole is a raymarched Schwarzschild lens with a blackbody accretion disk and Doppler beaming. If WebGL is off, it falls back to pre-rendered frames of the same shader.
- `src/components/ProjectReveal.tsx`: the project pages, with real screenshots, photos and recordings where I have them.
- `src/components/CudaChart.tsx`: HBM traffic for standard attention and my Flash Attention kernel, measured on an NVIDIA T4.
- `src/components/ArchDiagram.tsx` and `src/data/architectures.ts`: the architecture diagrams, drawn as metro maps from plain data.
- `src/data/`: all the content (projects, the galaxy graph and the diagrams), kept apart from the layout.

## Stack

React 18, TypeScript, Vite, Framer Motion for page transitions, and hand-written canvas and WebGL for everything that moves. Hosted on Vercel, and the contact form goes through Formspree.

## Running it

```bash
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. Security headers and the content security policy live in `vercel.json`.
