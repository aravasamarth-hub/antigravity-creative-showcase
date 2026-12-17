# Third-Party & Multi-License Notices

This repository separates web components (`MIT`) from Blender `bpy` automation scripts (`GPL-3.0-or-later`) and local-only public-domain assets (`CC0 1.0`):

- **Web Components & Demos (`src/`, `demos/`, `docs/`)**: Original source licensed under `MIT`, built with:
  - **Three.js** (`MIT`) — WebGL 3D & GLSL shader rendering
  - **Anime.js** (`MIT`) — Timeline & SVG choreography
  - **Motion** (`MIT`) — Spring physics & layout transitions
  - **Lenis** (`MIT`) — Weighted smooth scrolling
  - **Matter.js** (`MIT`) — 2D rigid-body physics
  - **React / React DOM / Vite / TypeScript** (`MIT`)
  - **Lucide Icons** (`ISC`)
- **Blender Python API Scripts (`blender-gpl3/`)**: Licensed separately under `GPL-3.0-or-later` because they import Blender's `bpy` runtime (`Blender` is `GPL-3.0`). See `blender-gpl3/LICENSE`.
- **Poly Haven HDRIs & PBR Maps**: `CC0 1.0` (cached locally in `D:\antigravity-tools\creative-assets\`; not stored as large binaries in Git).
- **FFmpeg CLI (`demos/06-cinematic-motion-graphics/`)**: External CLI process (`GPL-3.0` full build when invoked on Windows); script wrapper itself uses Python stdlib `subprocess`.
