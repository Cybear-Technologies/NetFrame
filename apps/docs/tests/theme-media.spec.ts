// NetFrame — theme media, native-control and open-overlay state matrix
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { builtRoutes } from './routes';
import { documentOverflow, horizontalOffenders, loadFixture, reachableAfterScroll, settle, tabKeys } from './helpers/layout';
import { docsSnippet } from './helpers/snippets';

const MODES = [
  { name: 'normal', reducedMotion: 'no-preference', forcedColors: 'none' },
  { name: 'reduced', reducedMotion: 'reduce', forcedColors: 'none' },
  { name: 'forced', reducedMotion: 'no-preference', forcedColors: 'active' },
  { name: 'combined', reducedMotion: 'reduce', forcedColors: 'active' },
] as const;
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

async function audit(page: Page, label: string) {
  const { violations } = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  if (violations.length) await test.info().attach('axe-violations', { body: JSON.stringify({ label, violations }, null, 2), contentType: 'application/json' });
  expect(violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target), detail: v.nodes[0]?.any.map((check) => check.data) })), label).toEqual([]);
}

const nativeControls = `<main class="col"><h1>Account controls</h1><form>
  <div class="nf-field"><label class="nf-label" for="identifier">Account identifier</label><input class="nf-input" id="identifier" aria-invalid="true" aria-describedby="error" value="invalid"><p class="nf-helper nf-helper-error" id="error">Review the account identifier.</p></div>
  <div class="nf-field"><label class="nf-label" for="readonly">Read only</label><input class="nf-input" id="readonly" name="readonly" readonly value="record"></div>
  <div class="nf-field"><label class="nf-label" for="disabled">Unavailable</label><input class="nf-input" id="disabled" name="disabled" disabled value="omitted"></div>
  <div class="nf-field"><label class="nf-label" for="destination">Destination</label><select class="nf-select" id="destination"><option value="local">Local</option><option value="archive">Archive</option></select></div>
  <div class="nf-field"><label class="nf-label" for="notes">Notes</label><textarea class="nf-textarea" id="notes">Account notes</textarea></div>
  <label class="nf-checkbox"><input id="checked" type="checkbox" checked><span>Checked choice</span></label>
  <label class="nf-checkbox"><input id="unchecked" type="checkbox"><span>Untouched choice</span></label>
  <label class="nf-checkbox"><input type="checkbox" disabled checked><span>Unavailable choice</span></label>
  <div role="radiogroup" aria-label="Delivery"><label class="nf-radio"><input type="radio" name="delivery" value="immediate" checked><span>Immediate</span></label><label class="nf-radio"><input type="radio" name="delivery" value="scheduled"><span>Scheduled</span></label></div>
  <div class="nf-field"><label class="nf-label" for="level">Level</label><input class="nf-range" id="level" type="range" min="0" max="100" value="50"></div>
  <label class="nf-switch"><input class="nf-switch-input" type="checkbox" role="switch" id="notifications" checked><span class="nf-switch-track" aria-hidden="true"></span><span class="nf-switch-label">Notifications</span></label>
  <button type="button" class="nf-button nf-button-primary">Save</button><button type="button" class="nf-button" disabled>Unavailable action</button>
</form></main>`;

