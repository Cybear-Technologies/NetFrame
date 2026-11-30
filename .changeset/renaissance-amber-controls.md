---
"netframe": minor
---

Redesign the Renaissance theme's controls after the menus of *Deus Ex: Human Revolution*: warm near-black surfaces, amber selection, bronze control edges and dark title rails. Primary buttons use a shallow amber-tinted fill with an amber edge that brightens on interaction; secondary buttons use dark fills with bronze boundaries; selected tabs get an amber tint and perimeter; keyboard focus is ivory so it reads apart from selection.

Renaissance colours change: primary `#F2AB32`, secondary `#D3A875`, and semantic status colours for error, warning, success and info. The new hooks `--nf-button-primary-bg`, `--nf-button-primary-text`, `--nf-button-primary-border`, `--nf-button-secondary-bg`, `--nf-button-secondary-text`, `--nf-button-secondary-border`, `--nf-button-secondary-hover-border`, `--nf-tab-selected-shadow` and `--nf-focus-ring-color` are additive and fall back to the previous component values. Nested unrelated themes reset them.

Add a Device inventory recipe under Recipes in the docs: a selectable device list, status readout, segmented load meter, slot grid and inline confirmation, built only from existing classes plus a scoped style block. Class reference tables describe colour roles instead of default-palette colours.
