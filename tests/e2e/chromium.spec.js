import { test, expect, chromium } from '@playwright/test';
import { resolve } from 'node:path';
import { assertPopup, EXTENSION_NAME, workDir } from './helpers.js';

test('Chrome package loads and the popup shows the scaffold status', async () => {
  const root = resolve('dist/chrome');
  const context = await chromium.launchPersistentContext(await workDir('chromium-profile'), {
    channel: 'chromium',
    headless: true,
    args: [`--disable-extensions-except=${root}`, `--load-extension=${root}`]
  });
  try {
    const settings = await context.newPage();
    await settings.goto('chrome://extensions');
    const extensions = await settings.evaluate(() =>
      chrome.developerPrivate.getExtensionsInfo({ includeDisabled: true, includeTerminated: true })
    );
    const installed = extensions.find(entry => entry.name === EXTENSION_NAME);
    expect(installed, 'Chrome must load the real extension manifest').toBeTruthy();
    expect(installed.state).toBe('ENABLED');
    expect(installed.manifestErrors).toEqual([]);
    const popup = await context.newPage();
    await popup.goto(`chrome-extension://${installed.id}/popup.html`);
    await assertPopup(popup);
  } finally {
    await context.close();
  }
});
