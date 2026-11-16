# Theme implementation handoff

## Scope and resume protocol
Implement Renaissance (existing palette + serif display, angular refined framing) and Noir (smoked surfaces, brass, ivory, mineral blue). Preserve public APIs, square controls, native accessibility, unrelated themes, explicit effect utilities. No runtime dependencies or external resources. Public names: Renaissance / Noir only. No inspiration captions or franchise copy.

On resume: read `AGENTS.md`, this file, `THEME_COMPONENT_COVERAGE.md`, and `THEME_EVALUATION.md`; inspect `git status`/diff and reconcile before continuing. Never mark token-only work rendered/complete.

## Repository state
- Branch: `NewTheme`; starting HEAD: `4badbd0cb335172da5cd01340fbecc0c84a91d99`.
- Starting worktree clean. All changes this session belong to this task. No commits/push/publish authorized or performed.
- pnpm 9.15.9; Node 26.13.1 (meets minimum; repository recommends Node 22.23.4+). Astro 7.4.12, Sass 1.108.2, Playwright 1.65.1, TypeScript 6.x declared.

## Chunks
| Chunk | State | Notes |
| --- | --- | --- |
| 1 Baseline / foundation | completed | Hooks, public documentation, representative fixtures; full check + unchanged visual baselines pass |
| 2 Renaissance | in progress (2a done) | Typography/treatments/framing implemented; representative rendered checks pass. Full inventory/state review still open |
| 3 Noir | not started | Palette contrast first, registration + scope/persistence tests |
| 4 Documentation / skills | partial | Hook docs, quiet shell CSS, generated tokens/llms updated. Theme lists/copy/handwritten skills still pending |
| 5 Full evaluation / release | partial | Minor Changeset added; final gates A–F remain open |

## Architecture findings / decisions
- Separate Sass themes entry imports six theme files; base CSS does not include themes. Tokens inherited as CSS custom properties. Theme classes documented on html/body/containers.
- Existing display serif is system fallback, not bundled. Bundled fonts: Space Grotesk (700 only), JetBrains Mono (400/500), Russo One, Orbitron, VT323; OFL notices present. Use system sans interface stack rather than inventing a bundled regular sans. No font added yet.
- Do not change public shadow mixins: explicit `.nf-shadow-*` utilities must retain requested effects. Add component-level fallback hooks at repeated use sites instead.
- Semantic alert/toast success currently uses primary, warning uses secondary. New component semantic hook defaults must resolve at component scope (not root aliases), preserving local palette overrides.
- Original border weights remain configurable. Chunk 2 adds optional `--nf-border-control` fallback to medium for component-only thin rules without mutating the base token or leaking a new weight into nested themes.
- Keep forced-colors behavior and component invalid-state specificity intact when adding hooks.

## Registration / fixed-count audit
- Theme Sass barrel: `packages/netframe/src/themes/_index.scss`.
- Docs options: `apps/docs/src/pages/index.astro`, `apps/docs/src/layouts/DocsLayout.astro`.
- Persistence: `apps/docs/src/scripts/theme.ts`; BaseLayout prepaint accepts regex rather than same allowlist (tighten/test when registering Noir).
- Theme docs: root README, package README, `apps/docs/src/pages/theming.mdx`; handwritten theming/usage skills.
- Generator hardcoded seven palettes: `scripts/build-skills.mjs:240`.
- CSS theme inventory test and skills README sections test hardcode counts; multiple browser specs enumerate themes (search `nf-theme-renaissance` excluding generated/build/dependency directories).
- Mobile project explicitly selects filenames in `apps/docs/playwright.config.ts`; new specs require adding to MOBILE regex.

## Coverage / evaluation
See `THEME_COMPONENT_COVERAGE.md` and `THEME_EVALUATION.md`. Validation results and precise next action updated at end of each coherent chunk.

