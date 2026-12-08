#!/usr/bin/env node
// Renders public/og-image.png (1200×630), the preview shown when the site is
// shared on LinkedIn and elsewhere. It uses the same fonts, colours and
// portrait as the site, rendered in headless Chromium.
//
// Needs the browser test tools, which are not saved as dependencies:
//   npm install --no-save --no-package-lock --ignore-scripts @playwright/test@1.56.1
//   npx playwright install chromium
//   node scripts/gen-og-image.mjs
import { chromium } from '@playwright/test'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const root = new URL('..', import.meta.url)
// Inlined as data URLs: a page built with setContent cannot load file:// URLs.
const asset = (path, type) => `data:${type};base64,${readFileSync(new URL(path, root)).toString('base64')}`
const outPath = fileURLToPath(new URL('public/og-image.png', root))

const html = `<!doctype html>
<html><head><meta charset="utf-8"><style>
  @font-face {
    font-family: 'Archivo';
    src: url('${asset('node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2', 'font/woff2')}') format('woff2');
    font-weight: 100 900; font-stretch: 62% 125%;
  }
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; padding: 72px 80px;
    display: grid; grid-template-columns: 1fr 336px; gap: 64px; align-items: center;
    background: #edf0f4; color: #13235a; font-family: 'Archivo', sans-serif;
  }
  h1 { font-size: 88px; font-stretch: 125%; font-weight: 820; line-height: 0.98; letter-spacing: -0.02em; }
  p { margin-top: 32px; font-size: 34px; font-stretch: 112%; font-weight: 650; line-height: 1.2; max-width: 20ch; }
  .url { margin-top: 40px; padding-top: 20px; border-top: 3px solid #13235a; font-size: 24px; font-weight: 600; color: #3b4b7a; }
  .photo { background: #14245c; isolation: isolate; }
  .photo img { display: block; width: 336px; height: 420px; object-fit: cover; filter: grayscale(1) contrast(1.1); mix-blend-mode: screen; }
</style></head><body>
  <div>
    <h1>Ahmad Ozair Yousufi</h1>
    <p>I build full-stack web apps and test them like they’re going to production.</p>
    <div class="url">ahmadyousufi.dev</div>
  </div>
  <div class="photo"><img src="${asset('src/assets/portrait-704.jpg', 'image/jpeg')}" alt=""></div>
</body></html>`

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: outPath })
await browser.close()
console.log(`og-image.png written to ${outPath} (1200×630)`)
