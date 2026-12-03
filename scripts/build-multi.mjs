import { readFileSync, readdirSync, mkdirSync, writeFileSync, cpSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { zipFiles } from './zip.mjs';

const PACKAGE_NAME = 'paperless-web-export';
export const FIREFOX_EXTENSION_ID = 'paperless-web-export@rfsbraz.github.io';
export const FIREFOX_MIN_VERSION = '121.0';

function listedFiles(dir) {
  const out = [];
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      out.push(...listedFiles(path));
    } else {
      out.push(path.replaceAll('\\', '/'));
    }
  }
  return out;
}

export const runtimeFiles = () => [
  'background.html',
  'background.js',
  'popup.css',
  'popup.html',
  'popup.js',
  ...listedFiles('src').filter(file => file.endsWith('.js') || file.endsWith('.mjs')),
  ...readdirSync('icons').map(f => 'icons/' + f),
  'LICENSE'
];

export function manifestFor(browser, source) {
  const manifest = structuredClone(source);
  if (browser === 'firefox') {
    delete manifest.minimum_chrome_version;
    manifest.background = { page: 'background.html' };
    manifest.browser_specific_settings = {
      gecko: {
        id: FIREFOX_EXTENSION_ID,
        strict_min_version: FIREFOX_MIN_VERSION,
        data_collection_permissions: {
          required: ['none']
        }
      }
    };
  }
  return manifest;
}

if (process.argv[1]?.endsWith('build-multi.mjs') || process.argv[1]?.endsWith('build.mjs')) {
  const arg = process.argv.indexOf('--browser');
  const target = arg < 0 ? 'chrome' : process.argv[arg + 1];
  if (!['chrome', 'firefox', 'edge', 'all'].includes(target)) {
    throw new Error('Unknown browser');
  }
  execFileSync(process.execPath, ['scripts/check.mjs'], { stdio: 'inherit' });
  const source = JSON.parse(readFileSync('manifest.json'));
  for (const browser of target === 'all' ? ['chrome', 'firefox', 'edge'] : [target]) {
    const dir = 'dist/' + browser;
    mkdirSync(dir, { recursive: true });
    const manifest = manifestFor(browser, source);
    writeFileSync(dir + '/manifest.json', JSON.stringify(manifest, null, 2) + '\n');
    for (const file of runtimeFiles()) {
      mkdirSync(dir + '/' + file.split('/').slice(0, -1).join('/'), { recursive: true });
      cpSync(file, dir + '/' + file);
    }
    const entries = ['manifest.json', ...runtimeFiles()].map(name => ({
      name,
      data: readFileSync(dir + '/' + name)
    }));
    const output = `dist/${PACKAGE_NAME}-${source.version}-${browser}.zip`;
    zipFiles(entries, output);
    if (browser === 'chrome') {
      cpSync(output, `dist/${PACKAGE_NAME}-${source.version}.zip`);
    }
    console.log(output);
  }
}
