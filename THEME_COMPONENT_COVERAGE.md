# Theme component coverage

Inventory: 23 shipped component Sass modules, discovered from `packages/netframe/src/components/_index.scss`. Inputs include multiple native controls. Not a historical component count.

Legend: **N** not started; **S** source implemented but not rendered; **R** rendered/interaction inspected, linked evidence required; **P** required automated checks passed plus rendered inspection. Token inheritance alone never upgrades N to R/P. **R-partial** means representative rendered checks exist, but the row's complete variant/state checklist is still open.

| Component | Variants / applicable states to inspect | Renaissance | Noir |
| --- | --- | --- | --- |
| Button | primary, secondary, ghost, danger, outline; sm/default/lg/icon; hover, focus-visible, pressed, disabled/aria-disabled, loading composition; wrapped labels/action groups | R-partial | N |
| Input | input/textarea/select (native, multiple); label/helper, placeholder, readonly, disabled/aria-disabled, invalid classes/ARIA, focus; checkbox/radio checked/unchecked/disabled; range pointer/keyboard; long values | R-partial | N |
| Input group | add-ons before/after, actions, stacked, narrow, invalid/readonly/disabled/focus within | N | N |
| Switch | square, checked/unchecked, focus-visible, disabled/aria-disabled, invalid, long labels, native form submission | N | N |
| Card | default/elevated/primary/secondary/inset/interactive; header/subtitle/body/footer; hover/pressed/focusable contents, long headings/actions | R-partial | N |
| Dropdown | left/right menus, open/closed, trigger caret, item hover/focus/pressed/disabled/danger, divider/label, edge flipping and stacking | N | N |
| Tooltip | all positions, hover/focus-within, long labels, edge positioning, no label wrapping regression | N | N |
| Modal | sizes/full, overlay/open/closed, sticky header/footer, close button, scrolling, focus trap/restore and narrow/landscape | N | N |
| Drawer | left/right, sizes, overlay/open/closed, sticky header/footer, scrolling, focus trap/restore and narrow/landscape | N | N |
| Tabs | primary/secondary, ARIA/class selected, hover/focus/disabled, hidden panels, long labels, scrollable keyboard-accessible strip | R-partial | N |
| Accordion | expanded/collapsed, hover/focus, icons, long headings/content, keyboard | N | N |
| Table | base/striped/hover/compact/bordered; sorting directions, long values, narrow labelled scroll region | N | N |
| Pagination | active/disabled, prev/next/ellipsis, hover/focus, long/wrapped labels | N | N |
| Breadcrumb | current/links/separators, hover/focus, long path labels | N | N |
| Avatar | sizes/image/initials/status/group, meaningful alternatives and long initials | N | N |
| Badge | primary/secondary/tertiary/error/outline/subtle/dot, long labels and positioning | N | N |
| Tag | variants/sizes/closable, hover/focus/disabled, long labels, multiple-instance removal/focus restore | N | N |
| Alert | info/success/warning/error, title/body/icon/actions/dismiss, hidden, long content, live announcements | N | N |
| Toast | info/success/warning/error, positions, title/body/dismiss/progress, open/closed, announcements/stacking/long content | N | N |
| Progress | linear/circular, sizes/accents/labels, determinate/indeterminate, reduced motion | N | N |
| Spinner | sizes/accents/block labels, loading composition, reduced motion; preserve functional pseudo-elements | N | N |
| Skeleton | text/heading/avatar/button/card/image, animation/reduced motion | N | N |
| Divider | accents/vertical/labelled, long labels; preserve functional pseudo-elements | N | N |

## Evidence so far (chunk 2a)

`apps/docs/tests/renaissance.spec.ts` exercises representative buttons, cards, inputs and tabs under html/body/container/component scopes. Focus, invalid-field, same-family hover and no clip-path assertions pass on Chromium, mobile Chromium and mobile WebKit. `theme-foundation.spec.ts` exercises custom hooks and narrow representative markup across the seven existing palettes. This is not full row coverage.

Desktop and mobile WebKit screenshots of the production button page were opened and reviewed: `.theme-evaluation/renaissance-buttons-chromium.png`, `.theme-evaluation/renaissance-buttons-mobile-webkit.png`. Button variants/sizes/disabled examples look coherent; code panels fit. These are working screenshots, not approved replacement baselines. No manual visual inspection of the remaining inventory yet. Renaissance's old two visual baselines remain intentionally unupdated/unvalidated after redesign; the other 29 visual tests pass unchanged.

Typography/border hooks now reach the shipped controls, statuses and panel containers. No row becomes complete because those hooks exist. Skeleton and progress animations, overlays, native choice controls, input groups, switches, alerts and all remaining variants still need theme-specific rendered review.

Shared cross-cuts for every applicable row: local theme on html/body/container/component itself; sibling isolation and nested switching; forced colors; reduced motion; focus ring not clipped; coarse-pointer targets; narrow containers at wide viewport; readable foreground/background and necessary non-text contrast.

Documentation shell is separate coverage: landing, desktop/mobile nav, selector, code panels (demo and MDX), tables, utility demos. Quiet defaults must not disable explicit utilities or functional pseudo-elements.
