# Docs browser tests

Playwright runs against the built site (`astro preview`). Build first: `pnpm run build`.

## Projects

| Project | Runs | Command |
| --- | --- | --- |
| `chromium` | every spec except `visual/`; the required PR check | `pnpm run test:browser` |
| `firefox`, `webkit` | same specs, opt-in; nightly workflow | `playwright test --project=firefox --project=webkit` |
| `mobile-chromium`, `mobile-webkit` | `docs-nav`, `mobile-smoke`, `first-batch`, `tag`, `tooltip`, `theme-foundation`, `renaissance`, `noir`, `theme-code`, `theme-consumer`, and `theme-layout` (sweeps skip mobile; navigation checks run), Pixel 7 / iPhone 14 emulation; PR check | `pnpm run test:mobile` |
| `visual` | screenshot baselines in `visual/`; opt-in | `pnpm run test:visual` |

Mobile projects are **emulation**: viewport, device pixel ratio, user agent, touch events and `pointer: coarse`. They catch layout and input-model regressions. They do not reproduce real keyboards, OS text scaling, rubber-band scrolling, browser chrome resizing or safe-area insets. Do the manual checks below before a release that changes layout.

## What lives where

| Spec | Covers |
| --- | --- |
| `responsive.spec.ts` | page-level overflow, clipped content, top-bar collisions, gutters, landing page, 404, safe areas, short landscape; every route at 320/390 and key routes at 320/390/768/1024/1440 |
| `docs-nav.spec.ts` | drawer open/close, Escape, focus trap and restore, inert and hidden tab stops, scroll lock, skip link, resize and breakpoint transitions |
| `narrow-components.spec.ts` | library components in a 280px column on a desktop window, modal/drawer/toast on small screens, dropdown edge flipping, many-label tabs, tooltip, focus indicators |
| `noir.spec.ts` | local/component/root palette and geometry, semantic indicators, nested font/warning isolation and production persistence; explicitly mobile-selected |
| `theme-layout.spec.ts` | default/Renaissance/Noir production-route sweeps at 320/390/768/1440, breakpoint edges, short landscape, increased text, all-route axe; mobile projects run navigation/focus checks |
| `theme-code.spec.ts` | every built MDX route (currently 30): rendered fences versus source, every demo's displayed/copied source, real Chromium clipboard and portable mocked success paths, 320/390px and enlarged text; mobile-selected |
| `theme-consumer.spec.ts` | original isolated packaged-skill outputs, actual offline consumer CSS/fonts, unknown API checks, axe, reflow and executable behaviors; mobile-selected; provenance and failed trials in `evaluations/themes/README.md` |
| `theme-state-matrix.spec.ts` | Default, Renaissance and Noir in normal, reduced-motion, forced-colors and combined modes: dropdown, tooltip, toast, modal, drawer, skeleton and spinner opened in fixtures. Checks visibility, reduced-motion animations, a visible edge under forced colors, overflow and axe |
| `theme-media.spec.ts` | Renaissance and Noir in normal, reduced-motion, forced-colors and combined modes: native form controls and states, every shipped component route (square controls, overflow, reduced-motion, axe), and modal/drawer overlays at 320×800 and 667×320 with focus wrapping, inert background and reachable actions; axe after native-label interactions; optional screenshots with `THEME_SCREENSHOTS=1` |
| `theme-inventory.spec.ts` | first live demo on every shipped component route for Renaissance/Noir; optional desktop contact sheets via `THEME_SCREENSHOTS=1`, not complete state coverage |
| `renaissance.spec.ts` | initial Renaissance treatments in html/body/container/component scopes, unclipped focus/decorations, invalid fields, nested unrelated interface isolation, production docs persistence and explicit effects; selected for mobile |
| `theme-foundation.spec.ts` | representative buttons/cards/inputs/tabs, component-only hooks, local scopes and sibling isolation, semantic fallbacks, square controls; explicitly selected for mobile |
| `touch-targets.spec.ts` | 44px targets under `pointer: coarse`; desktop sizes unchanged |
| `mobile-smoke.spec.ts` | touch activation on real pages |
| `tag.spec.ts` | real-page closable tag alignment, pointer/keyboard removal, focus restoration, disabled/multiple-instance behavior, narrow labels, and no-JavaScript fallback; also selected for mobile |
| `first-batch.spec.ts` | persistent alerts, native switches, input-group layouts and form states; all registered palettes; also explicitly selected for both mobile projects |
| `a11y-states.spec.ts` | axe on phone widths and open states; reflow and text-spacing settings |
| `a11y.spec.ts` | axe on every page as loaded (desktop) |
| `visual/visual.spec.ts` | landing, docs shell (nav open/closed), fixtures, one fixture across all registered palettes |
| `tooltip.spec.ts` | real tooltip trigger labels stay single-line across all registered palettes and phone/desktop widths, without clipping left-positioned bubbles; also selected for mobile |
| `visual/tooltip.spec.ts` | reviewed 320px left-tooltip examples in default and Iron Signal palettes |
| `visual/tag.spec.ts` | actual closable tag demo at 320px; reviewed Darwin baseline |
| `visual/first-batch.spec.ts` | reviewed alert/switch/input-group fixtures in all registered palettes and actual first demos at 320px |