## Chunk 1 implementation / verification
- Changed component Sass: button/card/dropdown/modal/drawer shadows, filled-button pressed offset, table heading font, field label/text/border/placeholder, selected-tab surface, success/warning indicators. All hooks optional with component-resolved original fallbacks. Public mixins and explicit utilities untouched.
- Added `apps/docs/tests/helpers/theme-fixture.ts` and `theme-foundation.spec.ts`; opted new spec into both mobile projects. Tests exercise all seven current palettes, narrow local scopes, sibling isolation, component-local overrides, explicit utility precedence, pressed movement, 200% text wrapping.
- Documented hooks in `apps/docs/src/pages/theming.mdx`; generated outputs updated only through build/generator. `.gitignore` excludes local evaluation artifacts.
- Baseline `pnpm run check`: exit 0; 306 Chromium tests passed. Log `.theme-evaluation/baseline-check.log`.
- `pnpm run lint`: exit 0; Stylelint and Astro (0 errors/warnings/hints).
- `pnpm run build`, `pnpm run skills:build`: exit 0, rerun after docs edits.
- `pnpm --filter netframe run test`: exit 0; 32 package/CSS/CLI/skills tests.
- `pnpm --filter @netframe/docs exec playwright test tests/theme-foundation.spec.ts --project=chromium --project=mobile-chromium --project=mobile-webkit`: exit 0; 27 tests.
- `pnpm --filter @netframe/docs exec playwright test --project=visual`: exit 0; all 31 existing Darwin visual baselines unchanged, including every existing palette. No baselines updated.
- Final `pnpm run build && pnpm run skills:build && pnpm run check`: exit 0 (logs `.theme-evaluation/foundation-final-*.log`). Final check includes 315 Chromium tests. This validates foundation only, not final theme gates.

## Chunk 2a implementation / verification
- Renaissance retains ALL original color values and its public serif display token. New `--nf-font-interface` supplies system sans for controls/statuses/body; code remains JetBrains Mono. No new font/assets/dependencies.
- Optional interface/border hooks wired through component Sass, with original body/label/medium fallbacks. Theme boundary mixin `themes/_treatment.scss` resets only optional hooks with `initial`, then sets inherited plain-text font appropriately. Every existing theme imports it. Reset mixin emits no standalone CSS; companion interface mixin emits zero-specificity theme-boundary typography so explicit font utilities win. Existing public mixins untouched.
- Primary hover stays gold (`primary-fixed`); secondary hover stays crimson. Quiet button/panel shadows and 1px pressed feedback. Card/modal/drawer headers get tonal separation and double rules. Decorative primary-button/card corner cuts paint via pointer-transparent pseudo-elements; no interactive clip-path. Card overflow visible in Renaissance.
- `apps/docs/src/styles/theme-shell.css`, imported by BaseLayout, quiets only Renaissance's incidental body CRT, landing grid/glitch and demo-preview grid; explicit utility demos still function. Docs shell typography/refinement is NOT yet complete.
- New `apps/docs/tests/renaissance.spec.ts` tests html/body/container/component placements, representative focus/invalid/hover, nested interface/border resets, production selector/reload/navigation/switch-away, and explicit scanline utility preservation. Explicitly opted into both mobile projects.
- `test/helpers.mjs` recognizes CSS-wide `initial` when resolving optional var() fallbacks. CSS contract assertions updated for new fallback hooks.
- `.changeset/refined-theme-treatments.md` minor release metadata describes current implemented changes; extend for Noir when implemented.
- Generated CSS copies, `packages/netframe/skills/netframe-theming/references/tokens.md`, and `apps/docs/public/llms-full.txt` regenerated by existing commands, never manually edited.
- Latest `pnpm run build && pnpm run skills:build && pnpm run check`: exit 0; 32 package tests, 321 Chromium tests. Includes lint/typecheck/package/CLI/skills/docs build/current existing accessibility suite. Logs `.theme-evaluation/renaissance-final-{build,skills,check}.log`.
- Latest `THEME_SCREENSHOTS=1 pnpm --filter @netframe/docs exec playwright test tests/renaissance.spec.ts tests/theme-foundation.spec.ts --project=chromium --project=mobile-chromium --project=mobile-webkit`: exit 0; 45 tests. Log `.theme-evaluation/renaissance-final-focused.log`.
- Latest `pnpm --filter @netframe/docs exec playwright test --project=visual --grep-invert renaissance`: exit 0; 29 existing visual baselines unchanged. Two Renaissance snapshots excluded because redesign intentionally changes them; NOT yet updated or approved. Log `.theme-evaluation/renaissance-final-unrelated-visual.log`.
- `cmp` package dist → docs public → production dist for netframe.css/themes.css, plus public → production llms-full.txt: all exit 0. `git diff --check`: exit 0.
- Production button-page desktop and mobile WebKit screenshots opened/reviewed. No clipping seen in these examples; full inventory still NOT reviewed. Artifacts `.theme-evaluation/renaissance-buttons-{chromium,mobile-chromium,mobile-webkit}.png`.

