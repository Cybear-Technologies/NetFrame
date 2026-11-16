// NetFrame — component hook compatibility and local scope regression tests
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { test, expect } from '@playwright/test';
import { THEMES } from '../src/scripts/theme';
import { documentOverflow, horizontalOffenders, loadFixture, rect, settle } from './helpers/layout';
import { themeFixture } from './helpers/theme-fixture';

for (const theme of ['', ...THEMES]) {
  test(`component hooks preserve fallback and sibling isolation: ${theme || 'default'}`, async ({ page }) => {
    await loadFixture(page, `<section id="local" class="col ${theme}">${themeFixture('local')}</section>
      <section id="sibling" class="col ${theme}">${themeFixture('sibling')}</section>`);
    const local = page.locator('#local');
    const sibling = page.locator('#sibling');
    const baseline = await sibling.locator('.nf-button-primary').evaluate((el) => {
      const s = getComputedStyle(el);
      return { shadow: s.boxShadow, color: s.color, font: s.fontFamily };
    });
    expect(await local.locator('.nf-button-primary').evaluate((el) => getComputedStyle(el).boxShadow)).toBe(baseline.shadow);
    await local.evaluate((el) => el.setAttribute('style', `
      --nf-button-shadow: none;
      --nf-panel-shadow: none;
      --nf-pressed-offset: 1px;
      --nf-color-label: rgb(232, 225, 210);
      --nf-color-input-text: rgb(232, 225, 210);
      --nf-color-input-border: rgb(145, 169, 173);
      --nf-color-input-placeholder: rgb(184, 176, 160);
      --nf-color-success: rgb(154, 174, 145);
      --nf-color-status-warning: rgb(212, 174, 105);
      --nf-font-control-heading: sans-serif;
      --nf-tab-selected-surface: transparent;`));
    await expect(local.locator('.nf-button-primary')).toHaveCSS('box-shadow', 'none');
    await expect(local.locator('.nf-card')).toHaveCSS('box-shadow', 'none');
    await expect(local.locator('.nf-label')).toHaveCSS('color', 'rgb(232, 225, 210)');
    await expect(local.locator('.nf-input')).toHaveCSS('color', 'rgb(232, 225, 210)');
    await expect(local.locator('.nf-input')).toHaveCSS('border-top-color', 'rgb(145, 169, 173)');
    expect(await local.locator('.nf-input').evaluate((el) => getComputedStyle(el, '::placeholder').color)).toBe('rgb(184, 176, 160)');
    await expect(local.locator('.nf-alert')).toHaveCSS('border-inline-start-color', 'rgb(154, 174, 145)');
    await expect(local.locator('.nf-toast')).toHaveCSS('border-left-color', 'rgb(212, 174, 105)');
    await expect(local.locator('th')).toHaveCSS('font-family', 'sans-serif');
    await expect(local.locator('[aria-selected="true"]')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    const button = local.locator('.nf-button-primary');
    await button.scrollIntoViewIfNeeded();
    // Desktop mouse and emulated touch projects both exercise :active via mouse down.
    const box = await rect(button);
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(button).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 1, 1)');
    await page.mouse.up();
    expect(await sibling.locator('.nf-button-primary').evaluate((el) => {
      const s = getComputedStyle(el);
      return { shadow: s.boxShadow, color: s.color, font: s.fontFamily };
    })).toEqual(baseline);
    expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
    expect(await horizontalOffenders(page)).toEqual([]);
  });
}

test('hooks work on a component itself without changing explicit effect utilities', async ({ page }) => {
  await loadFixture(page, `<button class="nf-button nf-button-primary nf-shadow-secondary" style="--nf-button-shadow:none;--nf-pressed-offset:0px">Explicit shadow</button>
    <input class="nf-input nf-theme-renaissance nf-font-body" aria-label="Local field" style="--nf-color-input-text:rgb(232,225,210)" value="Local scope">
    <div class="nf-card nf-card-elevated" style="--nf-panel-shadow:none"><div class="nf-card-body">Local panel</div></div>`);
  await expect(page.locator('.nf-button')).not.toHaveCSS('box-shadow', 'none');
  await expect(page.locator('.nf-input')).toHaveCSS('color', 'rgb(232, 225, 210)');
  await expect(page.locator('.nf-input')).toHaveCSS('font-family', /JetBrains Mono/);
  await expect(page.locator('.nf-card')).toHaveCSS('box-shadow', 'none');
});

test('representative fixture keeps wrapped actions usable with increased text size', async ({ page }) => {
  await loadFixture(page, `<section class="col">${themeFixture('reflow')}</section>`, '<style>html{font-size:200%}</style>');
  await settle(page);
  expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
  expect(await horizontalOffenders(page)).toEqual([]);
  for (const button of await page.locator('.nf-card-footer .nf-button').all()) {
    const geometry = await button.evaluate((el) => ({
      client: el.clientHeight, scroll: el.scrollHeight, width: el.getBoundingClientRect().width,
      parent: el.parentElement!.getBoundingClientRect().width,
    }));
    expect(geometry.scroll).toBeLessThanOrEqual(geometry.client + 1);
    expect(geometry.width).toBeLessThanOrEqual(geometry.parent);
    expect(geometry.client).toBeGreaterThanOrEqual(44);
  }
});
