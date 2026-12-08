import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test('skip navigation is first in keyboard order and reaches main content', async ({ page }) => {
  await page.goto('/')
  await page.keyboard.press('Tab')
  const skipLink = page.getByRole('link', { name: 'Skip to content' })
  await expect(skipLink).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#main-content')).toBeFocused()
})

test('Escape closes the mobile menu and returns focus to its toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const openButton = page.getByRole('button', { name: 'Open navigation menu' })
  await openButton.click()
  await expect(page.getByRole('button', { name: 'Close navigation menu' }))
    .toHaveAttribute('aria-expanded', 'true')

  await page.keyboard.press('Escape')
  await expect(openButton).toHaveAttribute('aria-expanded', 'false')
  await expect(openButton).toBeFocused()

  await openButton.click()
  await page.locator('#primary-navigation').getByRole('link', { name: 'Projects' }).click()
  await expect(page).toHaveURL(/\/projects$/)
  await expect(page.locator('#main-content')).toBeFocused()
})

test('request trace scenarios are a keyboard-operable radio group', async ({ page }) => {
  await page.goto('/projects/nc-news')
  const group = page.getByRole('group', { name: 'What the client sends' })
  const valid = group.getByRole('radio', { name: 'Valid comment' })
  await expect(valid).toBeChecked()
  await expect(page.locator('.trace__result')).toContainText('201 Created')

  await valid.focus()
  await page.keyboard.press('ArrowRight')
  const noToken = group.getByRole('radio', { name: 'No token' })
  await expect(noToken).toBeChecked()
  await expect(noToken).toBeFocused()
  await expect(page.locator('.trace__result')).toContainText('401 Unauthorized')
  await expect(page.locator('.trace__result')).toContainText('Authentication required')
  await expect(page.locator('[aria-live="polite"]').filter({ hasText: 'No token' }))
    .toHaveText('No token: stopped at Authentication, 401 Unauthorized.')
})

test('request trace shows where each failure stops and which test covers it', async ({ page }) => {
  await page.goto('/projects/nc-news')
  const steps = page.locator('.trace__steps > li')
  await expect(steps).toHaveCount(7)

  await page.getByRole('radio', { name: 'Too many writes' }).check()
  await expect(steps.filter({ hasText: 'Write rate limit' })).toContainText('Stopped here')
  await expect(steps.filter({ hasText: 'Authentication' })).toContainText('Not reached')
  // The limiter answers directly, so the error handlers are not involved.
  await expect(steps.filter({ hasText: 'Error handlers' })).toContainText('Not needed')
  await expect(page.locator('.trace__result')).toContainText('shares a write quota across different resource IDs')

  await page.getByRole('radio', { name: 'Blank comment' }).check()
  await expect(steps.filter({ hasText: 'Controller' })).toContainText('Stopped here')
  await expect(steps.filter({ hasText: 'Error handlers' })).toContainText('Sent the error response')
})

test('request trace code excerpts open from the keyboard and link to the source', async ({ page }) => {
  await page.goto('/projects/nc-news')
  const summary = page.getByText('Show the code for Authentication')
  await summary.focus()
  await page.keyboard.press('Enter')
  const step = page.locator('.trace__steps > li').filter({ hasText: 'Authentication' })
  await expect(step.locator('pre')).toContainText('req.user = { username: payload.sub }')
  await expect(step.getByRole('link', { name: /middleware\/auth\.js on GitHub/ }))
    .toHaveAttribute('href', 'https://github.com/AOYousufi/NC-News-BE/blob/main/middleware/auth.js')
})

test('project details and work history meet serious WCAG A/AA checks', async ({ page }) => {
  for (const route of ['/projects/nc-news', '/work-experience']) {
    await page.goto(route)
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    const failures = results.violations.filter((item) =>
      item.impact === 'serious' || item.impact === 'critical'
    )
    expect(failures, JSON.stringify({
      route,
      failures: failures.map((item) => ({
        rule: item.id,
        impact: item.impact,
        targets: item.nodes.map((node) => node.target),
      })),
    }, null, 2)).toEqual([])
  }
})

test('case study page updates title and canonical metadata', async ({ page }) => {
  await page.goto('/projects/nc-news')
  await expect(page).toHaveTitle('NC News | Ahmad Ozair Yousufi')
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://ahmadyousufi.dev/projects/nc-news')
  await page.getByRole('link', { name: 'All projects' }).click()
  await expect(page).toHaveTitle('Projects | Ahmad Ozair Yousufi')
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://ahmadyousufi.dev/projects')
})

test('navigation highlights only the current route or its children', async ({ page }) => {
  await page.goto('/projects/nc-news')
  const projectsLink = page.locator('#primary-navigation').getByRole('link', { name: 'Projects' })
  await expect(projectsLink).toHaveAttribute('aria-current', 'page')

  await page.goto('/projects-archive')
  await expect(projectsLink).not.toHaveAttribute('aria-current', 'page')
})

test('back-to-top respects the reduced motion setting', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await page.evaluate(() => {
    window.__scrollOptions = []
    window.scrollTo = (options) => { window.__scrollOptions.push(options) }
  })

  const backToTop = page.getByRole('button', { name: 'Scroll back to top' })
  await backToTop.click()
  expect(await page.evaluate(() => window.__scrollOptions.at(-1)?.behavior)).toBe('auto')

  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await backToTop.click()
  expect(await page.evaluate(() => window.__scrollOptions.at(-1)?.behavior)).toBe('smooth')
})

test('trailing slash URLs retain canonical SEO metadata and missing pages are noindexed', async ({ page }) => {
  await page.goto('/projects/nc-news/')
  await expect(page).toHaveTitle('NC News | Ahmad Ozair Yousufi')
  await expect(page.locator('link[rel="canonical"]'))
    .toHaveAttribute('href', 'https://ahmadyousufi.dev/projects/nc-news')
  await expect(page.locator('meta[name="robots"]'))
    .toHaveAttribute('content', 'index, follow')

  await page.goto('/a-page-that-does-not-exist/')
  await expect(page.getByRole('heading', { level: 1, name: /page isn't here/i })).toBeVisible()
  await expect(page.locator('meta[name="robots"]'))
    .toHaveAttribute('content', 'noindex, follow')

  await page.getByRole('link', { name: 'Back home' }).click()
  await expect(page.locator('meta[name="robots"]'))
    .toHaveAttribute('content', 'index, follow')
})
