// NetFrame — open-overlay and transient-state matrix across media modes
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { documentOverflow, loadFixture, settle } from './helpers/layout';

// Default palette, Renaissance and Noir, each in normal, reduced-motion,
// forced-colors and combined media. Every state is opened in its real open form.
const THEMES = [
  { name: 'default', cls: '' },
  { name: 'renaissance', cls: 'nf-theme-renaissance' },
  { name: 'noir', cls: 'nf-theme-noir' },
] as const;

const MODES = [
  { name: 'normal', reducedMotion: 'no-preference', forcedColors: 'none' },
  { name: 'reduced', reducedMotion: 'reduce', forcedColors: 'none' },
  { name: 'forced', reducedMotion: 'no-preference', forcedColors: 'active' },
  { name: 'combined', reducedMotion: 'reduce', forcedColors: 'active' },
] as const;

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

const section = (body: string, extra = '') =>
  `<section class="col ${extra}" style="min-height:0">${body}</section>`;

// Each state is a self-contained, visibly open fixture. `root` is the element that must be visible.
const STATES = {
  dropdown: {
    root: '.nf-dropdown-menu',
    surface: '.nf-dropdown-menu',
    html: section(`<div class="nf-dropdown" style="margin-bottom:12rem">
      <button class="nf-button nf-button-ghost nf-dropdown-trigger" aria-expanded="true" aria-haspopup="menu">OPTIONS</button>
      <ul class="nf-dropdown-menu" role="menu">
        <li class="nf-dropdown-label" role="none">DIAGNOSTICS</li>
        <li role="none"><button class="nf-dropdown-item" role="menuitem" id="first-item">SCAN_NODE</button></li>
        <li role="none"><button class="nf-dropdown-item" role="menuitem">PURGE_CACHE</button></li>
        <li class="nf-dropdown-divider" role="separator"></li>
        <li role="none"><button class="nf-dropdown-item nf-dropdown-item-danger" role="menuitem">TERMINATE</button></li>
      </ul></div>`),
  },
  tooltip: {
    root: '.nf-tooltip',
    surface: '.nf-tooltip',
    html: section(`<span class="nf-tooltip-wrap" id="tip" style="margin-top:var(--nf-space-8)">
      <button class="nf-button nf-button-ghost" id="tip-trigger">HOVER_ME</button>
      <span class="nf-tooltip" role="tooltip" id="tip-text">NODE_DETAILS</span></span>`),
    // Keyboard focus reveals the tooltip through :focus-within, avoiding pointer timing.
    reveal: async (page: Page) => page.locator('#tip-trigger').focus(),
  },
  toast: {
    root: '.nf-toast',
    surface: '.nf-toast',
    html: section(`<div class="nf-toast nf-toast-error" role="alert" style="position:static;min-width:0;max-width:none;animation:none">
      <div class="nf-toast-content"><div class="nf-toast-title">CONNECTION_LOST</div>
      <div class="nf-toast-message">Node 047 unreachable. Retrying in 5s.</div></div>
      <button class="nf-toast-close" aria-label="Dismiss">✕</button></div>`),
  },
  modal: {
    root: '.nf-modal',
    surface: '.nf-modal',
    html: `<div class="nf-modal-overlay"><div class="nf-modal nf-modal-sm" role="dialog" aria-modal="true" aria-labelledby="m-title">
      <div class="nf-modal-header"><h2 class="nf-modal-title" id="m-title">Confirm node purge</h2><button class="nf-modal-close" aria-label="Close">✕</button></div>
      <div class="nf-modal-body"><p>Purging removes cached records for Node 047.</p></div>
      <div class="nf-modal-footer"><button class="nf-button">Cancel</button><button class="nf-button nf-button-primary">Purge</button></div></div></div>`,
  },
  drawer: {
    root: '.nf-drawer',
    surface: '.nf-drawer',
    html: `<div class="nf-drawer-overlay"></div><div class="nf-drawer nf-drawer-right" role="dialog" aria-modal="true" aria-labelledby="d-title">
      <div class="nf-drawer-header"><h2 class="nf-drawer-title" id="d-title">Node details</h2><button class="nf-button nf-button-icon" aria-label="Close drawer">✕</button></div>
      <div class="nf-drawer-body"><p>Latency 12ms. Uplink stable.</p></div>
      <div class="nf-drawer-footer"><button class="nf-button">Cancel</button><button class="nf-button nf-button-primary">Save</button></div></div>`,
  },
  skeleton: {
    root: '.nf-skeleton',
    surface: '.nf-skeleton',
    html: section(`<div style="width:100%;max-width:28rem;display:flex;flex-direction:column;gap:var(--nf-space-2)" role="status" aria-label="Loading account">
      <span class="nf-skeleton nf-skeleton-heading"></span>
      <span class="nf-skeleton nf-skeleton-text"></span>
      <span class="nf-skeleton nf-skeleton-text nf-skeleton-text-short"></span></div>`),
  },
  spinner: {
    root: '.nf-spinner',
    surface: '.nf-spinner',
    html: section(`<span class="nf-spinner" role="status" aria-label="Loading"></span>
      <span class="nf-spinner nf-spinner-xl" role="status" aria-label="Loading"></span>`),
  },
} as const;

type StateName = keyof typeof STATES;

async function audit(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) })), label).toEqual([]);
}

for (const theme of THEMES) {
  for (const mode of MODES) {
    test.describe(`${theme.name}/${mode.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ reducedMotion: mode.reducedMotion, forcedColors: mode.forcedColors });
        await page.setViewportSize({ width: 390, height: 800 });
      });

      for (const name of Object.keys(STATES) as StateName[]) {
        test(`${name} is open, visible and motion-safe`, async ({ page }) => {
          const state = STATES[name];
          const extraHead = theme.cls ? `<script>document.documentElement.className='${theme.cls}'</script>` : '';
          await loadFixture(page, `<main>${state.html}</main>`, extraHead);
          if ('reveal' in state) await state.reveal(page);
          await settle(page);

          const root = page.locator(state.root).first();
          await expect(root).toBeVisible();
          // Tooltips fade in; wait for the open state rather than axe-scanning a transparent bubble.
          if (name === 'tooltip') await expect(root).toHaveCSS('opacity', '1');
          const box = await root.boundingBox();
          expect(box && box.width > 0 && box.height > 0, `${name}: non-empty box`).toBe(true);

          // Motion: reduced-motion users get no running animation or transition on the state.
          if (mode.reducedMotion === 'reduce') {
            const moving = await page.evaluate(() => document.getAnimations()
              .filter((a) => {
                const timing = a.effect?.getComputedTiming();
                return a.playState === 'running' && (timing?.duration as number) > 20 && timing?.iterations !== 0;
              })
              .map((a) => (a as CSSAnimation).animationName));
            expect(moving, `${name}: animations under reduced motion`).toEqual([]);
          }

          // Forced colors: author backgrounds are removed, so the state must keep a border or outline.
          if (mode.forcedColors === 'active') {
            const visibleEdge = await page.locator(state.surface).first().evaluate((el) => {
              const s = getComputedStyle(el);
              const borders = [s.borderTopWidth, s.borderRightWidth, s.borderBottomWidth, s.borderLeftWidth].some((w) => parseFloat(w) > 0);
              const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
              return borders || outline;
            });
            expect(visibleEdge, `${name}: visible edge under forced colors`).toBe(true);
          }

          expect(await documentOverflow(page), `${name}: overflow`).toBeLessThanOrEqual(1);
          await audit(page, `${theme.name}/${mode.name}: ${name}`);
        });
      }
    });
  }
}