for (const theme of ['renaissance', 'noir']) {
  for (const mode of MODES) {
    test.describe(`${theme}/${mode.name}`, () => {
      test.beforeEach(async ({ page }) => {
        await page.emulateMedia({ reducedMotion: mode.reducedMotion, forcedColors: mode.forcedColors });
        await page.setViewportSize({ width: 390, height: 800 });
      });

      test('native controls retain checked, disabled, invalid and keyboard states', async ({ page }, testInfo) => {
        await loadFixture(page, nativeControls, `<script>document.documentElement.className='nf-theme-${theme}'</script>`);
        await expect(page.getByLabel('Account identifier')).toHaveAttribute('aria-invalid', 'true');
        await page.getByLabel('Account identifier').fill('account');
        const readonly = page.getByLabel('Read only');
        await readonly.focus();
        await readonly.press('End');
        await page.keyboard.type('x');
        await expect(readonly).toHaveValue('record');
        await expect(page.getByLabel('Unavailable', { exact: true })).toBeDisabled();
        const data = await page.locator('form').evaluate((form) => Object.fromEntries(new FormData(form as HTMLFormElement)));
        expect(data['readonly']).toBe('record');
        expect(data).not.toHaveProperty('disabled');
        await page.getByLabel('Destination').selectOption('archive');
        await expect(page.getByLabel('Destination')).toHaveValue('archive');
        await page.getByLabel('Notes').fill('Notes for a narrow column');
        await expect(page.getByLabel('Notes')).toHaveValue('Notes for a narrow column');
        const checked = page.getByLabel('Checked choice', { exact: true });
        const unchecked = page.getByLabel('Untouched choice');
        await expect(checked).toBeChecked();
        await expect(unchecked).not.toBeChecked();
        const checkedFill = await checked.evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(await unchecked.evaluate((el) => getComputedStyle(el).backgroundColor), 'Checked indicator remains visibly distinct, including forced colors').not.toBe(checkedFill);
        await checked.press('Space');
        await expect(checked).not.toBeChecked();
        await expect(checked).toHaveCSS('outline-style', 'solid');
        await page.getByLabel('Immediate', { exact: true }).press('ArrowRight');
        await expect(page.getByLabel('Scheduled', { exact: true })).toBeChecked();
        const range = page.getByLabel('Level', { exact: true });
        await range.press('ArrowRight');
        expect(Number(await range.inputValue())).toBeGreaterThan(50);
        await expect(range).toHaveCSS('outline-style', 'solid');
        const notification = page.getByRole('switch', { name: 'Notifications' });
        await notification.press('Space');
        await expect(notification).not.toBeChecked();
        await expect(page.locator('.nf-switch-track')).toHaveCSS('outline-style', 'solid');
        expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
        expect(await horizontalOffenders(page)).toEqual([]);
        if (process.env['THEME_SCREENSHOTS'] === '1') await page.screenshot({ path: `../../.theme-evaluation/${theme}-${mode.name}-native-${testInfo.project.name}.png`, fullPage: true, animations: 'disabled' });
        // Scan last: do not run native label queries on an axe-instrumented document.
        await audit(page, `${theme}/${mode.name}: native controls`);
      });

      test('all shipped component demos render with square controls and media-safe motion', async ({ page }) => {
        test.setTimeout(150_000);
        await page.addInitScript((name) => localStorage.setItem('nf-theme', `nf-theme-${name}`), theme);
        const routes = builtRoutes().filter((route) => route.startsWith('/components/'));
        expect(routes.length).toBeGreaterThan(0);
        for (const route of routes) {
          await page.goto(route);
          await settle(page);
          await expect(page.locator('html')).toHaveClass(new RegExp(`nf-theme-${theme}`));
          await expect(page.locator('.demo-preview').first()).toBeVisible();
          const rounded = await page.locator('.demo-preview :is(.nf-button,.nf-input,.nf-select,.nf-textarea,.nf-card,.nf-modal,.nf-drawer)').evaluateAll((els) => els.filter((el) => getComputedStyle(el).borderRadius !== '0px').map((el) => el.className));
          expect(rounded, route).toEqual([]);
          expect(await documentOverflow(page), route).toBeLessThanOrEqual(1);
          if (mode.reducedMotion === 'reduce') {
            const moving = await page.evaluate(() => document.getAnimations().filter((animation) => {
              const duration = animation.effect?.getComputedTiming().duration;
              return typeof duration === 'number' && duration > 0.02;
            }).map((animation) => ({ name: (animation as CSSAnimation).animationName, duration: animation.effect?.getComputedTiming().duration })));
            expect(moving, `${route}: reduced motion`).toEqual([]);
          }
          if (process.env['THEME_SCREENSHOTS'] === '1' && route === '/components/accordion/' && mode.forcedColors === 'active') await page.screenshot({ path: `../../.theme-evaluation/${theme}-${mode.name}-docs-${test.info().project.name}.png` });
          await audit(page, `${theme}/${mode.name}: ${route}`);
        }
      });

      test('modal and drawer variants keep focus, hit areas and scroll regions in short/narrow layouts', async ({ page, browserName }, testInfo) => {
        test.setTimeout(90_000);
        const keys = tabKeys(browserName);
        for (const kind of ['modal', 'drawer'] as const) {
          for (const variant of kind === 'modal' ? ['nf-modal-sm', 'nf-modal-xl', 'nf-modal-full'] : ['nf-drawer-left nf-drawer-sm', 'nf-drawer-right nf-drawer-xl']) {
            const triggerId = kind === 'modal' ? 'open-modal' : 'open-drawer';
            const title = `${kind} details and long account identifier`;
            const body = Array.from({ length: 18 }, () => '<p>Long account_identifier_without_breaks_2026_archive_operations and readable supporting details.</p>').join('');
            const content = kind === 'modal'
              ? `<div class="nf-modal-overlay nf-hidden" id="modal-overlay" aria-hidden="true"><div class="nf-modal ${variant}" role="dialog" aria-modal="true" aria-labelledby="title" tabindex="-1"><div class="nf-modal-header"><h2 class="nf-modal-title" id="title">${title}</h2><button class="nf-modal-close" aria-label="Close">x</button></div><div class="nf-modal-body" role="region" tabindex="0" aria-label="Modal details">${body}</div><div class="nf-modal-footer"><button class="nf-button">Cancel</button><button class="nf-button nf-button-primary">Save</button></div></div></div>`
              : `<div class="nf-drawer-overlay nf-hidden" id="drawer-overlay"></div><div class="nf-drawer ${variant}" id="my-drawer" role="dialog" aria-modal="true" aria-hidden="true" aria-labelledby="title"><div class="nf-drawer-header"><h2 class="nf-drawer-title" id="title">${title}</h2><button class="nf-button nf-button-icon" aria-label="Close drawer">x</button></div><div class="nf-drawer-body" role="region" tabindex="0" aria-label="Drawer details">${body}</div><div class="nf-drawer-footer"><button class="nf-button">Cancel</button><button class="nf-button nf-button-primary">Save</button></div></div>`;
            await loadFixture(page, `<main><h1>Account page</h1><button class="nf-button" id="${triggerId}">Open details</button></main>${content}<script>${docsSnippet(kind)}</script>`, `<script>document.documentElement.className='nf-theme-${theme}'</script>`);
            for (const viewport of [{ width: 320, height: 800 }, { width: 667, height: 320 }]) {
              await page.setViewportSize(viewport);
              const trigger = page.locator(`#${triggerId}`);
              await trigger.click();
              const dialog = page.locator(kind === 'modal' ? '.nf-modal' : '#my-drawer');
              await expect(dialog).toBeVisible();
              if (kind === 'drawer') await dialog.evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => undefined));
              await expect(page.locator('main')).toHaveJSProperty('inert', true);
              const buttons = dialog.locator('button');
              await buttons.last().focus();
              await page.keyboard.press(keys.tab);
              await expect(buttons.first()).toBeFocused();
              await page.keyboard.press(keys.shiftTab);
              await expect(buttons.last()).toBeFocused();
              expect(await reachableAfterScroll(buttons.first())).toBe(true);
              const scroll = dialog.locator(kind === 'modal' ? '.nf-modal-body' : '.nf-drawer-body');
              expect(await scroll.evaluate((el) => el.scrollHeight > el.clientHeight)).toBe(true);
              await scroll.evaluate((el) => { el.scrollTop = el.scrollHeight; });
              expect(await scroll.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
              expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
              expect(await horizontalOffenders(page)).toEqual([]);
              await page.keyboard.press('Escape');
              await expect(trigger).toBeFocused();
              await expect(page.locator('main')).toHaveJSProperty('inert', false);
            }
            // Reopen for the visual/axe evidence after all interaction assertions.
            await page.locator(`#${triggerId}`).click();
            if (kind === 'drawer') await page.locator('#my-drawer').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)).then(() => undefined));
            if (process.env['THEME_SCREENSHOTS'] === '1' && variant.includes('xl')) await page.screenshot({ path: `../../.theme-evaluation/${theme}-${mode.name}-${kind}-${testInfo.project.name}.png`, animations: 'disabled' });
            await audit(page, `${theme}/${mode.name}/${kind}/${variant}`);
          }
        }
      });
    });
  }
}
