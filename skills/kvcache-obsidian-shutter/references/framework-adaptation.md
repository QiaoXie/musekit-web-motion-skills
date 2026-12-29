# Framework Adaptation Guide (MuseKit Skill)

When there is no existing project, default to delivering a **single self-contained HTML file** built from `references/template.html` (do not ask a stack question).
When the user **already has a project** or **explicitly requests a framework** (React / Next.js / Vue / Astro / multi-page vanilla site), follow this guide.

---

## 1. Pre-Integration Check (Never Break Existing Business Logic)
1. Inspect the target project's `package.json`, routing directory, global stylesheets (CSS Variables / Tailwind config), and entry/hero components first.
2. Preserve existing routes, core business interactions, copy structure, and the project's package manager. Never silently migrate frameworks or delete unrelated files.
3. **Never wrap `references/template.html` in an `<iframe>`** or inject the entire raw HTML document via `dangerouslySetInnerHTML`. Port the visual system into real components and design tokens.

---

## 2. Two Mounting Modes (Pick by Page Type)

### Mode A: Full-Viewport Background Stage (Brand Sites, Portfolios, Campaign Pages)
- Encapsulate the motion stage (`<canvas>` or stage root) as an independent background layer component:
  - `position: fixed; inset: 0; z-index: 0; pointer-events: none;`
- Place business content in `position: relative; z-index: 10;` so buttons, forms, and links are never blocked by the canvas.
- If the motion reacts to the pointer, listen to `pointermove` / `pointerdown` on `window` rather than requiring pointer events on the canvas itself.

### Mode B: Hero Stage (Existing Content-Heavy / SaaS / Docs / E-Commerce Sites)
- Scope the motion stage to the Hero container:
  - Hero container: `position: relative; min-height: 100svh; overflow: hidden;`
  - Canvas: `position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none;`
- Apply `references/tokens.json` (`--canvas`, `--surface`, `--ink-primary`, `--ink-secondary`, `--accent`, `--border`) to the sections below for whole-site visual cohesion.

---

## 3. Stack-Specific Implementation Rules

### React / Next.js (App Router + TypeScript)
- **Client boundary**: Add `'use client'` at the top of the motion stage component; keep static copy and layout in Server Components.
- **Hydration safety**: Keep all `window`, `document`, `devicePixelRatio`, and `matchMedia` reads inside `useEffect`.
- **Full lifecycle cleanup (mandatory)**:
  - Use `useRef<HTMLCanvasElement | null>(null)` instead of global `document.getElementById`.
  - In `useEffect` cleanup: call `cancelAnimationFrame(rafId)`, remove all `window`/`document` listeners (`resize`, `pointermove`, `visibilitychange`), disconnect `ResizeObserver`, and for WebGL call `gl.getExtension('WEBGL_lose_context')?.loseContext()` to prevent GPU context leaks on HMR or route changes.
- **Token injection**: Define the `references/tokens.json` custom properties on `:root` in `globals.css`. If using Tailwind v4 (`@theme`) or v3 (`tailwind.config`), point semantic color tokens to those CSS Variables instead of duplicating hex values.

### Vue 3 (SFC + `<script setup>`)
- Use `const canvasRef = ref<HTMLCanvasElement | null>(null)` and start the render loop in `onMounted`.
- Clean up `requestAnimationFrame`, listeners, and `ResizeObserver` in `onBeforeUnmount`.
- Declare `:root` tokens in the global CSS entry (e.g. `src/assets/main.css`), decoupled from component `scoped` styles.

### Astro
- Keep static typography and content sections as zero-JS `.astro` markup.
- Mount only the motion stage as a lightweight `<script>` or `client:visible` / `client:idle` island, and clean up the loop on `astro:before-swap` when View Transitions are enabled.

### Multi-Page Vanilla HTML / CSS / JS
- Map `references/tokens.json` to a shared `tokens.css`.
- Extract the `/* ENGINE:BEGIN..END */` script from `references/template.html` into an ES module exporting `mountStage(container, options)` that returns a `destroy()` cleanup function, avoiding global `window` pollution.

---

## 4. Performance, Accessibility & Modern Web Baseline (All Stacks)
- **DPR cap**: `const dpr = Math.min(window.devicePixelRatio || 1, 2)` to prevent GPU overload on 3x displays.
- **Background pause**: Listen to `visibilitychange` and pause `requestAnimationFrame` when `document.hidden` is `true`.
- **Mobile scaling**: Below `768px`, reduce particle count, grid density, or shader step count as needed to maintain 60fps.
- **Reduced motion (mandatory)**: Check `window.matchMedia('(prefers-reduced-motion: reduce)').matches`; when `true`, render a single high-craft static frame and stop continuous loops.
- **Viewport & input safety**:
  - Pair `100vh` with `100svh` or `100dvh` to avoid mobile browser toolbar clipping.
  - Ensure visible `:focus-visible` rings and `>= 44px` tap targets on interactive controls.
  - Guard `Enter` key handlers with `if (event.isComposing || event.keyCode === 229) return;` for CJK IME safety.

---

## 5. Pre-Delivery Verification
1. Run the project's own build, lint, and typecheck commands.
2. Inspect desktop (`1440×900`) and mobile (`390×844`): no horizontal scroll, smooth motion, text contrast >= 4.5:1, and zero demo placeholder text left over from `references/template.html`.
3. Tick every item in `references/checklist.md` and list all modified files plus any drafted placeholder copy for the user to confirm.
