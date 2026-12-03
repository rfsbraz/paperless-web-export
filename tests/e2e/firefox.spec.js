import { test, expect, firefox } from '@playwright/test';
import { withExtension } from 'playwright-webextext';
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const uuid = 'c4f0c1a8-2d7b-4f19-9a6e-0b3d5e7a91c2';
const extensionId = 'paperless-web-export@rfsbraz.github.io';

test('Firefox package loads and the background reports no adapters', async () => {
  await mkdir('work', { recursive: true });
  const root = await mkdtemp(resolve('work', 'firefox-'));
  await cp('dist/firefox', root + '/extension', { recursive: true });
  const manifest = JSON.parse(await readFile(root + '/extension/manifest.json', 'utf8'));
  // Test-only bridge: Playwright cannot open privileged Firefox extension pages.
  // Never included in production zips.
  manifest.content_scripts = [{ matches: ['https://example.com/*'], js: ['fixture-bridge.js'] }];
  await writeFile(root + '/extension/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
  await writeFile(
    root + '/extension/fixture-bridge.js',
    `chrome.runtime.sendMessage({ type: 'adapters:list' }).then(response => {
      const count = Array.isArray(response?.adapters) ? response.adapters.length : -1;
      document.documentElement.setAttribute('data-adapter-count', String(count));
    }).catch(error => {
      document.documentElement.setAttribute('data-adapter-error', String(error));
    });`
  );

  const browserType = withExtension(firefox, resolve(root, 'extension'));
  browserType.overridePermissions = async profile => {
    await mkdir(profile, { recursive: true });
    await writeFile(
      profile + '/extension-preferences.json',
      JSON.stringify({
        [extensionId]: { permissions: [], origins: ['https://example.com/*'] }
      })
    );
  };
  const context = await browserType.launchPersistentContext(root + '/profile', {
    headless: true,
    firefoxUserPrefs: {
      'extensions.webextensions.uuids': JSON.stringify({
        [extensionId]: uuid
      })
    }
  });
  try {
    const page = await context.newPage();
    await page.goto('https://example.com/');
    await expect
      .poll(async () => (await page.locator('html').getAttribute('data-adapter-count')) || '', {
        timeout: 30000
      })
      .toBe('0');
  } finally {
    await context.close();
  }
});
