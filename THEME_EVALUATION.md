# Renaissance + Noir evaluation record

Final acceptance remains **open**. Source implementation, production sweeps and packaged-consumer evaluations are substantial; they do not certify every component/state or real-device/AT combination. `THEME_IMPLEMENTATION_STATUS.md` is the resume entry; `THEME_COMPONENT_COVERAGE.md` is the evidence-based component inventory.

## Gate A — package/API/static checks: PASS for current implementation

`pnpm run build`, `pnpm run skills:build`, then `pnpm run check`: exit 0. Latest check includes Stylelint, Astro check, build-script TypeScript checks, 33 package/CSS/CLI/skills tests, production docs build and **371 Chromium tests**.

Latest logs: `.theme-evaluation/expanded-code-final-{build,skills}.log` and `expanded-final-check.log`.

Checks exercise eight total palettes, filled foreground contrast, shipped exports/packaging, real packed CLI, skill/API validity, freshness and existing executable examples. No runtime or dependency additions. Public CSS/Sass APIs, explicit effects and unrelated theme baselines preserved.

Production equality, exit 0:

```sh
cmp packages/netframe/dist/netframe.css apps/docs/public/netframe.css
cmp packages/netframe/dist/themes.css apps/docs/public/themes.css
cmp packages/netframe/dist/netframe.css apps/docs/dist/netframe.css
cmp packages/netframe/dist/themes.css apps/docs/dist/themes.css
cmp apps/docs/public/llms-full.txt apps/docs/dist/llms-full.txt
git diff --check
```

No audit performed in this continuation; no dependency changes.

## Gate B — responsive production documentation: AUTOMATED SWEEP PASS / broader manual gate open

`theme-layout.spec.ts` uses actual built pages, not a synthetic style-only gallery:

- Every built route for default/Renaissance/Noir at 320/390/768/1440.
- Content/document overflow, horizontal offenders, and allowed local scroll regions.
- Docs breakpoint edges, short landscape and 200% root text.
- Mobile navigation/focus checks in both emulator engines.
- Representative unrelated-theme narrow samples.
- axe WCAG 2/2.1 AA on every route for Renaissance and Noir.

Production failures found and fixed: Renaissance subtle-label contrast; landing grid's min-content widths; non-wrapping enlarged docs topbar; themed demo-wrapper minimum sizing. Global wrapper shrinking was rejected after it changed an unrelated alert baseline; only Renaissance/Noir get that fix.

Latest full mobile command:

```sh
pnpm --filter @netframe/docs run test:mobile
```

Exit 0: **200 passed, 46 explicitly desktop-only skipped**. Log `.theme-evaluation/expanded-final-mobile.log`. Focused prior mobile run: 74 passed/46 skipped, `.theme-evaluation/resume-final-mobile.log`.

The 200% root-font check is **not** OS text scaling, actual browser zoom or a screen-reader run. No physical iOS/Android device, actual 400% zoom, full theme text-spacing/open-overlay matrix or notch/keyboard/browser-chrome validation performed.

## Gate C — code presentation/copy: ALL-MDX AUTOMATED SWEEP PASS / broader manual gate open

`theme-code.spec.ts` now enumerates **every built MDX route**, comparing every standalone rendered Markdown fence to original MDX and every demo's displayed text to copied source for default/Renaissance/Noir. Verifies real Chromium clipboard; mocks clipboard success only on nonportable engines. Code regions/copy controls tested at narrow width and enlarged text without hiding document overflow. Existing executable docs-snippet tests also pass in the full required check.

Expanded 18-case sweep passed in Chromium/mobile Chromium/mobile WebKit: `.theme-evaluation/code-all-mdx-acceptance.log`. It exposed genuine 200% reflow bugs in avatar groups, divider labels/vertical examples, block spinners, default's alert-example outer section, tooltip side spacing and glow-example cards. Fixed the responsible components/examples, not document overflow. Kept all explicit effects. Initial failure/diagnostic logs remain as `code-all-mdx-*.log` / `code-expanded-diagnostics.log`; initial traces retained in `code-all-mdx-initial-results/`. Pointer neutralization separates code reflow from accidental hover after clicking Copy.

Full-size review is still needed for representative longest SCSS/shell/HTML/JavaScript code blocks on physical phones/actual zoom. Passing text-equality/reflow assertions do not certify every visual detail.

## Gate D — generated consumer references: PASS

Hand-written usage/theming skills updated and compiled references regenerated from current public sources. Reset-only optional `initial` values filtered out of generated token tables. Updated theme registration/counts/classes/controllers compile and pass freshness/unknown-API tests. Built production llms-full matches public source byte-for-byte.

