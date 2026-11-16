// NetFrame — production theme layout and accessibility evaluation
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { builtRoutes } from './routes';
import { THEMES } from '../src/scripts/theme';
import { documentOverflow, horizontalOffenders, isReachable, rect, settle } from './helpers/layout';

const CORE = ['', 'nf-theme-renaissance', 'nf-theme-noir'];
const ROUTES = [...builtRoutes(), '/__theme-not-found__/'];

for (const theme of CORE) {
  test.describe(theme || 'default theme', () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => {
        if (value) localStorage.setItem('nf-theme', value);
        else localStorage.removeItem('nf-theme');
      }, theme);
      await page.emulateMedia({ reducedMotion: 'reduce' });
    });

    for (const width of [320, 390, 768, 1440]) {
      test(`all public routes reflow at ${width}px`, async ({ page }, testInfo) => {
        test.skip(testInfo.project.name.startsWith('mobile-'), 'Desktop sweep sets explicit viewports; mobile projects run interaction checks below.');
        test.setTimeout(180_000);
        await page.setViewportSize({ width, height: 900 });
        const failures: string[] = [];
        for (const route of ROUTES) {
          await page.goto(route);
          await settle(page);
          if (await documentOverflow(page) > 1) failures.push(`${route}: document overflow`);
          for (const offender of await horizontalOffenders(page)) failures.push(`${route}: ${JSON.stringify(offender)}`);
          // Code and tables may scroll locally. Their panels must stay inside
          // the viewport and copy controls must remain outside the text flow.
          for (const panel of await page.locator('.demo-code-wrap, .docs-table-scroll, .nf-table-wrap, .docs-content pre').all()) {
            const box = await rect(panel);
            if (box.x < -1 || box.right > width + 1) failures.push(`${route}: scroll panel outside viewport`);
          }
        }
        expect(failures).toEqual([]);
      });
    }

    test('component pages meet automated contrast/accessibility checks', async ({ page }, testInfo) => {
      test.skip(testInfo.project.name.startsWith('mobile-'), 'Full axe sweep runs desktop; mobile open states covered separately.');
      test.setTimeout(240_000);
      await page.setViewportSize({ width: 1440, height: 900 });
      const failures: string[] = [];
      for (const route of builtRoutes()) {
        await page.goto(route);
        await settle(page);
        const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
        for (const v of violations) for (const n of v.nodes) failures.push(`${route}: ${v.id}: ${n.target.join(' ')} ${n.failureSummary}`);
      }
      expect(failures).toEqual([]);
    });

    test('breakpoint edges, landscape and increased text preserve reachable controls', async ({ page }, testInfo) => {
      test.skip(testInfo.project.name.startsWith('mobile-'), 'Explicit viewport evaluation runs desktop.');
      test.setTimeout(180_000);
      const widths = [639, 640, 641, 767, 768, 769, 895, 896, 897, 1023, 1024, 1025, 1151, 1152, 1153];
      for (const width of widths) {
        await page.setViewportSize({ width, height: 800 });
        for (const route of ['/', '/components/input-group/', '/components/card/']) {
          await page.goto(route);
          await settle(page);
          expect(await documentOverflow(page), `${route} at ${width}`).toBeLessThanOrEqual(1);
          expect(await horizontalOffenders(page), `${route} at ${width}`).toEqual([]);
          expect(await isReachable(page.locator('#theme-switcher'))).toBe(true);
        }
      }
      for (const viewport of [{ width: 1024, height: 800 }, { width: 1440, height: 900 }, { width: 667, height: 320 }]) {
        await page.setViewportSize(viewport);
        await page.goto('/components/button/');
        await page.addStyleTag({ content: 'html{font-size:200%}' });
        expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
        expect(await horizontalOffenders(page)).toEqual([]);
        expect(await isReachable(page.locator('#theme-switcher'))).toBe(true);
      }
    });

    test('mobile navigation remains reachable and returns keyboard focus', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 700 });
      await page.goto('/components/input-group/');
      const toggle = page.locator('#nav-toggle');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await page.keyboard.press('Escape');
      await expect(toggle).toBeFocused();
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      expect(await isReachable(toggle)).toBe(true);
      expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
    });
  });
}

for (const theme of THEMES.filter((theme) => !CORE.includes(theme))) {
  test(`other typography stays within narrow production layouts: ${theme}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name.startsWith('mobile-'), 'Explicit viewport sampling runs desktop.');
    await page.addInitScript((value) => localStorage.setItem('nf-theme', value), theme);
    await page.setViewportSize({ width: 390, height: 800 });
    for (const route of ['/', '/components/input-group/', '/components/card/']) {
      await page.goto(route);
      await settle(page);
      expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
      expect(await horizontalOffenders(page)).toEqual([]);
    }
  });
}
