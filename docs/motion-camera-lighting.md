# Motion Choreography, Cinematic Camera, Lighting & Shader Realism

## 1. Motion Choreography & Scroll Storytelling
- **Timing Grammar:**
  - *Micro-Feedback (hover/press/focus):* `120–180ms`, crisp deceleration `cubic-bezier(0.2, 0.8, 0.2, 1)`.
  - *UI State / Layout Transitions:* `260–420ms` or physical spring (`stiffness: 180–260, damping: 24–30`).
  - *Hero / Editorial Entrance:* Staggered `60–90ms` cadence (`500–850ms` total span), never delaying primary content visibility beyond LCP budget.
  - *Scroll Storytelling:* Use `Lenis` (`MIT`) smooth scroll + scroll progress `[0..1]` driving camera position, clip-path reveals, or image-sequence frames. Keep sticky stages bounded (`min-h-[100dvh]`) and ensure touch/keyboard scrolling never traps the user.
- **Performance Rule:** Animate GPU-composited transforms/opacity/clip-path/shader uniforms. Never animate layout properties (`top`, `left`, `width`, `height`, `margin`) inside `requestAnimationFrame` loops.
- **Accessibility Rule:** Honor `window.matchMedia('(prefers-reduced-motion: reduce)')` in JS/Three.js/Anime.js/Motion and `@media (prefers-reduced-motion: reduce)` in CSS—render the resting composed hero state immediately without disorienting parallax or camera spin.

## 2. Cinematic Camera Direction
- **Lens & Framing:**
  - Product & automotive hero shots: `50mm–85mm` equivalent FOV (`28°–38°` vertical FOV in Three.js/Blender) to eliminate wide-angle perspective distortion.
  - Architectural & spatial environments: `28mm–35mm` (`48°–60°` FOV) with vertical alignment (`camera.lookAt` leveled).
  - Reserve off-center rule-of-thirds composition when placing editorial headlines alongside a 3D subject.
- **Camera Motion Curves:**
  - Use damped interpolation (`lerp` / `damp`) for pointer parallax (`<= 3°–6°` subtle tilt, never disorienting spinning).
  - For scroll tracks, use smooth Catmull-Rom spline paths (`THREE.CatmullRomCurve3`) for position AND target lookAt so the camera arcs gracefully without gimbal snapping.

## 3. Lighting & Material Realism (Blender + WebGL)
- **Never Ship Unlit Black Voids:**
  - *Blender 5.3+:* Use `scene.view_settings.view_transform = 'AgX'`, `look = 'AgX - Medium High Contrast'`, an HDRI/EXR environment map (`World -> Environment Texture`) rotated for specular wrap, plus motivated physical `AREA` key/fill/rim lights and subtle volumetric/backdrop gradient separation.
  - *Three.js / R3F:* Enable `renderer.toneMapping = THREE.ACESFilmicToneMapping`, `renderer.toneMappingExposure = 1.0–1.2`, `renderer.outputColorSpace = THREE.SRGBColorSpace`, and **always** bind `scene.environment` via `PMREMGenerator` from a `.hdr`/`.exr` or calibrated `RoomEnvironment`.
- **Physically Based Surface Craft:**
  - Pair `baseColor` with `roughness` variation (micro-noise/anisotropy/clearcoat), `normalMap` or subtle bevel edges (`bevel width 1–3%` of feature size), and `envMapIntensity`. Real objects never have uniform `roughness=0.0` or `roughness=1.0` across every part.
  - Glass/transmission (`MeshPhysicalMaterial` `transmission`, `ior: 1.45–1.52`, `thickness`) requires environment reflections and soft backlight to read clearly.

## 4. Shaders & Procedural Effects
- Keep custom GLSL/WGSL shaders grounded in physical/optical phenomena: Fresnel rim gradients, subtle organic simplex/fBm displacement, depth-based fog, film grain (`<= 2–3%` opacity), or fluid distortion tied directly to cursor velocity / scroll delta.
- Always cap `devicePixelRatio` at `Math.min(window.devicePixelRatio, 2)` and throttle or pause `requestAnimationFrame` when `document.hidden` or off-viewport.
