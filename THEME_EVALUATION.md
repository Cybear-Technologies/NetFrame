# Theme evaluation gates

Status applies to final theme implementation, not baseline. No final gate passed yet.

| Gate | Required coverage | Status / evidence | Precise next action |
| --- | --- | --- | --- |
| A Production docs | Build + preview, current CSS/fonts/references, selectors on landing/docs, persistence/reload/navigation/switch-away, console/assets/links, computed styles + interactions | partial Renaissance pass: selector/persistence/navigation/switch-away, shell vs explicit effects, current CSS/llms byte sync; Noir not run | Complete route/assets/link checks for both themes; add Noir |
| B Reflow/layout | Every public route at 320/390/768/desktop, representative 1024/1440, actual breakpoints ±1, short landscape; default/Renaissance/Noir + sample other fonts; independent narrow fixtures; long content/expanded overlays/200% text; box containment/hit tests/local scrolling/focus | partial: representative 280px local fixture, 200% text and production button screenshots; existing default responsive suite passes; required themed route sweep not run | Extend existing responsive helpers/specs for full requested dimensions; new foundation/Renaissance specs already explicitly mobile-selected |
| C Code panels | Demo + standalone MDX; HTML/CSS/JS/shell/import paths; phone width, copy fidelity/indentation/newlines, copy-button reachability, keyboard scrolling, increased text size | existing demo-code/copy tests pass; theme-specific expanded evaluations not run | Reuse demo-code tests; add MDX code-panel coverage and original-source comparisons |
| D References/examples | Build before generator; freshness, public classes/tokens/imports/theme lists, recipe labels; run executable controllers, multiple instances; package/CLI/skills tests | current partial implementation pass: build/generator/freshness/package/CLI/skills/executable examples; final Noir/docs output not available | Repeat against final assets; add multiple-instance/consumer coverage |
| E Consumer generation | Five versioned tasks, actual packed npm package + packaged skills only; retain raw outputs; valid APIs/HTML/labels/states/focus/responsiveness/interactions/no external assets; frozen regressions distinct from fresh runs | not started | Create versioned task prompts/rubric and clean packed consumer fixture; discover available generation tooling. Record model/version/prompts/output/failures. Do not hand-correct and claim generation success |
| F Handoff | Commands/status/artifacts/limitations/next actions for every gate | in progress | Keep this report and implementation status current after chunks |

## Baseline and foundation commands

Full baseline: `pnpm run check > .theme-evaluation/baseline-check.log 2>&1` → exit 0, 306 Chromium tests. Baseline completed; no background process remains.

## Latest results (Renaissance chunk 2a; not final acceptance)

| Command / procedure | Result | Evidence |
| --- | --- | --- |
| `pnpm run build && pnpm run skills:build && pnpm run check` | exit 0; 32 package tests and 321 Chromium tests; lint/typecheck/build/reference freshness pass | `.theme-evaluation/renaissance-final-{build,skills,check}.log` |
| `THEME_SCREENSHOTS=1 pnpm --filter @netframe/docs exec playwright test tests/renaissance.spec.ts tests/theme-foundation.spec.ts --project=chromium --project=mobile-chromium --project=mobile-webkit` | exit 0; 45 tests | `.theme-evaluation/renaissance-final-focused.log` |
| `pnpm --filter @netframe/docs exec playwright test --project=visual --grep-invert renaissance` | exit 0; 29 unchanged visual baselines; two Renaissance baselines deliberately excluded, not approved/updated | `.theme-evaluation/renaissance-final-unrelated-visual.log` |
| `cmp packages/netframe/dist/netframe.css apps/docs/public/netframe.css && cmp packages/netframe/dist/themes.css apps/docs/public/themes.css && cmp packages/netframe/dist/netframe.css apps/docs/dist/netframe.css && cmp packages/netframe/dist/themes.css apps/docs/dist/themes.css && cmp apps/docs/public/llms-full.txt apps/docs/dist/llms-full.txt` | exit 0 | Production build CSS/themes/reference copies current |
| `git diff --check` | exit 0 | No whitespace errors |
| Open production button screenshots in image reader | desktop Chromium + mobile WebKit reviewed; coherent button variants, no apparent clipping in these examples | `.theme-evaluation/renaissance-buttons-{chromium,mobile-webkit}.png`; mobile Chromium also captured |

Interim explicit-font-utility regression test failed due to an authored fixture naming nonexistent `nf-font-mono`. Replaced with the actual `nf-font-body` utility and reran: full check exit 0; focused projects 45 passed. Original failure logs retained in `.theme-evaluation/renaissance-utility-fixture-failed-{check,focused}.log`. This is not a fresh consumer-generation trial.

Mobile projects explicitly include both new specs. Screenshots load fonts and disable animations. These are local working screenshots, not replacement visual baselines.

Unperformed: full themed route sweep (B), expanded code-renderer/copy fidelity matrix (C), theme-specific complete axe/state/forced-colors/reduced-motion/overlay checks, desktop Firefox/WebKit run, physical-device/screen-reader testing, all consumer generation trials (E). Noir not implemented or evaluated. No automated generation tool discovered or trial performed yet. Frozen consumer fixtures do not yet exist. Preserve these distinctions on resume.

## Visual / manual policy
Use Playwright 1.65.1 bundled Chromium, Darwin screenshots as documented in `apps/docs/tests/README.md`. Load fonts, disable animations/caret; review images before updating any committed baseline. Do not blindly accept differences. Existing Renaissance baselines intentionally need review after redesign; other-theme appearance must remain unchanged.

No physical-device, screen-reader, or actual browser zoom checks performed yet. Manual visual inspection limited to the Renaissance production button-page screenshots above. Emulation and axe do not substitute. Screenshots for both completed themes still required. Do not report automated generation as available until tool discovery confirms it.

## Local artifact handling
`.theme-evaluation/` contains complete command logs, exit files and later screenshots. These are local, ignored artifacts; persistent summaries live in these Markdown records. Preserve failure logs when filtering. Do not include artifacts in npm exports/files.
