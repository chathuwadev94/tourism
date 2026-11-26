import { expect, test } from '@playwright/test'

/**
 * Smoke tests against seeded data (`pnpm seed`).
 * Run: `pnpm test:e2e` (starts `pnpm dev`) or E2E_BASE_URL=http://localhost:3100 pnpm test:e2e
 */
const TOUR = '/tours/classic-sri-lanka-10-days'

type DL = Record<string, unknown>[]
const dataLayerEvents = (page: import('@playwright/test').Page) =>
  page.evaluate(() => ((window as unknown as { dataLayer?: DL }).dataLayer ?? []).map((e) => e.event).filter(Boolean))

test('home page renders hero, featured tours and SEO tags', async ({ page }) => {
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()
  await expect(page.locator('article').first()).toBeVisible()
  await expect(page.locator('link[rel="alternate"][hreflang="fr"]')).toHaveCount(1)
  await expect(page.locator('script[type="application/ld+json"]').first()).toBeAttached()
})

test('tour page: itinerary, reviews, analytics and JSON-LD', async ({ page }) => {
  await page.goto(TOUR)
  await expect(page.locator('h1')).toContainText('Classic Sri Lanka')
  await expect(page.locator('#itinerary ~ ol > li')).toHaveCount(10)
  await expect(page.locator('#reviews li')).toHaveCount(3)
  const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
  expect(ld.join()).toContain('"AggregateRating"')
  await expect.poll(() => dataLayerEvents(page)).toContain('view_item')
})

test('tour enquiry form submits and tracks generate_lead', async ({ page }) => {
  await page.goto(`${TOUR}?utm_source=e2e&utm_campaign=smoke`)
  const form = page.locator('#book form')
  await form.getByLabel('Full name').fill('E2E Tester')
  await form.getByLabel('Email').fill('e2e@example.com')
  await page.waitForTimeout(2600) // anti-bot minimum fill time
  await form.getByRole('button', { name: 'Send request' }).click()
  await expect(page.getByText('Thank you!')).toBeVisible()
  await expect.poll(() => dataLayerEvents(page)).toContain('generate_lead')
})

test('review form creates a pending review', async ({ page }) => {
  await page.goto(TOUR)
  await page.getByRole('button', { name: 'Write a review' }).click()
  await page.getByLabel('Title').fill('Wonderful trip')
  await page.getByLabel('Your review').fill('Everything was perfectly organised from start to finish.')
  await page.locator('#reviews').getByLabel('Full name').fill('E2E Reviewer')
  await page.locator('#reviews').getByLabel('Email').fill('reviewer@example.com')
  await page.waitForTimeout(2600)
  await page.getByRole('button', { name: 'Submit review' }).click()
  await expect(page.getByText('Thank you for your review!')).toBeVisible()
})

test('tour filters narrow results', async ({ page }) => {
  await page.goto('/tours')
  await expect(page.locator('main article')).toHaveCount(3)
  await page.getByLabel('Trip type').selectOption('wildlife-safari')
  await expect(page).toHaveURL(/type=wildlife-safari/)
  await expect(page.locator('main article')).toHaveCount(2)
})

test('languages: French and Hindi pages are translated', async ({ page }) => {
  await page.goto('/fr/tours')
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr')
  await expect(page.locator('h1')).toHaveText('Circuits au Sri Lanka')
  await page.goto('/hi')
  await expect(page.locator('html')).toHaveAttribute('lang', 'hi')
})

test('consent banner updates consent and hides', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Reject' }).click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect.poll(() => dataLayerEvents(page)).toContain('consent_update')
})
