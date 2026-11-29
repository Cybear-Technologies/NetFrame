// NetFrame — rendered inventory contact sheets (not complete state coverage)
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { test, expect } from '@playwright/test';
import { builtRoutes } from './routes';
import { settle } from './helpers/layout';

for (const theme of ['renaissance', 'noir']) {
  test(`${theme} shipped component contact sheet`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.addInitScript((name) => localStorage.setItem('nf-theme', `nf-theme-${name}`), theme);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    const images: { route: string; src: string }[] = [];
    for (const route of builtRoutes().filter((route) => route.startsWith('/components/'))) {
      await page.goto(route);
      await settle(page);
      const preview = page.locator('.demo-preview').first();
      await expect(preview).toBeVisible();
      if (process.env['THEME_SCREENSHOTS'] === '1') {
        const png = await preview.screenshot({ animations: 'disabled', caret: 'hide' });
        images.push({ route, src: `data:image/png;base64,${png.toString('base64')}` });
      }
    }
    expect(builtRoutes().filter((route) => route.startsWith('/components/')).length).toBeGreaterThan(0);
    if (images.length) {
      // Render screenshots, not cloned markup: no duplicate IDs/controllers or
      // loss of page styles changes what was actually rendered above.
      await page.setContent('<html lang="en"><head><title>Rendered component inventory</title></head><body><h1></h1><main></main></body></html>');
      await page.evaluate(({ items, name }) => {
        document.body.style.cssText = 'margin:0;padding:16px;background:#10100f;color:#e8e1d2;font:14px system-ui';
        document.querySelector('h1')!.textContent = `${name} — representative first demos; state coverage remains separate`;
        const main = document.querySelector('main')!;
        main.style.cssText = 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px';
        for (const item of items) {
          const figure = document.createElement('figure');
          figure.style.cssText = 'margin:0;border:1px solid #48443a;padding:8px';
          const caption = document.createElement('figcaption');
          caption.textContent = item.route;
          const img = document.createElement('img');
          img.src = item.src;
          img.alt = item.route;
          img.style.cssText = 'width:100%;height:230px;object-fit:contain';
          figure.append(caption, img);
          main.append(figure);
        }
      }, { items: images, name: theme });
      await page.locator('img').evaluateAll((imgs) => Promise.all(imgs.map((img) => (img as HTMLImageElement).decode())));
      await page.screenshot({ path: `../../.theme-evaluation/${theme}-component-inventory.png`, fullPage: true, animations: 'disabled' });
    }
  });
}
