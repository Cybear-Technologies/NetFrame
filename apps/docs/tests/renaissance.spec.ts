// NetFrame — Renaissance first implementation regression checks
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { test, expect } from '@playwright/test';
import { THEMES } from '../src/scripts/theme';
import { documentOverflow, horizontalOffenders, loadFixture, settle } from './helpers/layout';
import { themeFixture } from './helpers/theme-fixture';

for (const scope of ['html', 'body', 'container', 'component']) {
  test(`Renaissance typography and unclipped decoration at ${scope} scope`, async ({ page }) => {
    await loadFixture(page, `<section class="col" id="scope">${themeFixture('account')}</section>`);
    await page.evaluate((placement) => {
      const target = placement === 'html' ? document.documentElement : placement === 'body' ? document.body
        : placement === 'component' ? document.querySelector('.nf-card')! : document.querySelector('#scope')!;
      target.classList.add('nf-theme-renaissance');
    }, scope);
    await settle(page);
    const input = page.locator('.nf-input');
    const primary = page.locator('.nf-button-primary');
    await expect(input).toHaveCSS('color', 'rgb(232, 224, 204)');
    await expect(input).toHaveCSS('border-top-width', '1px');
    await expect(input).toHaveCSS('font-family', /system-ui/);
    await expect(page.locator('.nf-card-body')).toHaveCSS('font-family', /system-ui/);
    await expect(page.locator('.nf-card-title')).toHaveCSS('font-family', /Didot/);
    await expect(primary).toHaveCSS('background-color', 'rgb(64, 52, 25)');
    await expect(primary).toHaveCSS('border-top-color', 'rgb(242, 171, 50)');
    await expect(primary).toHaveCSS('box-shadow', 'none');
    await expect(primary).toHaveCSS('clip-path', 'none');
    await expect(page.locator('.nf-card')).toHaveCSS('clip-path', 'none');
    await expect(page.locator('.nf-card')).toHaveCSS('overflow', 'visible');
    expect(await primary.evaluate((el) => getComputedStyle(el, '::after').pointerEvents)).toBe('none');
    expect(await page.locator('.nf-card').evaluate((el) => getComputedStyle(el, '::before').pointerEvents)).toBe('none');
    await input.focus();
    await expect(input).toHaveCSS('outline-style', 'solid');
    await expect(input).toHaveCSS('outline-offset', '2px');
    await input.fill('A long account identifier');
    await input.evaluate((el) => el.setAttribute('aria-invalid', 'true'));
    await expect(input).toHaveCSS('border-top-color', 'rgb(248, 137, 124)');
    await primary.hover();
    await expect(primary).toHaveCSS('background-color', 'rgb(255, 211, 131)');
    await expect(primary).toHaveCSS('color', 'rgb(16, 13, 9)');
    expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
    expect(await horizontalOffenders(page)).toEqual([]);
  });
}

test('nested unrelated themes restore their interface treatment and sibling palette', async ({ page }) => {
  const others = THEMES.filter((theme) => theme !== 'nf-theme-renaissance');
  await loadFixture(page, `<section class="nf-theme-renaissance">${others.map((theme, i) => `<div class="${theme}" id="nested-${i}">${themeFixture(`nested-${i}`)}</div>`).join('')}</section>
    ${others.map((theme, i) => `<div class="${theme}" id="plain-${i}">${themeFixture(`plain-${i}`)}</div>`).join('')}`);
  for (let i = 0; i < others.length; i++) {
    const styles = async (selector: string) => page.locator(selector).evaluate((el) => {
      const s = getComputedStyle(el);
      return { font: s.fontFamily, border: s.borderTopWidth, color: s.color, shadow: s.boxShadow,
        decoration: getComputedStyle(el, '::after').content };
    });
    for (const component of ['.nf-button-primary', '.nf-input', '.nf-card-body']) {
      expect(await styles(`#nested-${i} ${component}`)).toEqual(await styles(`#plain-${i} ${component}`));
    }
  }
});

test('nested themes restore display and code fonts without overriding explicit consumer fonts', async ({ page }) => {
  const others = THEMES.filter((theme) => theme !== 'nf-theme-renaissance');
  await loadFixture(page, `<section class="nf-theme-renaissance">${others.map((theme, i) => `<div class="${theme}" id="inner-${i}"><h2>Display</h2><code>technical_value</code></div>`).join('')}</section>
    ${others.map((theme, i) => `<div class="${theme}" id="reference-${i}"><h2>Display</h2><code>technical_value</code></div>`).join('')}
    <div class="nf-theme-renaissance"><div class="nf-theme-night-city custom-font"><h2>Custom display</h2></div></div>`,
    '<style>:root{--nf-font-display:monospace}.custom-font{--nf-font-display:cursive}</style>');
  for (let i = 0; i < others.length; i++) {
    for (const selector of ['h2', 'code']) {
      const font = (id: string) => page.locator(`${id} ${selector}`).evaluate((el) => getComputedStyle(el).fontFamily);
      // Nested boundaries return to the compiled base font, not the outer serif.
      // An explicit override on the nested theme remains authoritative.
      if (selector === 'h2' && !['nf-theme-iron-signal', 'nf-theme-noir'].includes(others[i]!)) {
        await expect(page.locator(`#inner-${i} h2`)).toHaveCSS('font-family', /Space Grotesk/);
      } else {
        expect(await font(`#inner-${i}`)).toBe(await font(`#reference-${i}`));
      }
    }
  }
  await expect(page.locator('.custom-font h2')).toHaveCSS('font-family', 'cursive');
  await expect(page.locator('#reference-0 h2')).toHaveCSS('font-family', 'monospace');
});

