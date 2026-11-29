// NetFrame — packaged consumer-skill generation regression evaluation
// Copyright (C) 2026 Cybear Technologies
// SPDX-License-Identifier: GPL-3.0-only

import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { prepareConsumer, REPO } from '../../../evaluations/themes/prepare.mjs';
import { documentOverflow, horizontalOffenders, settle } from './helpers/layout';

const ROOT = path.join(REPO, 'evaluations/themes');
const frozen = JSON.parse(fs.readFileSync(path.join(ROOT, 'frozen.json'), 'utf8'));
const runOverride = process.env['THEME_CONSUMER_RUN'];
if (runOverride && !/^[a-z0-9-]+$/.test(runOverride)) throw new Error('Invalid consumer run name');
const tasks = JSON.parse(fs.readFileSync(path.join(ROOT, 'tasks.json'), 'utf8')).tasks as { id: string }[];
let prepared: ReturnType<typeof prepareConsumer>;
let classes: Set<string>;
let properties: Set<string>;

test.beforeAll(() => {
  prepared = prepareConsumer();
  const css = ['netframe.css', 'themes.css'].map((name) => fs.readFileSync(path.join(prepared.consumer, 'node_modules/netframe/dist', name), 'utf8')).join('\n');
  classes = new Set([...css.matchAll(/\.(nf-[a-z0-9-]+)/g)].map((m) => m[1]!));
  properties = new Set([...css.matchAll(/(--nf-[a-z0-9-]+)\s*:/g)].map((m) => m[1]!));
});
test.afterAll(() => { if (prepared) fs.rmSync(prepared.consumer, { recursive: true, force: true }); });

