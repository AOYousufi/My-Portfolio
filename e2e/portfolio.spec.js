import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('visitor can open a featured project case study', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: /Ahmad Ozair/ })).toBeVisible()
  await page.getByRole('link', { name: 'View Projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.getByRole('heading', { level: 1, name: 'Projects' })).toBeVisible()

  await page.getByRole('link', { name: 'Read the NC News case study' }).click()
  await expect(page).toHaveURL(/\/projects\/nc-news$/)
  await expect(page.getByRole('heading', { level: 1, name: 'NC News' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Backend source/ })).toHaveAttribute(
    'href', 'https://github.com/AOYousufi/NC-News-BE'
  )
})

test('every case study works directly and invalid paths show 404', async ({ page }) => {
  await page.goto('/projects/my-plants')
  await expect(page.getByRole('heading', { level: 1, name: 'My Plants' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Mobile source/ })).toHaveAttribute(
    'href', 'https://github.com/AOYousufi/my-plants-FE'
  )

  await page.goto('/not-a-real-route')
  await expect(page.getByRole('heading', { level: 1, name: /page isn't here/i })).toBeVisible()
  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page).toHaveURL('/')
})

test('contact form retains required validation and says where messages go', async ({ page }) => {
  await page.goto('/contact')
  const name = page.getByLabel('Name', { exact: true })
  const email = page.getByLabel('Email', { exact: true })
  const message = page.getByLabel('Message', { exact: true })
  await expect(name).toHaveAttribute('required', '')
  await expect(email).toHaveAttribute('type', 'email')
  await expect(message).toHaveAttribute('required', '')
  await expect(page.getByText(/comes straight to my inbox/)).toBeVisible()
  await name.fill('Portfolio Visitor')
  await email.fill('invalid-address')
  await message.fill('I would like to discuss a placement opportunity.')
  expect(await email.evaluate((input) => input.checkValidity())).toBe(false)
})

test('contact form rejects whitespace-only names and messages', async ({ page }) => {
  await page.goto('/contact')
  const name = page.getByLabel('Name', { exact: true })
  const email = page.getByLabel('Email', { exact: true })
  const message = page.getByLabel('Message', { exact: true })
  const submit = page.getByRole('button', { name: 'Send message' })

  await name.fill('   ')
  await email.fill('visitor@example.com')
  await message.fill('I have a placement opportunity.')
  await submit.click()
  expect(await name.evaluate((input) => input.validity.customError)).toBe(true)
  await expect(page).toHaveURL(/\/contact$/)

  await name.fill('Portfolio Visitor')
  expect(await name.evaluate((input) => input.validity.customError)).toBe(false)
  await message.fill('           ')
  await submit.click()
  expect(await message.evaluate((input) => input.validity.customError)).toBe(true)
  await expect(page).toHaveURL(/\/contact$/)

  await message.fill('A real message about a placement.')
  expect(await message.evaluate((input) => input.validity.customError)).toBe(false)
})

async function mockFormEndpoint(page, status) {
  const posts = []
  await page.route((url) => url.pathname === '/', async (route) => {
    if (route.request().method() !== 'POST') return route.continue()
    posts.push(new URLSearchParams(route.request().postData()))
    return route.fulfill({ status, body: '' })
  })
  return posts
}

async function fillContactForm(page) {
  await page.getByLabel('Name', { exact: true }).fill('Portfolio Visitor')
  await page.getByLabel('Email', { exact: true }).fill('visitor@example.com')
  await page.getByLabel('Message', { exact: true }).fill('I would like to discuss a placement opportunity.')
  await page.getByRole('button', { name: 'Send message' }).click()
}

test('contact form sends the message and confirms it', async ({ page }) => {
  const posts = await mockFormEndpoint(page, 200)
  await page.goto('/contact')
  await fillContactForm(page)

  await expect(page.getByRole('heading', { name: 'Message sent' })).toBeVisible()
  await expect(page.locator('.contact-sent')).toBeFocused()
  await expect(page.getByText('I’ll reply to visitor@example.com.')).toBeVisible()
  expect(posts).toHaveLength(1)
  expect(Object.fromEntries(posts[0])).toEqual({
    'form-name': 'contact',
    'bot-field': '',
    name: 'Portfolio Visitor',
    email: 'visitor@example.com',
    message: 'I would like to discuss a placement opportunity.',
  })

  await page.getByRole('button', { name: 'Write another message' }).click()
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('')
})

test('a failed send keeps the message and offers direct email', async ({ page }) => {
  await mockFormEndpoint(page, 500)
  await page.goto('/contact')
  await fillContactForm(page)

  const alert = page.getByRole('alert')
  await expect(alert).toContainText('Your message wasn’t sent')
  await expect(alert.getByRole('link', { name: 'ozairyousufi1400@gmail.com' })).toHaveAttribute('href', 'mailto:ozairyousufi1400@gmail.com')
  await expect(page.getByLabel('Message', { exact: true })).toHaveValue('I would like to discuss a placement opportunity.')
})

test('mobile menu closes on Escape, on outside clicks and on the current page link', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/projects')
  const toggle = page.getByRole('button', { name: 'Open navigation menu' })
  const panel = page.locator('#primary-navigation')

  await toggle.focus()
  await page.keyboard.press('Enter')
  await expect(panel).toBeVisible()
  await expect(panel.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page')
  await page.keyboard.press('Tab')
  await expect(panel.getByRole('link', { name: 'Projects' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(panel).toBeHidden()
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toBeFocused()

  await toggle.click()
  await page.mouse.click(20, 600)
  await expect(panel).toBeHidden()

  await toggle.click()
  await panel.getByRole('link', { name: 'Projects' }).click()
  await expect(panel).toBeHidden()
  await expect(page).toHaveURL(/\/projects$/)
})

test('mobile menu works without horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await page.getByRole('button', { name: 'Open navigation menu' }).click()
  await expect(page.getByRole('button', { name: 'Close navigation menu' })).toHaveAttribute('aria-expanded', 'true')
  await page.locator('#primary-navigation').getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.getByRole('button', { name: 'Open navigation menu' })).toHaveAttribute('aria-expanded', 'false')
  const width = await page.evaluate(() => ({
    page: document.documentElement.scrollWidth,
    viewport: window.innerWidth,
  }))
  const overflowElements = await page.evaluate(() => {
    const viewport = window.innerWidth
    return [...document.querySelectorAll('body *')]
      .map((element) => ({ element, rect: element.getBoundingClientRect() }))
      .filter(({ rect }) => rect.width && rect.right > viewport + 2)
      .slice(0, 12)
      .map(({ element, rect }) => ({
        element: element.tagName.toLowerCase(),
        className: typeof element.className === 'string' ? element.className.slice(0, 100) : '',
        right: Math.round(rect.right),
        left: Math.round(rect.left),
      }))
  })
  const ancestors = await page.evaluate(() =>
    ['html', 'body', '.app-wrapper', '.main-content', '.projects-section', '.projects-grid', '.project-card']
      .map((selector) => {
        const element = document.querySelector(selector)
        const rect = element?.getBoundingClientRect()
        const style = element ? getComputedStyle(element) : null
        return { selector, x: rect?.x, width: rect?.width, right: rect?.right,
          transform: style?.transform, padding: style?.padding, grid: style?.gridTemplateColumns }
      })
  )
  expect(width.page, JSON.stringify({ overflowElements, ancestors }, null, 2)).toBeLessThanOrEqual(width.viewport + 2)
})

test('without a saved choice the theme follows the system setting', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()

  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await expect(page.getByRole('button', { name: 'Switch to dark mode' })).toBeVisible()

  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await page.emulateMedia({ colorScheme: 'light' })
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

test('invalid stored theme falls back to the system setting and is removed', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.addInitScript(() => localStorage.setItem('ay-theme', 'unexpected-theme'))
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeVisible()
  expect(await page.evaluate(() => localStorage.getItem('ay-theme'))).toBeNull()
})

test('theme toggle works even when local storage access is blocked', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      get() { throw new DOMException('Storage denied', 'SecurityError') },
    })
  })
  await page.goto('/')

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('button', { name: 'Switch to light mode' })).toBeFocused()
})

