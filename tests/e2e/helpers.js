import { expect } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';

export const EXTENSION_NAME = 'Paperless Web Export';

export async function assertPopup(page) {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await expect(page.getByRole('heading', { name: EXTENSION_NAME })).toBeVisible();
  await expect(page.locator('#adapter-status')).toHaveText('Site adapters: none bundled yet.');
  await expect(page.locator('#export-status')).toHaveText(
    'Paperless upload is not implemented yet.'
  );
  await expect(page.locator('#source-link')).toHaveAttribute(
    'href',
    'https://github.com/rfsbraz/paperless-web-export'
  );
  const stored = await page.evaluate(async () => {
    await chrome.storage.local.set({ smokeTest: true });
    const value = await chrome.storage.local.get('smokeTest');
    await chrome.storage.local.remove('smokeTest');
    const permissions = await chrome.permissions.getAll();
    return { value, permissions };
  });
  expect(stored.value.smokeTest).toBe(true);
  expect(stored.permissions.origins ?? []).not.toContain('<all_urls>');
  expect(errors).toEqual([]);
}

export async function workDir(name) {
  await mkdir('work', { recursive: true });
  return resolve('work', name);
}
