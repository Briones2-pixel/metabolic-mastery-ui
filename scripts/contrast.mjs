// Checks WCAG contrast for every text/background pair the components use, in both themes.
// Reads src/tokens.json. Writes docs/contrast.json (shown on the docs page). Exit code 1 if any pair fails.
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url);
const t = JSON.parse(readFileSync(new URL("src/tokens.json", root)));

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const lum = ([r, g, b]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
const mix = (fg, bg, pct) => fg.map((c, i) => Math.round(c * pct / 100 + bg[i] * (1 - pct / 100)));

// [foreground, background, kind, where]. Background "x-soft@y" = soft tint of x laid over y.
const pairs = [
  ["ink", "canvas", "text", "Headings on page"], ["ink", "surface", "text", "Headings in cards"], ["ink", "raised", "text", "Text in inner panels, coach bubble"], ["ink", "sunken", "text", "Text in phone frames, code"],
  ["secondary", "canvas", "text", "Body on page"], ["secondary", "surface", "text", "Body in cards"], ["secondary", "raised", "text", "Body in card footers"], ["secondary", "sunken", "text", "Code blocks"],
  ["muted", "canvas", "text", "Captions on page"], ["muted", "surface", "text", "Help text, labels"], ["muted", "raised", "text", "Labels in stats, rows"],
  ["accent-text", "canvas", "text", "Orange words, H2"], ["accent-text", "surface", "text", "Table headers, links in cards"], ["accent-text", "raised", "text", "Row values in phone mock-ups"],
  ["on-accent", "accent", "text", "Primary button, client bubble"], ["on-accent", "accent-hover", "text", "Primary button hover"],
  ["on-danger", "danger", "text", "Destructive button"],
  ["on-inverse", "inverse", "text", "Tooltip, toast"],
  ["success", "surface", "text", "Positive delta"], ["danger", "surface", "text", "Error text, negative delta"], ["warning", "surface", "text", "Warning text"], ["info", "surface", "text", "Info text"],
  ["accent-text", "accent-soft@surface", "text", "Accent badge"], ["success", "success-soft@surface", "text", "Success badge"], ["warning", "warning-soft@surface", "text", "Warning badge"],
  ["danger", "danger-soft@surface", "text", "Danger badge"], ["info", "info-soft@surface", "text", "Info badge"], ["muted", "raised", "text", "Neutral badge"],
  ["ink", "info-soft@canvas", "text", "Alert title"], ["secondary", "warning-soft@canvas", "text", "Alert body (warning)"], ["secondary", "danger-soft@canvas", "text", "Alert body (danger)"], ["ink", "accent-soft@surface", "text", "Selected table row"],
  ["strong", "surface", "ui", "Input, checkbox, switch borders"], ["strong", "canvas", "ui", "Secondary button border"],
  ["focus", "canvas", "ui", "Focus ring on page"], ["focus", "surface", "ui", "Focus ring in cards"],
  ["accent-graphic", "raised", "ui", "Progress bar fill on its track"], ["accent-graphic", "surface", "ui", "Checked checkbox, radio, switch"], ["on-accent", "accent-graphic", "ui", "Check mark on checked box"], ["success", "raised", "ui", "Success progress fill"],
];

const result = {};
let fails = 0;
for (const mode of ["light", "dark"]) {
  const c = (k) => hex(t.color[k][mode]);
  const bg = (k) => { if (!k.includes("@")) return c(k); const [soft, under] = k.split("@"); const s = t.soft[soft]; return mix(c(s.base), c(under), s[mode]); };
  result[mode] = pairs.map(([fg, b, kind, where]) => {
    const r = ratio(c(fg), bg(b)), need = kind === "text" ? 4.5 : 3, pass = r >= need;
    if (!pass) fails++;
    return { fg, bg: b, kind, where, ratio: Math.round(r * 100) / 100, need, pass };
  });
}
writeFileSync(new URL("docs/contrast.json", root), JSON.stringify(result, null, 1));
for (const mode of ["light", "dark"]) for (const p of result[mode]) console.log(`${p.pass ? "PASS" : "FAIL"}  ${mode.padEnd(5)} ${p.ratio.toFixed(2).padStart(5)} ≥ ${p.need}  ${p.fg} on ${p.bg}  (${p.where})`);
console.log(fails ? `\n${fails} pair(s) fail` : `\nAll ${pairs.length * 2} pairs pass WCAG AA`);
process.exit(fails ? 1 : 0);