## Known open issues / limits
- Noir entirely NOT STARTED; final task incomplete. No screenshot or test claim for Noir.
- Nested interface and border isolation tested; nested DISPLAY font isolation is not covered. Legacy Renaissance changes `--nf-font-display`, and most other themes do not reset that token, so a nested unrelated theme may inherit the outer serif. Reproduce with a failing title-style test before choosing a compatible fix; preserve consumer font overrides.
- Core theme component matrix mostly not reviewed. Card ornament uses theme bg to paint a visual cut; inspect on differing parent surfaces, with long titles and explicit utilities sharing pseudo-elements. Card overlay/focus regression checks still needed.
- Docs sidebar/demo headings/selectors still have explicit body/label font rules; screenshot shows some pixel-style incidental labels. Finish calm shell typography without changing code fonts or explicit utility demos.
- Comprehensive route × theme × width suite (gate B), MDX/demo copy evaluations (C), consumer generation fixtures/trials (E), final theme axe/forced-colors/reduced-motion/desktop Firefox+WebKit/real-device checks remain open. Current check passing is not evidence those expanded gates passed.
- Generator currently lists optional `initial` resets in every theme section. Accurate but noisy; consider filtering reset-only declarations from human-facing theme override tables while retaining hook documentation, then regenerate/test.
- No prohibited inspiration copy authored. Formal scan of all new public deliverables not yet performed.
- One interim run failed because a new test fixture mistakenly named nonexistent `nf-font-mono`. Corrected fixture to existing `nf-font-body`, then reran full check (exit 0) and focused projects (45 passed). Original failure logs preserved as `.theme-evaluation/renaissance-utility-fixture-failed-{check,focused}.log`. This was authored regression-test work, NOT a consumer-agent generation trial.

## Running work / artifacts
No running process required. Baseline PID 23683 finished. Complete local logs and original compiled CSS retained in `.theme-evaluation/` (ignored; not published). Persistent results in this record and linked evaluation report. New handoff/matrix/tests remain uncommitted; preserve them.

## Next action
1. Reconcile git diff with this record. Start chunk 2b by reproducing nested display-font leakage (outer Renaissance on html/container, inner each unrelated theme, compare headings to sibling theme) in `renaissance.spec.ts`; choose minimal compatibility-preserving fix.
2. Inspect Renaissance component pages/fixtures across the full matrix, especially card frames/focus/overlays, input groups, native choice controls and switches. Add failing tests before layout fixes; update evidence row-by-row. Add systematic themed responsive coverage and broaden code-panel checks early rather than leaving gates B/C to the end.
3. Finish Renaissance shell typography/semantics; then implement/register Noir (chunk 3), docs/skills/consumer evaluations, final gates. Do not restart or discard hooks/tests.
4. Build before regenerating references after any changes. Generated output currently fresh, production copies byte-matched. No process required to resume; Playwright starts production preview itself.