This is reference freshness, **not** evidence that an agent generated usable UI; Gate E is separate.

## Gate E — real packaged-skill consumer generation: EXECUTED / mixed results retained

Versioned implementation and detailed rubric: `evaluations/themes/{README.md,tasks-v1.json,tasks.json,prepare.mjs,generate.mjs,frozen.json}`. Original trials under `evaluations/themes/runs/`.

Protocol: actual package tarball → offline independent consumer install → only installed shipped SKILL.md/class/token/controller references → isolated fresh `pi`, no tools/context discovery/extensions/MCP → original uncorrected HTML retained. Metadata includes exact task/prompt, package version/integrity/SHA-256, skill hashes, requested/actual model/provider, process/message status and timestamp. Browser rubric covers public APIs, browser parsing/duplicate IDs/errors, axe/semantics, 320/390/1440 + 667×320 + 200% text, assets/external requests and real task interactions.

| Trial | Actual result | Preserve / interpretation |
| --- | --- | --- |
| 01, requested openai/gpt-5.5 | No HTML for any task: provider rejected model for this account | Raw model errors retained. Process exit 0 is not a pass. Not a generation-quality result. |
| 02, openai/gpt-6.1-sol, task v1 | Five original outputs. Dashboard, long reflow, two modals and persistent switcher passed three required projects. Settings failed enlarged-text reflow: 259px document overflow on all three | Original HTML unchanged. Failure drove clearer skills and task-v2 text-enlargement requirement. |
| 03/settings, same model, task v2 | Fresh original settings output passed Chromium/mobile Chromium/mobile WebKit | Improved packaged usage guidance supplied. No HTML repair. This is one fresh retry, not five regenerated tasks. |
| Current frozen regression | trial-03 settings + four trial-02 outputs pass required projects; included in 371 Chromium/200 mobile suites | Frozen reruns are not new generations. Current package under test is attached separately from immutable generation package hash. |

Complete original failed/passing prompts, raw output/stderr and HTML remain intact. Trial 02 had early harness failures (hidden native switch pointer click; table queried after hiding its tab) fixed in the test harness, not the generated output. Those logs remain separate. The enlarged-text settings failure was genuine output failure.

One successful model only. No cross-model reliability, fresh-full-set-after-feedback or standards-validator claim. Browser parsing + duplicate ID/axe checks are not a complete HTML standards validator.

Generation logs: `.theme-evaluation/generation-trial-0{1,2,3}.log`.
Evaluation logs: `.theme-evaluation/consumer-trial-02*.log`, `consumer-trial-03-settings.log`, plus final required suites.

## Gate F — component/state/browser visual review: PARTIAL

- All 23 representative first-demo previews rendered for both themes with production CSS. Both contact sheets opened and visually reviewed: `.theme-evaluation/{renaissance,noir}-component-inventory.png`. Generation command: `THEME_SCREENSHOTS=1 pnpm --filter @netframe/docs exec playwright test tests/theme-inventory.spec.ts --project=chromium` (exit 0).
- Opened Renaissance production button desktop/mobile WebKit and Noir real card page screenshots.
- Reviewed both Renaissance palette actual/diff pairs before updating its two Darwin baselines; opened both new Noir palette baselines. Expanded all-MDX 200% checks then justified one additional default **docs alert-example** section shrink fix: reviewed old/actual/diff before accepting that baseline. No unrelated palette styling changed.
- Full visual suite now **33 passed**, exit 0: `.theme-evaluation/expanded-final-all-visual.log`. 28 other existing baselines remain unchanged. Historical 29-baseline run predates the intentional docs alert-example reflow fix. Review artifacts preserved under `.theme-evaluation/theme-visual-review-results/`; creation/review/update command logs retained. Alert-example review artifacts: `.theme-evaluation/expanded-final-visual-review-results/`; update log: `alert-demo-reviewed-snapshot-update.log`.
- This is not all variants/states. See coverage matrix; full forced-colors/reduced-motion/overlay/native-input families and real AT remain open.

### New unresolved Firefox result — do not suppress

```sh
pnpm --filter @netframe/docs exec playwright test tests/noir.spec.ts tests/renaissance.spec.ts tests/theme-foundation.spec.ts tests/theme-code.spec.ts tests/theme-consumer.spec.ts --project=firefox --project=webkit
```

