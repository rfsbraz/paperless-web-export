import { test, expect, chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { assertPopup, EXTENSION_NAME, workDir } from './helpers.js';

test('Edge package loads and the popup shows the scaffold status', async () => {
  const root = resolve('dist/edge');
  const context = await chromium.launchPersistentContext(await workDir('edge-profile'), {
    channel: process.env.EDGE_CHANNEL || 'msedge',
    headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`]
  });
  try {
    const worker = context.serviceWorkers()[0] || (await context.waitForEvent('serviceworker'));
    const id = new URL(worker.url()).host;
    const popup = await context.newPage();
    await popup.goto('chrome-extension://' + id + '/popup.html');
    await expect(popup.getByRole('heading', { name: EXTENSION_NAME })).toBeVisible();
    await assertPopup(popup);
  } finally {
    await context.close();
  }
});