test('production docs persist Renaissance and quiet only incidental shell effects', async ({ page }, testInfo) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.selectOption('#theme-switcher', 'nf-theme-renaissance');
  await page.reload();
  await expect(page.locator('#theme-switcher')).toHaveValue('nf-theme-renaissance');
  expect(await page.locator('body').evaluate((el) => getComputedStyle(el, '::before').content)).toBe('none');
  await expect(page.locator('.landing-main')).toHaveCSS('background-image', 'none');
  await expect(page.locator('#theme-switcher')).toHaveCSS('box-shadow', 'none');
  await page.goto('/components/button');
  await expect(page.locator('#theme-switcher')).toHaveValue('nf-theme-renaissance');
  await expect(page.locator('.demo-preview').first()).toHaveCSS('background-image', 'none');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await settle(page);
  if (process.env['THEME_SCREENSHOTS'] === '1') {
    await page.screenshot({ path: `../../.theme-evaluation/renaissance-buttons-${testInfo.project.name}.png`, fullPage: true, animations: 'disabled' });
  }
  await page.goto('/utilities/scanlines');
  // Explicit utility demos retain their generated scanline pseudo-elements.
  const explicit = page.locator('.demo-preview .nf-scanlines').first();
  await expect(explicit).toBeVisible();
  expect(await explicit.evaluate((el) => getComputedStyle(el, '::before').content)).not.toBe('none');
  await page.selectOption('#theme-switcher', '');
  await expect(page.locator('html')).not.toHaveClass(/nf-theme-renaissance/);
  await page.goto('/components/button');
  await expect(page.locator('.nf-button-primary').first()).toHaveCSS('background-color', 'rgb(0, 255, 0)');
  expect(errors).toEqual([]);
});

test('Renaissance status colours apply to alerts and reset inside nested themes', async ({ page }) => {
  await loadFixture(page, `<section class="nf-theme-renaissance">
    <div class="nf-alert nf-alert-info" id="info">Info</div>
    <div class="nf-alert nf-alert-success" id="ok">Saved</div>
    <div class="nf-theme-noir"><div class="nf-alert nf-alert-info" id="nested">Info</div></div>
  </section>
  <div class="nf-theme-noir"><div class="nf-alert nf-alert-info" id="plain">Info</div></div>`);
  await settle(page);
  await expect(page.locator('#info')).toHaveCSS('border-inline-start-color', 'rgb(118, 201, 193)');
  await expect(page.locator('#ok')).toHaveCSS('border-inline-start-color', 'rgb(185, 206, 112)');
  const edge = (id: string) => page.locator(`#${id}`).evaluate((el) => getComputedStyle(el).borderInlineStartColor);
  expect(await edge('nested')).toBe(await edge('plain'));
});

test('Renaissance status badges are tinted, readable and reset inside nested themes', async ({ page }) => {
  const badges = ['primary', 'secondary', 'tertiary', 'error'];
  const markup = badges.map((v) => `<span class="nf-badge nf-badge-${v}" id="b-${v}">${v}</span>`).join('');
  await loadFixture(page, `<section class="nf-theme-renaissance">${markup}<div class="nf-theme-noir"><span class="nf-badge nf-badge-primary" id="nested">n</span></div></section>
    <div class="nf-theme-noir"><span class="nf-badge nf-badge-primary" id="plain">n</span></div>`);
  await settle(page);
  const contrast = (id: string) => page.locator(`#${id}`).evaluate((el) => {
    const parse = (c: string) => c.match(/\d+(\.\d+)?/g)!.slice(0, 3).map(Number);
    const lum = ([r, g, b]: number[]) => {
      const [R, G, B] = [r, g, b].map((v) => { const x = (v ?? 0) / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
      return 0.2126 * R! + 0.7152 * G! + 0.0722 * B!;
    };
    const s = getComputedStyle(el);
    const [hi, lo] = [lum(parse(s.color)), lum(parse(s.backgroundColor))].sort((a, b) => b - a) as [number, number];
    return (hi + 0.05) / (lo + 0.05);
  });
  for (const v of badges) expect(await contrast(`b-${v}`), `badge ${v}`).toBeGreaterThanOrEqual(4.5);
  await expect(page.locator('#b-primary')).toHaveCSS('background-color', 'rgb(64, 52, 25)');
  expect(await page.locator('#nested').evaluate((el) => getComputedStyle(el).backgroundColor))
    .toBe(await page.locator('#plain').evaluate((el) => getComputedStyle(el).backgroundColor));
});