Exit 1: **65 passed, 3 failed**. Failures are consumer settings, reflow and persistent-theme pages in Firefox (`Page crashed`). Desktop WebKit's focused cases pass. Retried all five consumers with one Firefox worker: 2 passed, same 3 crashes. Retried isolated settings with `DEBUG=pw:browser`: Firefox content subprocess exits on **signal 11**, followed by Juggler `SimpleChannel` errors.

Latest rerun with the final package, both consumer desktop projects and one worker: exit 1, **7 passed / same 3 Firefox crashes**, `.theme-evaluation/expanded-final-consumer-desktop.log`; traces/context in `expanded-final-consumer-desktop-results/`.

Root cause has not been assigned to browser, harness or library. Do not mark these tests skipped, mutate the original generated files, or claim all desktop engines pass. Full desktop repository suites have not been run in this continuation.

Logs: `resume-cross-browser.log`, `firefox-consumer-serial.log`, `firefox-consumer-debug.log`. Preserved traces/context under `.theme-evaluation/cross-browser-failed-results/` and `.theme-evaluation/firefox-consumer-debug-results/`. Subsequent Playwright runs clear `apps/docs/test-results/`; preserve evidence before running another suite.

## Final acceptance checklist still open

- [ ] Reconcile complete component/variant/state matrix, beyond first-demo contact sheets.
- [ ] Full theme-specific forced-colors/reduced-motion/open-overlay and pseudo-element utility coexistence checks.
- [ ] Investigate Firefox signal-11 crashes; rerun affected and full relevant engine suites after fix.
- [ ] Representative longest-code visual review at actual zoom/on devices.
- [ ] Physical mobile, native AT, actual zoom/OS scaling and manual text-spacing gates, or explicit maintainer disposition of unavailable manual checks.
- [ ] Refresh all checks and these records after future fixes; no publishing/pushing/tagging without explicit authorization.

## Resume verification (2026-11-17)

Fixes made in this segment, each with the evidence below:

- **Select arrow regression.** `appearance: none` (needed for WebKit's rounded native border) had also removed the native chevron, while docs and the changelog claimed it was kept. Replaced with a square-border select plus a `currentColor` V chevron drawn by two gradients (no data URI). Docs in `input.mdx`, `input-group.mdx`, the docs class table, and the pending changeset now describe the themed chevron. The released 0.2.4 changelog text is historical and left unchanged.
- **Stale assertions.** `packages/netframe/test/css.test.mjs` and `apps/docs/tests/first-batch.spec.ts` still expected `appearance: auto` and no select `background-image`. Updated to the intended `none` and the `currentColor` arrow.
- **Visual baselines.** The 8 `first batch palette` snapshots (default, the six other non-Noir palettes, Noir and Renaissance) differed only inside the select, by 190–270 px each, after the appearance change. Actual and diff images were opened before accepting. The baselines were updated only for that test. Because the select is global, unrelated palettes (default, chiba-city, code-rain, iron-signal, neon-80s, night-city) changed too. Full visual suite: 33 passed.

Verification (all exit codes checked):

| Command | Result | Log |
| --- | --- | --- |
| `pnpm --filter netframe run build`, `skills:build`, `@netframe/docs run build` | exit 0 | `/tmp/b*.log` |
| `pnpm run check` (final) | exit 0; package tests 33/33, Chromium 395 passed | `.theme-evaluation/final-check-resume5.log` |
| `pnpm --filter @netframe/docs run test:mobile` | 200 passed, 46 desktop-only skipped, exit 0 | `.theme-evaluation/final-mobile-resume5.log` |
| visual project | 33 passed, exit 0 | `.theme-evaluation/final-visual-resume5.log` |
| `theme-media` + `theme-consumer`, chromium/firefox/webkit/mobile-chromium/mobile-webkit | 97 passed, exit 0 | `.theme-evaluation/final-media-consumer-5proj-b.log` |
| full firefox + webkit suites (desktop) | 776 passed, 14 skipped, exit 0 | `.theme-evaluation/final-ff-webkit-full.log` |

Byte checks: `packages/netframe/dist/netframe.css` and `themes.css` match `apps/docs/public/`; `llms-full.txt` matches the built docs output. `git diff --check` is clean.

Still open (not performed here, not claimed): physical iOS/Android devices, VoiceOver/TalkBack/NVDA, actual browser zoom and OS text scaling, manual text-spacing bookmarklet, representative longest-code visual review at real zoom, complete per-variant/state review for each component (`THEME_COMPONENT_COVERAGE.md` rows stay `P`), and cross-model consumer reliability. Automated axe is not complete accessibility certification.
