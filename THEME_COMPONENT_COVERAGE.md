# Theme component/state coverage

**Partial, not complete.** All 23 shipped component routes were rendered and their representative first demos reviewed for both themes in production. All-route axe/reflow also passed. This is stronger than token/source coverage, but it is **not** every variant/state.

## Evidence notation

- `P`: source treatment + rendered first-demo review + production route sweeps; remaining variants/states not all reviewed.
- `Done` is reserved for a row whose variants, enabled/disabled/invalid/hover/focus/active/selected states as applicable, local scope/narrow layouts and interaction evidence have been individually reconciled. No blanket promotion from a passing global sweep.
- Existing public components inherit theme tokens; square controls, native hit areas and explicit effect utilities remain API constraints.

## Inventory

| Module | Renaissance | Noir | Additional evidence / review still needed |
| --- | --- | --- | --- |
| accordion | P | P | Existing documented keyboard behavior tests; first open item reviewed. Reconcile every nested/disabled/open focus state per theme. |
| alert | P | P | All-palette first-batch tests and reviewed semantic visual fixture; dismissal/urgent status/long-content matrix still to reconcile. |
| avatar | P | P | Initials demo reviewed; Noir online success mapping added. Enlarged group wrap fixed without changing row-one overlap; all MDX sizes/groups pass 320/390 reflow. Reconcile full image/fallback/presence-state review. |
| badge | P | P | All-palette contract/behavior tests; semantic/outline/ghost first demo reviewed. Reconcile dot placement and disabled-context combinations. |
| breadcrumb | P | P | First demo/reflow reviewed. Reconcile long labels, truncation, current item and focus at enlarged text. |
| button | P | P | Root/body/container/component fixtures, hover/focus/pressed hooks, contrast contracts, narrow buttons and visual palettes. Reconcile every size/variant/disabled/ARIA-disabled/utility combination. |
| card | P | P | Serif/framing, body/header/footer, scope/isolation and palette snapshots reviewed; Noir real card page also opened. Check varied adjacent surfaces, interactive active/focus and decorative utility pseudo-element coexistence. |
| divider | P | P | First horizontal divider reviewed; long-label wrap fixed and all MDX examples pass enlarged text. Vertical example wraps. Reconcile varied surfaces/semantic contrast and all states where meaningful. |
| drawer | P | P | Static first drawer reviewed; existing docs behavior tests. Full open/close/focus/scroll/stacking/short-height theme matrix pending. |
| dropdown | P | P | First open/static demo reviewed; existing executable snippet/edge tests. Reconcile themed keyboard/disabled/active/placement and stacking cases. |
| input | P | P | Scope/invalid/focus/inset styles, consumer form, all-route axe. Select/textarea/native checkbox/radio/range/read-only/autofill variants still need full themed review. |
| input group | P | P | All-palette first-batch fixtures include stacked narrow/error/readonly controls; both visual palette fixtures reviewed. Reconcile every addon/button adjacency at enlarged text. |
| modal | P | P | First static demo reviewed; Noir consumer has two independently operable dialogs with focus/trap/Escape/restore/inert assertions. Full themed overlay/long-content/short-height/reduced-motion matrix pending. |
| pagination | P | P | First live pagination demo + narrow palette snapshot reviewed. Reconcile page transitions, current/disabled/link focus and many pages. |
| progress | P | P | First linear example, palette fixture and status-token references. Review all semantic fills/ring/indeterminate/size/value-label states. |
| skeleton | P | P | First loading bars reviewed under reduced-motion screenshot capture; all shape/animation/forced-colors variants not reviewed. |
| spinner | P | P | Pixel spinner first demo/palette snapshots reviewed; block min-width/label wrapping fixed by all-MDX 200% sweep. Reconcile every visual size/motion/forced-colors state. |
| switch | P | P | All-palette first-batch states and snapshot; native settings consumer toggled by keyboard. Reconcile actual AT announcements and platform-native interaction (physical devices still pending). |
| table | P | P | First demo reviewed; Noir consumer dashboard/table and local scroll reflow. Full sorted/selected/hover/disabled/long-cell matrix pending. |
| tabs | P | P | Scoped selected surface/underline and Noir consumer Arrow/activation states; first demo reviewed. Reconcile all orientations/overflow/disabled/focus variants. |
| tag | P | P | First tag demo reviewed, existing closable-tag tests. Reconcile themed close hover/focus/disabled/icon alignment, long content and utility interactions. |
| toast | P | P | Four semantic first demos reviewed; Noir success/warning hooks asserted. Full live-region, stacking, dismissal/focus and long-content theme matrix pending. |
| tooltip | P | P | All-palette label/no-clipping regression tests; first trigger reviewed. Reconcile actual bubble/focus/hover at every placement and reduced-motion/forced-colors cases. |

## Cross-cutting evidence

- `theme-foundation.spec.ts`, `renaissance.spec.ts`, `noir.spec.ts`: root/body/container/component attachment, native focus/invalid states, sibling isolation and nested theme comparisons including all registered palettes. Explicit font utilities/consumer overrides preserved.
- `first-batch.spec.ts`, `badge.spec.ts`, `tooltip.spec.ts`, `component-behavior.spec.ts` and visual fixtures now enumerate shared registered themes, including Noir. Passing tests are not automatically full visual/state review.
- `theme-layout.spec.ts`: default/Renaissance/Noir all-route 320/390/768/1440 reflow, breakpoint edges, short landscape, 200% root font, axe; mobile nav/focus. Narrow sample routes for other themes. No browser-zoom or real-device equivalence claimed.
- `theme-code.spec.ts`: every built MDX route, every authored fence and demo displayed/copied text, clipboard and 320/390 enlarged-text checks across default/Renaissance/Noir; 18 cases passed in three required projects.
- `theme-consumer.spec.ts`: isolated actual packed assets and original generated HTML. Current frozen selection passes Chromium/mobile Chromium/mobile WebKit; three Firefox content-process crashes remain unresolved. See `evaluations/themes/README.md` for fresh versus frozen provenance.
- Latest required suites: 33 package, 371 Chromium, 200 mobile passes (46 deliberate desktop-only skips), 33 visual passes. 28 other existing baselines unchanged; one default docs alert-example baseline intentionally changed for the specific enlarged-text shrink fix after actual/diff review. No unrelated palette redesign.

## Rendered artifacts actually opened

- `.theme-evaluation/renaissance-component-inventory.png`
- `.theme-evaluation/noir-component-inventory.png`
- Renaissance buttons desktop and mobile WebKit production screenshots.
- Noir production card page screenshot.
- Both Renaissance palette actual/diff image pairs; both new Noir palette baselines, then the full visual suite passed.

Contact sheets capture the **first** preview per component route and are scaled for overview. They do not prove hidden overlays, all tooltip bubbles, every native input or all states were visible. Next review should use full-size captures for targeted remaining rows, not just mark this table complete.

## Required before full acceptance

- [ ] Reconcile per-component variant/state evidence above; remaining overlays and native control families especially.
- [ ] Full Renaissance/Noir forced-colors, reduced-motion, stacking and varied-surface matrix.
- [ ] Resolve Firefox consumer crashes or document an explicitly accepted blocker; no skips/HTML repairs to hide them.
- [ ] Full optional desktop engine suites after relevant fixes.
- [ ] Physical iOS/Android, VoiceOver/TalkBack/NVDA and actual zoom/text scaling as required by the release plan; not performed by this agent.
