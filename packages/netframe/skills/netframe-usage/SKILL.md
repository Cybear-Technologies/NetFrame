---
name: netframe-usage
description: Build UI with the NetFrame cyberpunk CSS library (npm package "netframe"). Use when a project imports netframe, uses nf- classes, or the user asks for NetFrame components such as buttons, cards, inputs, tables, badges, modals or utilities.
license: GPL-3.0-only
---

# Using NetFrame

NetFrame is plain CSS: `nf-*` classes and `--nf-*` custom properties. It has no JavaScript runtime and no framework dependency; it works in any markup. Docs: https://netframe.cybeartech.com

## Rules that prevent most mistakes

1. **Use only classes listed in `references/classes.md`.** Every class there exists in the shipped CSS. Do not invent `nf-` names or Tailwind-style utilities. If something is missing, write a small custom rule using tokens.
2. **Base class plus modifier.** `nf-button` is required, then add `nf-button-primary`, `nf-button-lg`, and so on. A modifier alone does nothing.
3. **Use tokens, not literals.** Colours, spacing and fonts come from `var(--nf-color-*)`, `var(--nf-space-*)`, `var(--nf-font-*)`. Never hard-code hex values that a token covers.
4. **Respect the selected theme.** `border-radius: 0`, square controls and `cursor: crosshair` on interactive elements. Default components use hard offset shadows; Renaissance and Noir provide their own quiet depth/framing. Do not add rounded corners or replace the theme's treatments with custom shadows.
5. **CSS only means behaviour is yours.** Dropdowns, tabs, accordions, modals, drawers, toasts, table sorting and pagination need JavaScript you provide. Load the `netframe-interactive` skill before building any of them.

## Install and import

```sh
npm install netframe
```

```js
import 'netframe/dist/netframe.css';
import 'netframe/dist/themes.css'; // optional: seven alternate themes
```

- Compiled CSS loads fonts from `./fonts/` next to the CSS file. A bundler copies them; for static hosting copy `node_modules/netframe/dist/fonts/` beside the stylesheet.
- No bundler: link the local `node_modules/netframe/dist/netframe.css` and optional `themes.css`, or copy those files with their adjacent `fonts/` directory. No CDN is required.
- Sass: `@use 'pkg:netframe/scss/netframe' with ($nf-font-path: '/assets/fonts');` requires Dart Sass's Node package importer. `$nf-font-path` defaults to `../fonts`.
- `class="nf-crt"` opts into a decorative CRT overlay. Keep it optional; Renaissance and Noir generally use quiet presentation. Explicit effects ignore pointer events.
- Themes and token overrides: load the `netframe-theming` skill.

## Accessibility contract

NetFrame styles states; you supply the semantics.

- Switches use a native checkbox with `role="switch"`; `checked` owns state, not redundant `aria-checked`. Use native `disabled`; unchecked and disabled values are omitted from submission.
- Alerts are persistent, not automatically live regions. Establish a polite status region before routine updates; reserve alerts for urgent changes. Dismissal must preserve focus.
- Input groups support direct control/addon/button children; use `nf-input-group-stacked` for long content or narrow parents. Meaningful units use `aria-describedby`.
- Every form control needs a `<label for>`; link helper or error text with `aria-describedby`; mark invalid fields with `aria-invalid="true"` (styled like `nf-input-error`).
- Progress bars and rings need `role="progressbar"`, an accessible name and `aria-valuenow/min/max`. Omit `aria-valuenow` when indeterminate.
- Links styled as buttons stay `<a class="nf-button">`; do not add `role="button"`.
- Interactive state lives in ARIA attributes with literal string values (`aria-expanded="false"`).
- Do not remove focus styles. Keep text at 4.5:1 contrast against its surface when you introduce colours.
- Spinners and animated utilities respect `prefers-reduced-motion`; keep a visible text label for loading states.
- The unread dot (`nf-badge-dot`) is decorative. Always pair it with text that states the count or status.

## Phones and narrow containers

- Test at 320px AND with 200% text size. Use `minmax(0, 1fr)` for grid tracks, `min-width: 0` for flex/grid children and `overflow-wrap: anywhere` for page headings, long identifiers and URLs. A short heading can still overflow when text is enlarged. Keep action groups wrapping and never hide page overflow.
- Components must work inside narrow cards: avoid fixed widths and fixed text heights. Component labels wrap, but your outer layout and custom headings must allow shrinking too.
- Let the package choose body typography. If explicitly setting it, use `var(--nf-font-interface, var(--nf-font-body))`; reserve `--nf-font-display` for display hierarchy and `--nf-font-mono` for technical content.
- Add `viewport-fit=cover` to the viewport meta so safe-area padding works around notches.
- On touch devices (`pointer: coarse`) primary controls are about 44px; do not shrink them with custom padding. Tooltips need a focusable trigger; essential information does not belong in them.
- Let wide tables scroll inside a wrapper (`role="region"`, `tabindex="0"`, an accessible name); never hide page overflow to conceal a layout bug.

## Workflow

1. Look up each component in `references/classes.md` and read its docs page for markup structure.
2. Write markup using only those classes; add any custom styles with tokens.
3. Keep native form behavior. For optional custom behavior, copy the matching controller from the `netframe-interactive` skill.
4. Check keyboard use, focus visibility, labels and contrast before finishing.

## Components and utilities

Components: accordion, alert, avatar, badge, breadcrumb, button, card, divider, drawer, dropdown, input (field, select, textarea, checkbox, radio, range), input group, modal, pagination, progress, skeleton, spinner, switch, table, tabs, tag, toast, tooltip. Utility groups: glow and shadows, scanlines and CRT, glitch, layout. The per-class tables are in `references/classes.md`.
