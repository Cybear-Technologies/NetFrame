// NetFrame — source fidelity and phone usability across both code renderers
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { test, expect } from '@playwright/test';
import { documentOverflow, horizontalOffenders, rect, reachableAfterScroll, settle } from './helpers/layout';
import { builtRoutes } from './routes';

const PAGES = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/pages');
const ROUTES = builtRoutes().map((route) => route.replace(/^\/|\/$/g, ''))
  .filter((route) => fs.existsSync(path.join(PAGES, `${route}.mdx`)));

for (const theme of ['', 'nf-theme-renaissance', 'nf-theme-noir']) {
  for (const width of [320, 390]) {
    test(`${theme || 'default'} code renderers preserve source at ${width}px`, async ({ page, context, browserName }) => {
      test.setTimeout(120_000);
      await page.setViewportSize({ width, height: 800 });
      await page.addInitScript((value) => {
        if (value) localStorage.setItem('nf-theme', value);
        else localStorage.removeItem('nf-theme');
      }, theme);
      if (browserName === 'chromium') await context.grantPermissions(['clipboard-read', 'clipboard-write']);
      else await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (text: string) => { (window as unknown as { copied: string }).copied = text; } } }));
      const languages = new Set<string>();
      for (const route of ROUTES) {
        await page.goto(`/${route}/`);
        await settle(page);
        const source = fs.readFileSync(path.join(PAGES, `${route}.mdx`), 'utf8');
        const fenced = [...source.matchAll(/^```([^\n]*)\n([\s\S]*?)^```\s*$/gm)].map((match) => ({ language: match[1]!.trim(), text: match[2]!.replace(/\n$/, '') }));
        const blocks = page.locator('.docs-content pre.astro-code');
        expect(await blocks.count(), `${route}: every authored fence rendered`).toBe(fenced.length);
        for (let i = 0; i < fenced.length; i++) {
          const pre = blocks.nth(i);
          const expected = fenced[i]!;
          languages.add(expected.language);
          expect(await pre.locator('code').textContent(), `${route}: fence ${i} original characters/newlines`).toBe(expected.text);
          await expect(pre).toHaveAttribute('tabindex', '0');
          await pre.focus();
          await expect(pre).toBeFocused();
          await page.keyboard.press('ArrowRight');
          const box = await rect(pre);
          expect(box.x).toBeGreaterThanOrEqual(0);
          expect(box.right).toBeLessThanOrEqual(width + 1);
          if (browserName === 'chromium' && i === 0) {
            // Native selection/copy for standalone fences, which have no custom
            // copy button. Visual wrapping must not create source newlines.
            await pre.evaluate((el) => {
              const range = document.createRange();
              range.selectNodeContents(el.querySelector('code')!);
              const selection = getSelection();
              selection!.removeAllRanges();
              selection!.addRange(range);
            });
            await page.keyboard.press('ControlOrMeta+c');
            expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected.text);
          }
        }
        for (const wrap of await page.locator('.demo-wrap').all()) {
          const button = wrap.locator('.demo-copy');
          const code = wrap.locator('.demo-code code');
          const original = await button.getAttribute('data-code');
          expect(await code.textContent()).toBe(original);
          expect(await reachableAfterScroll(button)).toBe(true);
          await button.click();
          await expect(button).toContainText('COPIED');
          const copied = browserName === 'chromium' ? await page.evaluate(() => navigator.clipboard.readText())
            : await page.evaluate(() => (window as unknown as { copied: string }).copied);
          expect(copied).toBe(original);
          const bar = await rect(wrap.locator('.demo-code-bar'));
          const pre = await rect(wrap.locator('.demo-code'));
          expect(bar.bottom).toBeLessThanOrEqual(pre.y + 1);
        }
        // Keep pointer neutral: enlarging text can move an unrelated tooltip
        // trigger under the last copy-button click. Hover placement has its own
        // tests; this check measures code/page reflow, not incidental hover.
        await page.mouse.move(0, 0);
        await page.addStyleTag({ content: 'html{font-size:200%}' });
        const offenders = await horizontalOffenders(page);
        expect(await documentOverflow(page), `${route}: enlarged text; ${JSON.stringify(offenders)}`).toBeLessThanOrEqual(1);
        expect(offenders, `${route}: enlarged text`).toEqual([]);
      }
      for (const language of ['html', 'css', 'js', 'bash']) expect(languages.has(language), language).toBe(true);
    });
  }
}
