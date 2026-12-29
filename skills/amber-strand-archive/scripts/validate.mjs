#!/usr/bin/env node
/**
 * MuseKit Skill Validator
 * Verifies a web page built with this Skill against the visual contract,
 * accessibility fallbacks, offline safety, and demo placeholder cleanup.
 *
 * Usage:
 *   node scripts/validate.mjs path/to/index.html                    # Delivery mode (strict, default)
 *   node scripts/validate.mjs references/template.html --template   # Template self-check (allows demo copy)
 *   node scripts/validate.mjs path/to/index.html --allow-cdn        # Allow explicitly declared external assets
 */
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const SKILL_ROOT = resolve(__dirname, '..');

const args = process.argv.slice(2);
const templateMode = args.includes('--template');
const allowCdn = args.includes('--allow-cdn');
const targetFile = args.find((a) => !a.startsWith('--'));

if (!targetFile) {
  console.error('Usage: node scripts/validate.mjs <page.html> [--template] [--allow-cdn]');
  process.exit(2);
}

if (!existsSync(targetFile)) {
  console.error(`Error: target file not found: ${targetFile}`);
  process.exit(2);
}

const html = readFileSync(targetFile, 'utf8');
const refTokensPath = join(SKILL_ROOT, 'references', 'tokens.json');
const rootTokensPath = join(SKILL_ROOT, 'tokens.json');
const tokensPath = existsSync(refTokensPath) ? refTokensPath : rootTokensPath;
const templatePath = join(SKILL_ROOT, 'references', 'template.html');

const tokens = existsSync(tokensPath) ? JSON.parse(readFileSync(tokensPath, 'utf8')) : null;
const templateHtml = existsSync(templatePath) ? readFileSync(templatePath, 'utf8') : '';

const errors = [];
const warnings = [];

const noData = html.replace(/data:[a-z0-9.+/-]+;base64,[A-Za-z0-9+/=]+/gi, 'data:');
const css = (noData.match(/<style[\s\S]*?<\/style>/gi) || []).join('\n');
const script = (noData.match(/<script[\s\S]*?<\/script>/gi) || []).join('\n');
const markup = noData
  .replace(/<script[\s\S]*?<\/script>/gi, '')
  .replace(/<style[\s\S]*?<\/style>/gi, '');
const visibleText = markup
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/<svg[\s\S]*?<\/svg>/gi, '')
  .replace(/<[^>]+>/g, ' ')
  .replace(/\s+/g, ' ');

