# Delivery Checklist · Scriptorium Blackletter Ink

Tick every item before delivering to the user:

## 1. Visual Contract & Token Fidelity
- [ ] Ported the native HTML5 Canvas 2D generative engine (`canvas#stage`) directly from `references/template.html` (`TOKENS` & `ENGINE` blocks), without degrading to a static background or generic 3-column SaaS layout.
- [ ] Followed `references/tokens.json` palette (canvas `#F2EBD9`, accent `#9C2323`) with WCAG AA >= 4.5:1 contrast (baseline: primary 15.13:1, secondary 7.71:1).
- [ ] Maintained restrained HUD/content hierarchy with no overlapping or clipped text.

## 2. Business Copy & Placeholder Cleanup
- [ ] Replaced 100% of the demo strings listed in `SKILL.md` Replace Checklist (title, brand, nav, button, hero copy, status bar).
- [ ] Zero leftover `MuseKit Digital Art Preview/Skill`, `Lorem ipsum`, `Your Company`, or invented awards/metrics.
- [ ] Listed any drafted placeholder copy in the final reply for user confirmation.

## 3. Motion Performance & Accessibility
- [ ] Motion stage uses `pointer-events: none` (or scoped delegation) and never blocks links, buttons, or form controls.
- [ ] Capped `devicePixelRatio <= 2` and paused `requestAnimationFrame` when `document.hidden` is true (with full unmount cleanup in framework components).
- [ ] Implemented `prefers-reduced-motion: reduce` static high-craft fallback.
- [ ] Visible `:focus-visible` focus rings, `>= 44px` tap targets, meaningful `alt` on all images, and inline SVG icons instead of emoji.

## 4. Compliance, Responsive & Automated Validation
- [ ] Zero external third-party images, commercial font links, or undeclared CDN dependencies.
- [ ] Verified at desktop (`1440×900`) and mobile (`390×844`) with no horizontal scroll and zero console errors.
- [ ] Single-file HTML passes `node scripts/validate.mjs <output.html>` (`PASS`); framework port passes its own `build` / `lint`.
