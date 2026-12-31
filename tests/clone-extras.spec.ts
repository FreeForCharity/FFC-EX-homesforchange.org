import { test, expect } from '@playwright/test'

// What the WordPress server used to do and the copy now does by itself.

test('search lists matching pages', async ({ page }) => {
  await page.goto('/search/?s=home')
  await expect(page.locator('#ffc-results article').first()).toBeVisible()
  await expect(page.locator('#ffc-results article a').first()).toHaveAttribute('href', /^\.\.\//)
})

test('search says so when nothing matches', async ({ page }) => {
  await page.goto('/search/?s=zzqqxx')
  await expect(page.locator('#ffc-results')).toContainText('No Results Found')
})

test('the contact form checks its fields and shows the next step', async ({ page }) => {
  await page.goto('/contact/')
  const form = page.locator('form[data-ffc-to]')
  await expect(form).toBeVisible()
  await form.locator('button').first().click()
  await expect(form).toContainText('This field is required')
  for (const field of await form.locator('input:visible, textarea:visible').all()) {
    await field.fill(
      (await field.getAttribute('type')) === 'email' ? 'a@example.org' : '5551234567'
    )
  }
  await form.locator('button').first().click()
  await expect(page.locator('.ffc-mail-note')).toContainText('One step left')
})

test('an unknown address shows the site menu', async ({ page }) => {
  await page.goto('/404.html')
  await expect(page.locator('header a').first()).toBeVisible()
  await expect(page.locator('#ffc-standard-footer')).toHaveCount(1)
})
