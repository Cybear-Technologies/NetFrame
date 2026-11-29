// NetFrame — Noir palette, local scope and production persistence checks
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { test, expect } from '@playwright/test';
import { THEMES } from '../src/scripts/theme';
import { documentOverflow, horizontalOffenders, loadFixture, settle } from './helpers/layout';
import { themeFixture } from './helpers/theme-fixture';

for (const scope of ['html', 'body', 'container', 'component']) {
  test(`Noir rectangular treatment at ${scope} scope`, async ({ page }) => {
    await loadFixture(page, `<section class="col" id="scope">${themeFixture('noir')}</section>`);
    await page.evaluate((placement) => {
      const target = placement === 'html' ? document.documentElement : placement === 'body' ? document.body
        : placement === 'component' ? document.querySelector('.nf-card')! : document.querySelector('#scope')!;
      target.classList.add('nf-theme-noir');
    }, scope);
    await settle(page);
    await expect(page.locator('.nf-input')).toHaveCSS('color', 'rgb(232, 225, 210)');
    await expect(page.locator('.nf-input')).toHaveCSS('border-top-width', '1px');
    await expect(page.locator('.nf-input')).toHaveCSS('font-family', /system-ui/);
    await expect(page.locator('.nf-input')).not.toHaveCSS('box-shadow', 'none');
    await expect(page.locator('.nf-card-title')).toHaveCSS('font-family', /Iowan Old Style/);
    await expect(page.locator('.nf-card')).toHaveCSS('background-color', 'rgb(39, 37, 31)');
    const primary = page.locator('.nf-button-primary');
    await expect(primary).toHaveCSS('background-color', 'rgb(195, 164, 107)');
    await primary.hover();
    await expect(primary).toHaveCSS('background-color', 'rgb(214, 186, 134)');
    await expect(primary).toHaveCSS('color', 'rgb(16, 16, 15)');
    await expect(page.locator('.nf-alert-success')).toHaveCSS('border-inline-start-color', 'rgb(154, 174, 145)');
    await expect(page.locator('.nf-toast-warning')).toHaveCSS('border-left-color', 'rgb(212, 174, 105)');
    await expect(page.locator('[aria-selected="true"]')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(page.locator('[aria-selected="true"]')).toHaveCSS('border-bottom-color', 'rgb(195, 164, 107)');
    for (const selector of ['.nf-card', '.nf-button-primary']) {
      const el = page.locator(selector);
      await expect(el).toHaveCSS('clip-path', 'none');
      await expect(el).toHaveCSS('border-radius', '0px');
      expect(await el.evaluate((node) => getComputedStyle(node, node.matches('.nf-card') ? '::before' : '::after').content)).toBe('none');
    }
    await page.locator('.nf-input').focus();
    await expect(page.locator('.nf-input')).toHaveCSS('outline-style', 'solid');
    await page.locator('.nf-input').evaluate((el) => el.setAttribute('aria-invalid', 'true'));
    await expect(page.locator('.nf-input')).toHaveCSS('border-top-color', 'rgb(218, 142, 128)');
    expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
    expect(await horizontalOffenders(page)).toEqual([]);
  });
}

test('Noir nested boundaries and siblings do not leak fonts, warning colors or geometry', async ({ page }) => {
  const samples = THEMES.map((theme, i) => `<section class="${theme}" id="sample-${i}">${themeFixture(`sample-${i}`)}<code>value</code><span class="nf-avatar-status nf-avatar-status-away"></span></section>`).join('');
  await loadFixture(page, `<div class="nf-theme-noir" id="outer">${samples.replaceAll('sample-', 'nested-')}</div>${samples}`);
  for (let i = 0; i < THEMES.length; i++) {
    for (const selector of ['.nf-card-title', '.nf-card', '.nf-input', 'code', '.nf-avatar-status-away', '.nf-button-primary']) {
      const style = async (id: string) => page.locator(`${id} ${selector}`).evaluate((el) => {
        const s = getComputedStyle(el);
        return [s.fontFamily, s.backgroundColor, s.borderTopWidth, s.boxShadow, s.color,
          getComputedStyle(el, '::before').content, getComputedStyle(el, '::after').content];
      });
      expect(await style(`#nested-${i}`)).toEqual(await style(`#sample-${i}`));
    }
  }
});

test('Noir production selectors, reload, navigation, switch-away and quiet shell', async ({ page }, testInfo) => {
  const failures: string[] = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('requestfailed', (request) => failures.push(request.url()));
  await page.goto('/');
  await expect(page.locator('#theme-switcher option[value="nf-theme-noir"]')).toHaveText('NOIR');
  await page.selectOption('#theme-switcher', 'nf-theme-noir');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(16, 16, 15)');
  await expect(page.locator('[data-font-category="DISPLAY"]')).toHaveText('SYSTEM_SERIF_STACK // DISPLAY');
  await expect(page.locator('[data-font-category="BODY"]')).toHaveText('SYSTEM_UI_STACK // BODY');
  await page.reload();
  await expect(page.locator('#theme-switcher')).toHaveValue('nf-theme-noir');
  await page.goto('/components/card/');
  await expect(page.locator('#theme-switcher')).toHaveValue('nf-theme-noir');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
  await expect(page.locator('.demo-preview').first()).toHaveCSS('background-image', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await settle(page);
  if (process.env['THEME_SCREENSHOTS'] === '1') await page.screenshot({ path: `../../.theme-evaluation/noir-cards-${testInfo.project.name}.png`, fullPage: true, animations: 'disabled' });
  await page.selectOption('#theme-switcher', 'nf-theme-renaissance');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(5, 5, 5)');
  await page.selectOption('#theme-switcher', '');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await page.reload();
  await expect(page.locator('#theme-switcher')).toHaveValue('');
  expect(failures).toEqual([]);
});
