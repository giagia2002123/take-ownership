import { test, expect } from '@playwright/test'
import { execSync } from 'child_process'
import path from 'path'

const DB = path.resolve(__dirname, '../e2e-test.db')

test.beforeAll(() => {
  // Reset e2e database to seed data before the test suite
  execSync(`DB_PATH=${DB} uv run python backend/seed.py`, {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit',
  })
})

test('place an order end to end and see it in admin', async ({ page }) => {
  /* ── 1. Home page loads products ───────────────────── */
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()

  // Find the first in-stock product card and click it
  const card = page.locator('a[href^="/product/"]').first()
  await expect(card).toBeVisible()
  await card.click()

  /* ── 2. Product page ───────────────────────────────── */
  await expect(page.locator('h1')).toBeVisible()
  const addBtn = page.getByRole('button', { name: /add to cart/i })
  await expect(addBtn).toBeEnabled()
  await addBtn.click()
  await expect(addBtn).toContainText(/added/i)

  /* ── 3. Cart — change quantity ─────────────────────── */
  await page.getByRole('link', { name: /cart/i }).first().click()
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible()

  // Increase quantity by 1
  await page.getByRole('button', { name: /increase/i }).first().click()
  // Quantity should now be 2
  await expect(page.locator('span').filter({ hasText: /^2$/ }).first()).toBeVisible()

  /* ── 4. Checkout ───────────────────────────────────── */
  await page.getByRole('button', { name: /checkout/i }).click()
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()

  await page.getByLabel(/full name/i).fill('Nguyen Van Test')
  await page.getByLabel(/phone/i).fill('0901234567')
  await page.getByLabel(/email/i).fill('test@example.com')
  await page.getByLabel(/address/i).fill('123 Test Street, Hanoi')

  await page.getByRole('button', { name: /place order/i }).click()

  /* ── 5. Confirmation ───────────────────────────────── */
  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeVisible({ timeout: 10_000 })
  const codeEl = page.locator('text=/TO-[A-Z0-9]{8}/')
  await expect(codeEl).toBeVisible()
  const orderCode = await codeEl.textContent()

  /* ── 6. Admin orders — order appears ──────────────── */
  await page.goto('/admin/orders')
  await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()
  await expect(page.locator(`text=${orderCode}`)).toBeVisible({ timeout: 5_000 })
})