Helpers: `helpers/layout.ts` (overflow, reachability, fixtures), `helpers/snippets.ts` (the documented controllers, so fixtures run the code readers copy).

Measure clipping, not just `scrollWidth`: `horizontalOffenders()` and `isReachable()` check that elements are inside the viewport and actually receive the pointer.

## Visual baselines

Baselines are per platform (`-darwin`, `-linux`). Committed baselines come from macOS; Linux ones are produced by the manual **Visual baselines** workflow (tick `update`, download the artifact, inspect, commit). Never regenerate to make a failing run pass:

1. Open the diff images in `test-results/`.
2. Decide whether the change is intended.
3. Only then run `pnpm run test:visual:update` and review the PNG diff in git.

Version labels and other release-dependent text are masked. First-batch baselines were reviewed on Darwin with Playwright 1.65.1's bundled Chromium; Linux baselines were not produced. Two existing docs-shell baselines change only for the added navigation entries. Unrelated component/landing baselines remain unchanged. Renaissance's two palette fixtures were deliberately updated after opening actual/diff images for its refined typography, borders and framing; Noir adds two reviewed Darwin palette fixtures. Expanded 200% checks also required a specific default alert-example section shrink fix: its old/actual/diff were reviewed before accepting that docs-only baseline change. No default palette styling changed. The full 33-test visual suite passes; 28 other existing baselines remain unchanged.

First-batch manual checks still required: VoiceOver/Safari and NVDA/Firefox switch name/state and focus; polite/urgent message announcements without focus movement; physical iOS Safari/Android Chrome tap, keyboard/picker, and orientation behavior. Automated emulation and axe do not certify these combinations.

## Manual checks (before a layout release)

Run on a real phone if possible (iOS Safari and Android Chrome), else browser device mode.

- **Keyboard:** Tab through a docs page at 390px and desktop. Skip link first; menu opens, focus lands inside, Tab stays inside, Escape closes and returns to the menu button; focus ring always visible.
- **Zoom and reflow:** at 320 CSS px wide (400% zoom on a 1280px window) pages scroll vertically only; text size 200% in browser settings still fits.
- **Text spacing:** apply the WCAG text-spacing bookmarklet; nothing is clipped.
- **Touch:** every button, tab, menu item, page link and form row is easy to hit with a thumb; no control sits under the notch or home indicator in landscape.
- **Screen reader:** VoiceOver (iOS) and TalkBack: closed menu is not announced, open menu is a labelled navigation, current page is announced.
- **Orientation:** rotate with the menu open; layout recovers with no stuck scroll lock.
- **Themes:** open the theme selector on a phone and check one component in each palette.