for (const task of tasks) {
  test(`packaged generation: ${task.id}`, async ({ page }, testInfo) => {
    const run = runOverride ?? frozen.tasks?.[task.id] ?? frozen.run;
    if (!/^[a-z0-9-]+$/.test(run)) throw new Error('Invalid frozen run name');
    const output = path.join(ROOT, 'runs', run, task.id);
    const html = fs.readFileSync(path.join(output, 'index.html'), 'utf8');
    const generation = JSON.parse(fs.readFileSync(path.join(output, 'generation.json'), 'utf8'));
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('requestfailed', (request) => errors.push(request.url()));
    page.on('request', (request) => {
      if (!['http://localhost:4329', 'data:'].includes(new URL(request.url()).origin) && !request.url().startsWith('data:')) errors.push(`External: ${request.url()}`);
    });
    expect(html.trimStart()).toMatch(/^<!doctype html>/i);
    expect(html).not.toMatch(/```|inspired by|Deus Ex|Blade Runner/i);
    expect(generation.error).toBeNull();
    const unknownTokens = [...html.matchAll(/--nf-[a-z0-9-]+/g)].map((m) => m[0]).filter((token) => !properties.has(token));
    expect([...new Set(unknownTokens)], 'No invented public custom properties').toEqual([]);
    await page.route('**/__consumer/**', async (route) => {
      const relative = decodeURIComponent(new URL(route.request().url()).pathname).replace(/^\/__consumer\//, '');
      if (relative === `${task.id}.html`) return route.fulfill({ contentType: 'text/html', body: html });
      const file = path.resolve(prepared.consumer, relative);
      if (!file.startsWith(path.join(prepared.consumer, 'node_modules/netframe') + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        errors.push(`Unsupported consumer asset: ${relative}`);
        return route.fulfill({ status: 404, body: 'Not found' });
      }
      const contentType = file.endsWith('.css') ? 'text/css' : file.endsWith('.woff2') ? 'font/woff2' : 'application/octet-stream';
      return route.fulfill({ contentType, body: fs.readFileSync(file) });
    });
    await page.goto(`/__consumer/${task.id}.html`);
    await settle(page);
    const unknownClasses = await page.locator('[class]').evaluateAll((elements) => elements.flatMap((el) => [...el.classList].filter((name) => name.startsWith('nf-'))));
    expect([...new Set(unknownClasses.filter((name) => !classes.has(name)))], 'No invented public classes').toEqual([]);
    const duplicateIds = await page.locator('[id]').evaluateAll((els) => els.map((el) => el.id).filter((id, i, all) => all.indexOf(id) !== i));
    expect(duplicateIds).toEqual([]);
    await expect(page.getByRole('heading').first()).toBeVisible();
    if (['dashboard', 'reflow', 'themes'].includes(task.id)) await expect(page.locator('.nf-card').first()).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map((v) => ({ id: v.id, targets: v.nodes.map((n) => n.target) }))).toEqual([]);
    // Audit and interaction phases use independent documents of the identical
    // original output. Firefox 1572 can crash on native label lookup after axe
    // has instrumented this document; trace settings do not affect the crash.
    // Do not skip either phase, change selectors to bypass labels, or repair HTML.
    await page.reload();
    await settle(page);
    for (const viewport of [{ width: 320, height: 800 }, { width: 390, height: 800 }, { width: 1440, height: 900 }, { width: 667, height: 320 }]) {
      await page.setViewportSize(viewport);
      expect(await documentOverflow(page), JSON.stringify(viewport)).toBeLessThanOrEqual(1);
      expect(await horizontalOffenders(page), JSON.stringify(viewport)).toEqual([]);
    }
    await page.setViewportSize({ width: 390, height: 800 });
    if (task.id === 'settings') {
      const field = page.getByLabel('Account identifier', { exact: false });
      await expect(field).toHaveAttribute('aria-invalid', 'true');
      expect(await field.evaluate((el) => !!el.closest('.nf-input-group'))).toBe(true);
      const checkbox = page.getByLabel('Email notifications', { exact: false });
      const wasChecked = await checkbox.isChecked();
      await checkbox.focus();
      await page.keyboard.press('Space');
      expect(await checkbox.isChecked()).toBe(!wasChecked);
      await page.keyboard.press('Space');
      expect(await checkbox.isChecked()).toBe(wasChecked);
      await expect(page.getByRole('button', { name: 'Save settings', exact: false })).toBeVisible();
    }
    if (task.id === 'dashboard') {
      expect(await page.getByRole('table').locator('tbody tr').count()).toBeGreaterThanOrEqual(3);
      const tabs = page.getByRole('tab');
      await tabs.first().focus();
      await page.keyboard.press('ArrowRight');
      await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
      await expect(tabs.nth(1)).toBeFocused();
    }
    if (task.id === 'reflow') {
      await expect(page.getByText('operations_archive_distribution_identifier_without_breaks_2026_europe_west', { exact: true })).toBeVisible();
      const field = page.getByLabel('Destination', { exact: false });
      expect(await field.getAttribute('aria-describedby')).toBeTruthy();
    }
    if (task.id === 'modal') {
      for (const name of ['Open connection', 'Open archive']) {
        const trigger = page.getByRole('button', { name, exact: true });
        await trigger.click();
        const dialog = page.getByRole('dialog');
        await expect(dialog).toHaveCount(1);
        await expect(dialog).toBeVisible();
        await expect(dialog.getByRole('textbox')).toHaveAccessibleName(/.+/);
        expect(await page.locator('main').evaluate((el) => (el as HTMLElement).inert)).toBe(true);
        await page.keyboard.press('Shift+Tab');
        expect(await dialog.evaluate((el) => el.contains(document.activeElement))).toBe(true);
        await page.keyboard.press('Escape');
        await expect(dialog).toHaveCount(0);
        await expect(trigger).toBeFocused();
      }
    }
    if (task.id === 'themes') {
      const select = page.getByLabel('Theme', { exact: true });
      for (const [label, className, color] of [['Renaissance', 'nf-theme-renaissance', 'rgb(5, 5, 5)'], ['Noir', 'nf-theme-noir', 'rgb(16, 16, 15)'], ['Default', '', 'rgb(0, 0, 0)']] as const) {
        await select.selectOption({ label });
        await expect(page.locator('body')).toHaveCSS('background-color', color!);
        await page.reload();
        if (className) expect(await page.evaluate((name) => document.documentElement.classList.contains(name!) || document.body.classList.contains(name!), className)).toBe(true);
        else expect(await page.evaluate(() => [...document.documentElement.classList, ...document.body.classList].some((name) => name.startsWith('nf-theme-')))).toBe(false);
      }
    }
    await page.addStyleTag({ content: 'html{font-size:200%}' });
    expect(await documentOverflow(page)).toBeLessThanOrEqual(1);
    expect(await horizontalOffenders(page)).toEqual([]);
    expect(errors).toEqual([]);
    await testInfo.attach('generation-and-package', { body: JSON.stringify({ generation, evaluatedPackage: prepared.metadata, sameSuppliedPackage: generation.packageSha256 === prepared.metadata.packageSha256 }), contentType: 'application/json' });
    if (process.env['THEME_SCREENSHOTS'] === '1') await page.screenshot({ path: `../../.theme-evaluation/consumer-${run}-${task.id}-${testInfo.project.name}.png`, fullPage: true, animations: 'disabled' });
  });
}
