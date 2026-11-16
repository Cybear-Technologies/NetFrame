# Packaged consumer-skill evaluation

This versioned set evaluates consumer output, separately from generated-reference freshness. Tests extend the existing docs Playwright infrastructure; there is no new browser framework or runtime dependency.

## Reproduce

```sh
pnpm run build
pnpm run skills:build
# Rebuild docs after regenerating public llms files for a final production check.
pnpm --filter @netframe/docs run build
pnpm --filter @netframe/docs exec playwright test tests/theme-consumer.spec.ts --project=chromium --project=mobile-chromium --project=mobile-webkit
```

`prepare.mjs` packs the current library with `npm pack --ignore-scripts`, creates a temporary independent npm consumer, then installs that tarball offline with install scripts disabled. Tests serve only generated HTML and that consumer's public `node_modules/netframe/` assets. No private workspace source or docs CSS is available to the generated page. Temporary consumers are removed after use. Exact tarballs are retained locally under `.theme-evaluation/<sha256>.tgz`.

## Fresh generation versus frozen regressions

- `tasks-v1.json`: original five realistic task prompts; `tasks.json` is task version 2, explicitly adding 200% text enlargement after a failed trial.
- `generate.mjs <new-run-name> [provider/model] [task-id]`: fresh generation via installed `pi`. Requires an authorized provider/model. Run from the repository root after building the package and references.
- Every task runs in a clean temporary packed consumer. `pi` gets only the three **packaged** SKILL.md files and their public class/token/controller references. Context-file, extension, MCP and skill discovery are disabled; tool access is disabled. Repository implementation knowledge and this conversation are not supplied.
- Original prompts, JSON event stream, stderr, unmodified HTML, package version/integrity/SHA-256, skill hashes, requested/actual model and provider are saved per task. Files are never overwritten; HTML is not fence-stripped or repaired.
- `frozen.json` selects original outputs for repeatable browser regressions. Repeating their tests is **not** a fresh generation trial. Set `THEME_CONSUMER_RUN=<run>` plus `--grep <task>` to evaluate another run without changing the frozen selection.
- Test attachments record the package actually evaluated and whether its hash matches the supplied generation package. Frozen regressions intentionally run against the current packed library; generation provenance remains immutable.

Examples:

```sh
node evaluations/themes/generate.mjs new-trial openai/gpt-6.1-sol
THEME_CONSUMER_RUN=new-trial pnpm --filter @netframe/docs exec playwright test tests/theme-consumer.spec.ts --project=chromium
```

## Explicit rubric

| Area | Deterministic evaluation |
| --- | --- |
| Public API | Every rendered `nf-*` class and authored `--nf-*` token exists in packed CSS; required components reused; package CSS imports resolve |
| HTML / JavaScript | HTML document present; browser parses and executes it; duplicate IDs rejected; no page errors or missing assets; no framework/runtime dependency |
| Accessibility | axe WCAG 2/2.1 AA, associated labels/states, switch keyboard behavior, tab selection/focus, modal name/trap/Escape/restore and background inertness |
| Layout | 320/390/1440px and 667×320; 200% text; document overflow and element boxes, with intentional local scroll regions allowed |
| Interaction | Native switch; documented tab behavior; two independent modal instances; theme switching, persistence and switch-away |
| Assets / copy | Only packed assets; no external requests; no invented theme names, inspiration captions or prohibited references |

Browser parsing is not a full standards-conformance HTML validator. No model-based judge is used. Screenshots supplement assertions; visual review and real assistive-technology/device testing remain separate. A single model's trials do not establish cross-model reliability.

## Results so far

1. **trial-01:** requested `openai/gpt-5.5`; all five produced no HTML. Provider rejected that model for the available account. CLI process exit was misleadingly zero; raw events retain `model_not_found`. No generation-quality pass claimed. Runner now records the message's stop reason/error as well as process exit.
2. **trial-02:** `openai/gpt-6.1-sol`, task v1, supplied package 0.2.4 with exact hashes in each `generation.json`. Five raw outputs retained. Four passed deterministic checks. Settings failed at 200% text: 259px document overflow on all three tested projects. Original HTML was not changed.
3. **Feedback:** usage skill now explicitly covers shrinking grid/flex children, wrapping page headings, enlarged text, theme-owned shadows and interface typography. Task v2 also explicitly requests 200% text. This was a skill/example evaluation improvement, not a repair to the failed output.
4. **trial-03/settings:** fresh `openai/gpt-6.1-sol` generation using improved packaged guidance/task v2. Passed Chromium, mobile Chromium and mobile WebKit checks. Frozen selection uses this settings output and the four unmodified passing trial-02 outputs. This is not a uniform five-task regeneration after the skill update.

Two initial harness failures were corrected without touching generated output: native switch input pointer checking was replaced by keyboard activation (the native input is visually hidden); the dashboard table is checked before switching to its hidden tab. Complete logs retained in `.theme-evaluation/consumer-trial-02*.log`.

Latest exact commands/results and unperformed gates live in `../../THEME_EVALUATION.md` and `../../THEME_IMPLEMENTATION_STATUS.md`. Final acceptance remains open until all theme component/state and visual gates pass.
