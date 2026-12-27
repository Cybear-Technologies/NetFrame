// NetFrame — every documented component demo: keyboard focus, containment and captures per theme
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import { expect, test, type Locator, type Page } from '@playwright/test';
import { builtRoutes } from './routes';
import { documentOverflow, horizontalOffenders, settle } from './helpers/layout';

const THEMES = [
  { name: 'default', value: null },
  { name: 'renaissance', value: 'nf-theme-renaissance' },
  { name: 'noir', value: 'nf-theme-noir' },
] as const;

const FOCUSABLE = 'a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])';
const SCREENSHOTS = process.env['THEME_SCREENSHOTS'] === '1';

/** Focus indicator: visible outline or box-shadow on a focus-visible element. */
async function focusIndicator(locator: Locator): Promise<{ visible: boolean; outline: string; shadow: string }> {
  return locator.evaluate((el) => {
    const s = getComputedStyle(el);
    const outline = s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0;
    const shadow = s.boxShadow !== 'none';
    return { visible: outline || shadow, outline: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`, shadow: s.boxShadow };
  });
}

for (const route of builtRoutes().filter((r) => r.startsWith('/components/'))) {
  for (const theme of THEMES) {
    test(`${route} ${theme.name}: demos contained, focusable controls show focus`, async ({ page }, testInfo) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width: 390, height: 900 });
      await page.addInitScript((value) => {
        if (value) localStorage.setItem('nf-theme', value);
        else localStorage.removeItem('nf-theme');
      }, theme.value);
      await page.goto(route);
      await settle(page);
      if (theme.value) await expect(page.locator('html')).toHaveClass(new RegExp(theme.value));

      const previews = page.locator('.demo-preview');
      const count = await previews.count();
      expect(count, `${route}: has demos`).toBeGreaterThan(0);
      expect(await documentOverflow(page), `${route}: document overflow`).toBeLessThanOrEqual(1);
      expect(await horizontalOffenders(page), `${route}: offenders`).toEqual([]);

      const failures: string[] = [];
      for (let i = 0; i < count; i++) {
        const preview = previews.nth(i);
        await preview.scrollIntoViewIfNeeded();
        await expect(preview, `${route} demo ${i}: visible`).toBeVisible();

        // Each demo box must hold its own content: no clipped or spilling children.
        const spill = await preview.evaluate((el) => {
          const box = el.getBoundingClientRect();
          return [...el.querySelectorAll<HTMLElement>('*')]
            .filter((child) => {
              if (child.closest('[hidden], [inert], .nf-hidden')) return false;
              const r = child.getBoundingClientRect();
              if (r.width === 0 || r.height === 0) return false;
              const s = getComputedStyle(child);
              if (s.position === 'fixed' || s.position === 'absolute') return false; // overlays/tooltips
              // Content clipped or scrolled by a declared container inside the demo (table wrap,
              // tab list, progress track sliding indeterminate bar) is intentional.
              for (let p = child.parentElement; p && p !== el; p = p.parentElement) {
                const ov = getComputedStyle(p).overflowX;
                if (ov !== 'visible') return false;
              }
              return r.right > box.right + 1 || r.left < box.left - 1;
            })
            .map((child) => child.className || child.tagName)
            .slice(0, 5);
        });
        if (spill.length) failures.push(`demo ${i} spills: ${spill.join(', ')}`);

        // Keyboard focus: every enabled focusable control in the demo shows a focus indicator.
        const focusables = preview.locator(FOCUSABLE);
        const total = await focusables.count();
        for (let j = 0; j < total; j++) {
          const control = focusables.nth(j);
          if (!(await control.isVisible())) continue;
          if (await control.evaluate((el) => (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true' || !!el.closest('[inert]'))) continue;
          await page.keyboard.press('Shift');
          await control.focus();
          const indicator = await focusIndicator(control);
          const label = (await control.evaluate((el) => `${el.tagName.toLowerCase()}.${el.className || ''} "${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 32)}"`));
          if (!indicator.visible) failures.push(`demo ${i} focus has no indicator: ${label}`);
        }

        if (SCREENSHOTS) {
          const slug = route.replace(/^\/components\/|\/$/g, '').replace(/\//g, '-') || 'index';
          await preview.screenshot({ path: `../../.theme-evaluation/bullet3/${theme.name}/${slug}-${i}.png`, animations: 'disabled' });
        }
      }

      expect(failures, `${route} ${theme.name}`).toEqual([]);
      void testInfo;
    });
  }
}
