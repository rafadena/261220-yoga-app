// Renders public/icon.svg to the PNG sizes iOS and the web manifest need.
// Run with `npm run icons` after changing the SVG.
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const svg = await readFile(fileURLToPath(new URL('../public/icon.svg', import.meta.url)), 'utf8');
const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
for (const [name, size] of [['icon-192.png', 192], ['icon-512.png', 512], ['apple-touch-icon.png', 180]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`);
  await page.screenshot({ path: fileURLToPath(new URL(`../public/${name}`, import.meta.url)) });
  await page.close();
}
await browser.close();
console.log('Icons written to public/');
