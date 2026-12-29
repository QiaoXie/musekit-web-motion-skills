---
name: sonic-ribbon-visualizer
description: "Sonic Ribbon Visualizer — dark-canvas (#07060F) digital-art web style with #EC4899 accent and native HTML5 Canvas 2D generative engine. Use to apply this visual and motion system when building a new webpage or adapting an existing web project."
---

# Sonic Ribbon Visualizer

## Visual Source of Truth (Read First)

- **File roles**: `references/tokens.json` locks exact numeric values; `references/template.html` provides the real CSS and motion engine source; this `SKILL.md` defines the visual contract, replacement checklist, and delivery workflow.
- **Extract source directly**: In `references/template.html`, locate `/* TOKENS:BEGIN */ ... /* TOKENS:END */` and `/* ENGINE:BEGIN */ ... /* ENGINE:END */` to port the native HTML5 Canvas 2D generative engine (primary mount: `canvas#stage`). Never rewrite the motion from prose alone.
- **Demo vs. production boundary**: `references/template.html` is a full-viewport demo stage. Its `html, body { overflow: hidden }` is for preview only; when the target site has scrollable content sections, remove `overflow: hidden` and mount the motion stage as a background layer or Hero stage.
- **Framework porting**: Read `references/framework-adaptation.md` when adapting React, Next.js, Vue, Astro, or multi-page projects.
- **Pre-delivery verification**: Complete `references/checklist.md` and run `node scripts/validate.mjs <target.html>`.

---

## 1. Visual Contract

- **Visual Direction**: A dark-canvas (#07060F) digital-art web style accented with #EC4899, driven by a native HTML5 Canvas 2D generative engine on `canvas#stage` with minimal corner HUD typography.
- **Non-negotiable signature structure**:
  - **Stage & canvas**: Full-viewport `#07060F` canvas hosting the native HTML5 Canvas 2D generative engine (`canvas#stage`), avoiding generic "navbar + 3-column feature cards" SaaS templates.
  - **Restrained HUD layer**: Minimal four-corner HUD (brand mark, concise navigation, single primary action pill, bottom status bar) paired with a centered focal headline; any scrollable sections below must inherit the same tokens and breathing room.
  - **Motion & interaction**: real-time `pointermove` field modulation and click-triggered state switching at 60fps without blocking clicks on business UI.
- **Implementation & copyright constraints**: 100% native WebGL / Canvas / CSS motion with zero external images, commercial font links, or third-party CDN dependencies; never copy third-party source code or trademarks.

### Color System (Locked Tokens)

| Token | Hex / Value | Target Ratio | Role |
|---|---|---|---|
| `--canvas` | `#07060F` | 74% | Primary canvas background |
| `--surface` | `#121024` | 14% | Floating surface / HUD / card container |
| `--ink-primary` | `#F5F3FF` | 8% | Primary headline and core copy (WCAG AA >= 4.5:1) |
| `--ink-secondary` | `#ACA6CF` | 3% | Secondary metadata and status labels (WCAG AA >= 4.5:1) |
| `--accent` | `#EC4899` | 1% | Visual highlight, focus state, and primary accent |
| `--border` | `rgba(236, 72, 153, 0.24)` | — | Hairline dividers and control outlines |

### Typography & Spacing Baseline
- **Display H1**: `clamp(52px, 8.5vw, 132px)`, weight `700`, line-height `0.94`; body `15px` (line-height `1.55`); use monospace for coordinates and technical metadata.
- **Grid & radii**: `8px` base unit, `1440px` max container width; card radius `12px`, control/pill radius `999px`.

---

## 2. Adaptation Workflow

### Step 1: Gather Real Business Content
Extract from the user brief or existing site: brand name, hero headline and subtitle, navigation links, primary CTA label, and content sections. Draft plausible placeholder copy only for missing secondary slots—**never invent awards/metrics and never use Lorem ipsum**—and list all drafted placeholders in your final reply for user confirmation.

### Step 2: Choose Deliverable Mode (Dual-Track)
- **No existing project (default)**: Build **one self-contained offline HTML file** directly from `references/template.html` (do not ask a stack question), replacing all demo copy and extending with the user's real sections.
- **Existing project or requested framework (React / Next.js / Vue / Astro)**: Read `references/framework-adaptation.md` and inspect existing routes and styles first. Preserve existing routes and functionality. **Never wrap the template in an `<iframe>`**; extract `canvas#stage` into an isolated client component (`pointer-events: none`, mounted as full-page background or Hero stage) with full cleanup for `requestAnimationFrame`, listeners, and WebGL context on unmount.

### Step 3: Performance, Accessibility & Modern Web Guards
- **Performance**: Cap DPR at `Math.min(window.devicePixelRatio || 1, 2)`; pause `requestAnimationFrame` on `visibilitychange` when `document.hidden` is `true`; scale down density below `768px` as needed.
- **Reduced motion (mandatory)**: Keep `@media (prefers-reduced-motion: reduce)` and JS detection to freeze on a high-craft static frame; provide visible `:focus-visible` rings and `>= 44px` tap targets on interactive controls.
- **Modern web baseline**: Pair `100vh` with `100svh` / `100dvh`; declare `<meta name="color-scheme">`; guard `Enter` handlers with `event.isComposing` for CJK IME safety; use inline SVG for UI icons, never emoji.

### Step 4: Clear Demo Placeholders (Replace Checklist)
Replace 100% of the demo strings from `references/template.html` before delivery (enforced by the validator):
- **Document `<title>`**: replace `Sonic Ribbon Visualizer · MuseKit Digital Art`
- **Top brand mark**: replace `HARMONIC // 08`
- **Navigation links**: replace `GENERATIVE ALGORITHM EDITION`
- **Top action button**: replace `RESEED ↻`
- **Hero `<h1>` title**: replace `WAVE FORM`
- **Bottom status bar**: replace `INTERACTIVE SONIC WAVE RIBBON MODE: SONIC`
- Remove any `MuseKit Digital Art Preview` or `MuseKit Digital Art Skill` demo identifiers from titles or comments.

### Step 5: Validate & Visual Review
- **Single-file HTML delivery**: Run the bundled validator and fix every `error`:
  ```bash
  node scripts/validate.mjs <output.html>
  ```
- **Framework delivery**: Run the project's own `build`, `lint`, and `typecheck` commands.
- **Browser check**: Inspect desktop (`1440×900`) and mobile (`390×844`) for zero horizontal overflow, clear contrast, unblocked clicks, and tick every box in `references/checklist.md`.
