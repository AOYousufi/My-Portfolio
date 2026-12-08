import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { createHash } from 'node:crypto'

const dist = 'dist'
const read = (path) => readFileSync(join(dist, path), 'utf8')

test('production build includes a compiled entry point and hashed assets', () => {
  assert.ok(existsSync(join(dist, 'index.html')), 'Run npm run build before release tests')
  const html = read('index.html')
  assert.match(html, /<html lang="en">/)
  assert.match(html, /<meta name="description"/)
  assert.match(html, /rel="canonical"/)
  assert.doesNotMatch(html, /src="\/src\/main\.jsx"/, 'Development entry point was not compiled')
  const assets = readdirSync(join(dist, 'assets'))
  assert.ok(assets.some((asset) => /^index-[\w-]+\.js$/.test(asset)), 'Missing hashed application JS bundle')
  assert.ok(assets.some((asset) => /^index-[\w-]+\.css$/.test(asset)), 'Missing hashed stylesheet')
})

test('deployment keeps SPA deep links and search discovery files', () => {
  const redirects = read('_redirects')
  assert.match(redirects, /\/\*\s+\/index\.html\s+200/)
  const sitemap = read('sitemap.xml')
  for (const route of [
    '/', '/projects', '/projects/nc-news', '/projects/virtual-exhibition',
    '/projects/my-plants', '/education', '/work-experience', '/contact',
  ]) {
    assert.ok(sitemap.includes('https://ahmadyousufi.dev' + route + '</loc>'), route)
  }
  assert.match(read('robots.txt'), /Sitemap:/i)
})

test('built page keeps the form Netlify registers for contact messages', () => {
  const html = read('index.html')
  assert.match(html, /<form name="contact" data-netlify="true" netlify-honeypot="bot-field" hidden>/)
})

test('production host headers protect content and cache fingerprinted assets', () => {
  const headers = read('_headers')
  for (const directive of [
    'X-Content-Type-Options: nosniff',
    'Referrer-Policy:',
    'X-Frame-Options: DENY',
    '/assets/*',
    'immutable',
  ]) {
    assert.ok(headers.includes(directive), 'Missing header rule: ' + directive)
  }
  assert.match(headers, /\/index\.html\s*\n\s*Cache-Control:\s*public, max-age=0, must-revalidate/)
})

test('content security policy allows exactly the inline scripts the page runs', () => {
  const headers = read('_headers')
  const csp = headers.match(/Content-Security-Policy:\s*(.+)/)?.[1]
  assert.ok(csp, 'Missing Content-Security-Policy')
  assert.match(csp, /default-src 'self'/)
  assert.match(csp, /object-src 'none'/)
  assert.match(csp, /frame-ancestors 'none'/)
  assert.doesNotMatch(csp, /script-src[^;]*'unsafe-inline'/)

  const html = read('index.html')
  const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/g)]
    .filter(([, attributes]) => !/application\/ld\+json/.test(attributes))
  assert.ok(inline.length >= 1, 'Expected the theme bootstrap script')
  for (const [, , body] of inline) {
    const hash = createHash('sha256').update(body).digest('base64')
    assert.ok(csp.includes(`'sha256-${hash}'`), `CSP is missing 'sha256-${hash}' for an inline script`)
  }
})
