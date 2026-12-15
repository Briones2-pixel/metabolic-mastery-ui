// Generates src/tokens.css from src/tokens.json. No dependencies.
import { readFileSync, writeFileSync } from "node:fs";
const root = new URL("..", import.meta.url);
const t = JSON.parse(readFileSync(new URL("src/tokens.json", root)));

const themed = (mode) => {
  const out = [];
  for (const [k, v] of Object.entries(t.color)) if (!k.startsWith("_")) out.push(`  --mm-${k}: ${v[mode]};`);
  for (const [k, v] of Object.entries(t.soft)) if (!k.startsWith("_")) out.push(`  --mm-${k}: color-mix(in srgb, var(--mm-${v.base}) ${v[mode]}%, transparent);`);
  for (const [k, v] of Object.entries(t.shadow)) out.push(`  --mm-shadow-${k}: ${v[mode]};`);
  out.push(`  color-scheme: ${mode};`);
  return out.join("\n");
};

const css = `/* Metabolic Mastery tokens. GENERATED from tokens.json — edit that file, then run \`npm run tokens\`.
   This is the only file in the library that contains raw color values. */

/* Theme-independent tokens */
:root {
  --mm-font-display: "Barlow Condensed", "Arial Narrow", system-ui, sans-serif;
  --mm-font-sans: Inter, system-ui, -apple-system, "Segoe UI", sans-serif;
  --mm-font-mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;

  /* Type scale (px values extracted from source pages, snapped) */
  --mm-text-xs: 0.75rem;     /* 12 — badges */
  --mm-text-sm: 0.8125rem;   /* 13 — labels, captions */
  --mm-text-base: 1rem;      /* 16 — app body */
  --mm-text-md: 1.0625rem;   /* 17 — reading pages */
  --mm-text-lg: 1.1875rem;   /* 19 — lead */
  --mm-text-xl: 1.375rem;    /* 22 — h3 */
  --mm-text-2xl: 1.75rem;    /* 28 */
  --mm-text-3xl: 2.125rem;   /* 34 — h2 */
  --mm-text-4xl: 2.75rem;    /* 44 — big numbers */
  --mm-text-display: clamp(2.375rem, 5.6vw, 4.25rem); /* 38–68 — h1 */

  /* Spacing: 4px grid */
  --mm-space: 0.25rem;

  /* Radius: sm chips and tags, md buttons/inputs/rows, lg cards, xl sheets and media */
  --mm-radius-sm: 6px;
  --mm-radius-md: 10px;
  --mm-radius-lg: 16px;
  --mm-radius-xl: 22px;
  --mm-radius-full: 999px;

  /* Borders */
  --mm-border-width: 1px;
  --mm-edge-width: 4px; /* orange left edge on flow cards and callouts */

  /* Motion */
  --mm-duration-fast: 150ms;
  --mm-duration-base: 250ms;
  --mm-ease: cubic-bezier(.2, .7, .2, 1);

  /* Layout */
  --mm-container: 1080px;
  --mm-container-wide: 1240px;
  --mm-gutter: clamp(16px, 4vw, 28px);
  --mm-touch: 44px;
}

/* Light */
:root, [data-theme="light"] {
${themed("light")}
}

/* Dark, forced */
[data-theme="dark"] {
${themed("dark")}
}

/* Dark, from system preference (unless light is forced on the root) */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${themed("dark").replace(/^/gm, "  ")}
  }
}

/* ::backdrop does not inherit from the page in every browser, so it gets its own value */
::backdrop { --mm-backdrop: ${t.shadow.scrim.dark}; }

@media (prefers-reduced-motion: reduce) {
  :root { --mm-duration-fast: 0ms; --mm-duration-base: 0ms; }
}
`;
writeFileSync(new URL("src/tokens.css", root), css);
console.log("wrote src/tokens.css");
