# Adaptive Creative Art Direction & Visual Craft

## 1. Adaptive Art Direction Workflow (Autonomous per Project)
Before authoring UI, CSS, shaders, or 3D scenes:
1. **Deconstruct Brief & Audience:** Define emotional register (e.g., clinical precision, warm luxury hospitality, kinetic industrial engineering, avant-garde experimental studio, playful tactile product).
2. **Retrieve References & Library:** Study relevant entries in `D:\antigravity-creative-core\research\` and `D:\antigravity-creative-core\library\index.json`.
3. **Explore 3 Distinct Directions Internally:**
   - Direction A: Editorial / Typographic restraint
   - Direction B: Tactile / Material-rich physicality
   - Direction C: Spatial / Interactive 3D or kinetic showcase
   Select the single strongest concept matching audience, brand, and performance budget.
4. **Produce Internal `UI-SPEC`:** Lock palette tokens, type pairings, grid/spacing rhythm, lighting mood, camera specs, motion budget, medium choice, and reduced-motion behavior.
5. **Brand Preservation Gate (Existing Projects Only):**
   - Capture desktop (`1440x900`), tablet (`768x1024`), and mobile (`390x844`) baseline screenshots first.
   - Inventory existing brand colors, fonts, photography/3D fidelity, and key interactions.
   - Upgrade craft, spacing, polish, and performance **without** erasing established identity unless the owner explicitly requested a redesign.
   - Never replace a photorealistic asset or scene with dark low-poly primitives.

## 2. Color Theory & Visual Psychology
- **Mood-Driven Ground Surfaces (Zero Universal Default):**
  - *Editorial / Luxury Light:* Warm ivory/limestone (`#F6F3EC`, `#FAF8F4`), deep ink (`#141413`), muted olive/terracotta/burgundy/brass accent.
  - *Architectural / Technical Studio:* Cool alabaster (`#F4F5F7`) or slate-charcoal (`#111317`) with hairline `1px` structural borders and one disciplined signal accent.
  - *Deep Obsidian Showcase (only when justified by photography/3D light emission):* Rich neutral off-black (`#0B0D10`, never raw `#000000` everywhere) paired with warm specular rim highlights so surfaces never crush to featureless void.
- **Luminance & Contrast Discipline:**
  - Body text contrast `>= 4.5:1`; display/UI controls `>= 3:1` (WCAG 2.2 AA).
  - Over 3D canvases or video, reserve quiet negative-space zones or calibrated gradient scrims (`rgba(..., 0.55)` feathering to `0`) so headlines stay razor-sharp.
  - **60 / 30 / 10 Rule:** 60% primary canvas/negative space, 30% secondary structural surface/supporting tone, <= 10% singular accent reserved for focal CTAs and state indicators.

## 3. Editorial Typography & Optical Alignment
- **Intentional Pairings (OFL / Free Commercial Fonts):**
  - *Luxury Editorial:* `Instrument Serif` or `Fraunces` (display) + `Plus Jakarta Sans` or `DM Sans` (body).
  - *Kinetic Studio / Experimental:* `Syne` or `Space Grotesk` (display) + `Plus Jakarta Sans` (body) + `JetBrains Mono` (telemetry/specs).
  - *Product / App UI:* `Geist` or `Plus Jakarta Sans` + `JetBrains Mono` (`font-variant-numeric: tabular-nums` on counters/prices/metrics).
- **Scale & Measure:**
  - Display: `clamp(2.5rem, 6vw, 6.25rem)`, line-height `0.94–1.05`, tracking `-0.025em` to `-0.04em`.
  - Body: `1rem–1.125rem`, line-height `1.55–1.65`, measure `52ch–66ch`.
- **Optical Alignment:**
  - Compensate left optical overhang on large rounded/serif capitals (`text-indent` / negative margin `-0.04em`).
  - Visually center icons inside circular/pill buttons (e.g., `+1px` right nudge on play triangles).
  - Never truncate essential labels or stack mismatched x-heights on the same baseline without `align-items: baseline`.

## 4. Composition, Hierarchy & Restraint
- **Focal Dominance:** One unmistakable primary focal zone per viewport; avoid competing boxes of equal visual weight.
- **Negative Space as Structure:** Generous breathing room (`clamp(4rem, 10vw, 9rem)` section padding) signals confidence and luxury; use crisp grids (`12`-column editorial or `2`-column asymmetric split) rather than monotonous 3-card rows.
- **Anti-Slop Bans:**
  - No unrequested dark mode + purple/cyan neon glows.
  - No decorative fake telemetry dashboards, invented percentages, or dead placeholder controls.
  - No gratuitous glassmorphism stacked over noisy backgrounds.
  - No excessive perpetual bouncing/pulsing that fatigues reading.
