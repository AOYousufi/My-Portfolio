import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PROJECTS, findProjectById } from '../src/data/projects.js'
import { SCENARIOS, STEPS, stepStates } from '../src/components/RequestTrace/traceData.js'

const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')

test('every featured project has a unique, reachable case-study route', () => {
  const ids = PROJECTS.map((project) => project.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(PROJECTS.length, 3)
  for (const project of PROJECTS) {
    assert.equal(project.path, `/projects/${project.id}`)
    assert.equal(findProjectById(project.id), project)
    assert.ok(project.title && project.description && project.overview)
    assert.ok(project.highlights.length >= 2)
    assert.ok(project.stack.length >= 3)
    assert.ok(project.repositories.length >= 1)
    for (const link of [...project.repositories.map((repo) => repo.url), ...(project.live ? [project.live] : [])]) {
      assert.equal(new URL(link).protocol, 'https:')
    }
  }
})

test('every case study has the sections the template renders', () => {
  for (const project of PROJECTS) {
    assert.ok(project.summary && project.problem && project.contribution && project.team, project.id)
    assert.ok(project.decisions.length >= 1, project.id)
    assert.ok(Array.isArray(project.challenges), project.id)
    assert.ok(project.quality.length >= 1, project.id)
    assert.ok(project.system.client && project.system.api && project.system.stores.length, project.id)
    assert.ok(project.system.caption, `${project.id} sketch needs a text equivalent`)
  }
})

test('request trace scenarios stop at real steps and cite tests', () => {
  const stepIds = STEPS.map((step) => step.id)
  assert.equal(new Set(SCENARIOS.map((scenario) => scenario.id)).size, SCENARIOS.length)
  for (const step of STEPS) {
    assert.match(step.url, /^https:\/\/github\.com\/AOYousufi\/NC-News-BE\/blob\/main\//)
    assert.ok(step.url.endsWith(step.file), step.id)
  }
  for (const scenario of SCENARIOS) {
    if (scenario.stopsAt !== null) assert.ok(stepIds.includes(scenario.stopsAt), scenario.id)
    assert.match(scenario.response.status, /^\d{3} /)
    assert.ok(scenario.tests.length >= 1, `${scenario.id} must cite a test`)
  }
})

test('trace step states follow the request path', () => {
  const byId = (id) => SCENARIOS.find((scenario) => scenario.id === id)

  const valid = stepStates(byId('valid'))
  assert.equal(valid.notify, 'pass')
  assert.equal(valid.errors, 'skip')

  const noToken = stepStates(byId('no-token'))
  assert.deepEqual([noToken.app, noToken.rate, noToken.auth, noToken.controller], ['pass', 'pass', 'stop', 'skip'])
  assert.equal(noToken.errors, 'handled')

  const flood = stepStates(byId('flood'))
  assert.equal(flood.rate, 'stop')
  assert.equal(flood.auth, 'skip')
  assert.equal(flood.errors, 'skip')
})

test('router has public pages, detail pages and a 404 fallback', () => {
  const app = read('../src/App.jsx')
  for (const path of ['/', '/projects', '/education', '/work-experience', '/contact']) {
    assert.ok(app.includes(`path="${path}"`), `Missing route: ${path}`)
  }
  assert.match(app, /path="\/projects\/:projectId"/)
  assert.match(app, /path="\*"/)
  assert.match(app, /className="skip-link"/)
  assert.doesNotMatch(app, /<LoadingScreen\b/)
})

test('search sitemap includes every project and primary page', () => {
  const sitemap = read('../public/sitemap.xml')
  for (const project of PROJECTS) {
    assert.ok(sitemap.includes(`https://ahmadyousufi.dev${project.path}</loc>`))
  }
  for (const path of ['/', '/projects', '/education', '/work-experience', '/contact']) {
    assert.ok(sitemap.includes(`https://ahmadyousufi.dev${path}</loc>`))
  }
  assert.ok(read('../public/_redirects').includes('/index.html'))
})

test('contact form posts to Netlify Forms and retains HTML validation', () => {
  const contact = read('../src/pages/Contact.jsx')
  assert.match(contact, /mailto:/, 'Direct email fallback is missing')
  assert.match(contact, /type="email"/)
  assert.match(contact, /required/)
  assert.doesNotMatch(contact, /noValidate/)
  assert.match(contact, /const FORM_NAME = 'contact'/)
  assert.match(contact, /'form-name': FORM_NAME/)
})

test('the Netlify detection form in index.html matches the fields the page sends', () => {
  const html = read('../index.html')
  const contact = read('../src/pages/Contact.jsx')
  const form = html.match(/<form name="contact"[^>]*>([\s\S]*?)<\/form>/)
  assert.ok(form, 'index.html needs the hidden "contact" form for Netlify detection')
  assert.match(form[0], /data-netlify="true"/)
  assert.match(form[0], /netlify-honeypot="bot-field"/)
  for (const field of ['name', 'email', 'message', 'bot-field']) {
    assert.ok(form[1].includes(`name="${field}"`), `index.html form is missing ${field}`)
    assert.ok(contact.includes(`name="${field}"`), `Contact.jsx is missing ${field}`)
  }
})
