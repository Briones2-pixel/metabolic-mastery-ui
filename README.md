# Metabolic Mastery design library

One CSS file and one small script that give any page the Metabolic Mastery look: carbon and orange, Barlow Condensed headlines, Inter body text. Works in light and dark, on phones, and with a keyboard.

- `dist/mm.css`: the whole library, minified (about 18 KB compressed).
- `dist/mm.js`: optional, for dialogs, tabs, menus, toasts, sorting and the theme switch (about 3 KB compressed).
- `index.html`: the documentation. Every component in every state, light and dark side by side, with markup to copy.
- `manual/Metabolic-Mastery-UX-UI-Manual.pdf`: the UX/UI design manual (version 1.1, 15 pages). The rules, logo, colors, type, layout, parts, page templates and writing guide. Start here if you design or review screens.

## Use it in a Claude artifact

An artifact is one file and cannot load your own server, so the library goes inside the page.

1. Keep the Google Fonts link (Barlow Condensed 700/800 italic and Inter 400–700).
2. Paste the contents of `dist/mm.css` into a `<style>` in the `<head>`.
3. If the page needs dialogs, tabs, menus or toasts, paste `dist/mm.js` into a `<script>` at the end of `<body>`.
4. Build with `mm-` classes and the semantic utilities (`bg-surface`, `text-muted`, `border-subtle`, `grid`, `gap-4`, `lg:grid-cols-3` and so on). Do not add new colors.

A prompt that works: *"Build this page with the Metabolic Mastery library (mm.css and mm.js). Inline mm.css and mm.js. Use only mm- classes and the library's utilities. No new colors or style block."*

## Use it in a regular project

- **Plain HTML:** copy `dist/` into the project and link `mm.css` and `mm.js`.
- **A project that already uses Tailwind v4:** import the source so every Tailwind utility is available, not only the ones the library ships: `@import "path/to/src/mm.css";`
- **From the CDN (no files to copy):**

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/Briones2-pixel/metabolic-mastery-ui@v1.0.0/dist/mm.css">
<script src="https://cdn.jsdelivr.net/gh/Briones2-pixel/metabolic-mastery-ui@v1.0.0/dist/mm.js"></script>
```

  The `@v1.0.0` pins the version, so a page never changes under you. To release a change: build, commit, push, then tag the next version (`git tag v1.0.1 && git push origin v1.0.1`) and update the links. Source: https://github.com/Briones2-pixel/metabolic-mastery-ui

Without a build step, only the utilities listed in `src/mm.css` (the `@source inline(...)` lines) are included. Need another one? Add it there and rebuild.

## Light and dark

- By default the page follows the device setting.
- `data-theme="light"` or `data-theme="dark"` on `<html>` forces one, and on any element themes only that block.
- An input with `data-mm-theme` and a value of `light`, `dark` or `system` switches the theme and remembers the choice. In script: `mm.setTheme('dark')`.

## Add a component

1. Write it in `src/components.css` inside `@layer components`. Name it `.mm-name`; variants are `.mm-name-primary`, sizes are `.mm-name-sm` / `.mm-name-lg`.
2. Use only `var(--mm-…)` tokens. A new color goes in `src/tokens.json` with a dark and a light value, plus a pair in `scripts/contrast.mjs`.
3. Show states with real attributes: `disabled`, `aria-invalid`, `aria-busy`, `aria-selected`, `aria-current`, `aria-expanded`.
4. Keep touch targets at 44px or more, and use the radius and motion tokens.
5. Add a `<template>` example to `index.html` inside the right section.
6. Run the build and the contrast check:

```bash
npm run build
```

```bash
node scripts/contrast.mjs
```

The contrast check exits with an error if any pair drops below WCAG AA.

## Rules the library follows

- **Tables on small screens** scroll sideways inside their frame. Add `mm-table-pin` to keep the first column in view.
- **Dialogs** become full-screen sheets below 640px.
- **Navigation:** the top bar folds when it is narrower than 760px, and the sidebar below 1024px.
- **Reduced motion:** every animation stops when the device asks for it.

## Files

| Path | What it is |
|---|---|
| `src/tokens.json` | The single source for colors, shadows and tints, in both themes |
| `scripts/gen-tokens.mjs` | Turns `tokens.json` into `src/tokens.css` |
| `src/mm.css` | Tailwind v4 entry: theme mapping, dark variant, utilities shipped |
| `src/components.css` | Every component |
| `src/mm.js` | The optional script |
| `scripts/contrast.mjs` | The contrast check; writes `docs/contrast.json` |
| `manual/ux-ui-manual.html` | Source of the design manual. Edit it, then print it to PDF again (Chrome, Letter size, no margins) |
| `manual/Metabolic-Mastery-UX-UI-Manual.pdf` | The design manual |
| `marca-ketogains/web/` | Ketogains logo ("by Ketogains"), SVG and PNG, in color and white. Rules on pages 3 and 4 of the manual |