test('a chosen theme persists between routes and refreshes', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#32231e')
  await page.goto('/education')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
})

for (const route of ['/', '/projects', '/projects/virtual-exhibition', '/projects/my-plants', '/education', '/contact', '/not-a-real-route']) {
  test(`serious accessibility issues: ${route}`, async ({ page }) => {
    await page.goto(route)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const serious = results.violations.filter((item) =>
      item.impact === 'serious' || item.impact === 'critical'
    )
    expect(serious, JSON.stringify(serious.map((item) => ({
      id: item.id,
      impact: item.impact,
      targets: item.nodes.map((node) => node.target),
    })), null, 2)).toEqual([])
  })
}

test('dark theme stays accessible across key pages', async ({ page }) => {
  await page.goto('/projects')
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  for (const route of ['/', '/projects', '/projects/nc-news', '/work-experience', '/education', '/contact']) {
    await page.goto(route)
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
      .analyze()
    const serious = result.violations.filter((item) => ['serious', 'critical'].includes(item.impact))
    expect(serious, JSON.stringify({
      route,
      failures: serious.map((item) => ({
        rule: item.id, targets: item.nodes.map((node) => node.target)
      })),
    }, null, 2)).toEqual([])
  }
})

test('mobile contact layout is accessible', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/contact')
  const result = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  const serious = result.violations.filter((item) => ['serious', 'critical'].includes(item.impact))
  expect(serious, JSON.stringify(serious.map((item) => ({
    rule: item.id, targets: item.nodes.map((node) => node.target),
  })), null, 2)).toEqual([])
})

test('surfaces stay distinguishable in both themes', async ({ page }) => {
  await page.goto('/projects/nc-news')
  for (const theme of ['light', 'dark']) {
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark mode' }).click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
    const colors = await page.evaluate(() => {
      const get = (selector) => getComputedStyle(document.querySelector(selector))
      return {
        page: get('body').backgroundColor,
        text: get('body').color,
        panel: get('.trace__result').backgroundColor,
        footer: get('.site-footer').backgroundColor,
      }
    })
    expect(colors.page).not.toBe('rgb(255, 255, 255)')
    expect(colors.panel).not.toBe(colors.page)
    expect(colors.footer).not.toBe(colors.page)
    expect(colors.text).not.toBe(colors.page)
  }
})

test('pages reflow at 320px without horizontal scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 })
  for (const route of ['/', '/projects', '/projects/nc-news', '/work-experience', '/education', '/contact']) {
    await page.goto(route)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, route).toBeLessThanOrEqual(0)
  }
})