/* 1. External dependencies & copyright safety */
if (!allowCdn) {
  for (const m of noData.matchAll(/(?:src|href|poster|srcset)\s*=\s*["']\s*((?:https?:)?\/\/[^"']+)["']/gi)) {
    const prefix = noData.slice(Math.max(0, m.index - 40), m.index);
    if (!/<a\b[^>]*$/i.test(prefix)) {
      errors.push(`External static asset URL not allowed (violates zero-external-dependency rule): ${m[1]}`);
    }
  }
  if (/@import\s+url\(/i.test(css) && /https?:\/\//i.test(css)) {
    errors.push('Remote @import url() is not allowed in CSS');
  }
}

/* 2. Core color token contract */
if (tokens?.colors) {
  const canvasHex = tokens.colors.canvas?.hex;
  const accentHex = tokens.colors.accent?.hex;
  const lower = noData.toLowerCase();
  if (canvasHex && !lower.includes(canvasHex.toLowerCase())) {
    warnings.push(`Primary canvas color ${canvasHex} not detected; verify references/tokens.json palette adherence`);
  }
  if (accentHex && !lower.includes(accentHex.toLowerCase())) {
    warnings.push(`Primary accent color ${accentHex} not detected; verify visual highlight token`);
  }
}

/* 3. Accessibility & motion performance guards */
if (!/<html[^>]*\blang=/i.test(noData)) {
  errors.push('<html> is missing a lang attribute');
}
if (!/prefers-reduced-motion/i.test(noData)) {
  errors.push('Missing prefers-reduced-motion: reduce accessibility fallback');
}
if (!/:focus-visible/i.test(css)) {
  warnings.push('Add :focus-visible focus ring styles for keyboard accessibility');
}
if (/requestAnimationFrame/.test(script)) {
  if (!/devicePixelRatio/.test(script)) {
    warnings.push('Cap devicePixelRatio with Math.min(window.devicePixelRatio || 1, 2) in motion scripts');
  }
  if (!/visibilitychange|document\.hidden/.test(script)) {
    warnings.push('Pause requestAnimationFrame when document.hidden is true via visibilitychange');
  }
}

const imgs = [...markup.matchAll(/<img\b[^>]*>/gi)].map((m) => m[0]);
const noAltImgs = imgs.filter((tag) => !/\balt\s*=/i.test(tag));
if (noAltImgs.length > 0) {
  errors.push(`${noAltImgs.length} <img> element(s) missing an alt attribute`);
}

/* 4. Modern web platform & copy hygiene */
if (/\b100vh\b/i.test(css) && !/\b100(?:dvh|svh)\b/i.test(css)) {
  warnings.push('Pair 100vh with 100svh or 100dvh to prevent mobile browser toolbar clipping');
}
if (/\.key\s*===\s*['"]Enter['"]/.test(script) && !/isComposing/.test(script)) {
  warnings.push('Guard Enter key handlers with if (event.isComposing || event.keyCode === 229) return for CJK IME safety');
}
if (/lorem ipsum|dolor sit amet/i.test(visibleText)) {
  errors.push('Lorem ipsum placeholder copy detected; replace with real business content');
}
for (const stock of ['Your Company', 'Acme Corp', 'Jane Doe', 'John Doe']) {
  if (visibleText.includes(stock)) {
    errors.push(`Generic stock placeholder "${stock}" detected; replace with real business copy`);
  }
}

const emojiRe = /[\u{1F300}-\u{1FAFF}]/u;
const em = visibleText.match(emojiRe);
if (em) {
  warnings.push(`Emoji character detected (U+${em[0].codePointAt(0).toString(16).toUpperCase()}); use inline SVG for UI icons`);
}

/* 5. Template demo placeholder leftover detection (default strict mode) */
function extractTemplatePlaceholders(tpl) {
  if (!tpl) return [];
  const found = new Set();
  const cleanText = (raw) =>
    raw
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

  const patterns = [
    /<div class="(?:brand|hud-brand)"[^>]*>([\s\S]*?)<\/div>/i,
    /<h1[^>]*class="hero-title"[^>]*>([\s\S]*?)<\/h1>/i,
    /<p[^>]*class="eyebrow[^"]*"[^>]*>([\s\S]*?)<\/p>/i,
    /<button[^>]*class="(?:hud-btn|hud-pill)"[^>]*>([\s\S]*?)<\/button>/i
  ];

  for (const re of patterns) {
    const m = tpl.match(re);
    if (m) {
      const txt = cleanText(m[1]);
      if (txt.length >= 4) found.add(txt);
    }
  }
  return [...found];
}

if (!templateMode) {
  if (/MuseKit Digital Art (?:Preview|Skill)/i.test(noData)) {
    errors.push('Template demo title "MuseKit Digital Art Preview/Skill" is still present; replace with target site title');
  }
  const placeholders = extractTemplatePlaceholders(templateHtml);
  for (const ph of placeholders) {
    if (visibleText.includes(ph)) {
      errors.push(`Template demo placeholder "${ph}" is still present; replace with real user content`);
    }
  }
  if (/<!--\s*REPLACE:/i.test(noData)) {
    errors.push('Leftover <!-- REPLACE: ... --> slot comment detected');
  }
}

/* Output summary */
for (const w of warnings) {
  console.warn(`warn: ${w}`);
}

if (errors.length > 0) {
  for (const e of errors) {
    console.error(`error: ${e}`);
  }
  console.error(`\nFAIL: ${targetFile} has ${errors.length} error(s) to fix`);
  process.exit(1);
}

console.log(
  `PASS: ${targetFile} [${templateMode ? 'template' : 'delivery'} mode]` +
    (warnings.length ? ` (${warnings.length} warning(s))` : ' (0 warnings)')
);
