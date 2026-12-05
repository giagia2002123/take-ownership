import { test, expect } from '@playwright/test'
import { execSync } from 'child_process'
import path from 'path'

const DB = path.resolve(__dirname, '../e2e-test.db')

test.beforeAll(() => {
  execSync(`DB_PATH=${DB} uv run python backend/seed.py`, {
    cwd: path.resolve(__dirname, '..'),
    stdio: 'inherit',
  })
})

test('place an order end to end and see it in admin', async ({ page }) => {
  /* ── 1. Home loads products ────────────────────────── */
  await page.goto('/')
  await expect(page.locator('h1')).toBeVisible()

  // Click the first in-stock product card
  await page.locator('a[href^="/product/"]').first().click()

  /* ── 2. Product page — add to cart ────────────────── */
  await expect(page.locator('h1')).toBeVisible()
  const addBtn = page.getByRole('button', { name: /add to cart/i })
  await expect(addBtn).toBeEnabled()
  await addBtn.click()

  // Header cart badge should show 1
  await expect(page.locator('header').getByText('1')).toBeVisible({ timeout: 5_000 })

  /* ── 3. Cart — increase quantity to 2 ─────────────── */
  await page.locator('header a[href="/cart"]').click()
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible()

  // Click the + (Increase) button
  await page.getByRole('button', { name: 'Increase' }).first().click()

  // Header badge should now show 2
  await expect(page.locator('header').getByText('2')).toBeVisible({ timeout: 5_000 })

  /* ── 4. Checkout ───────────────────────────────────── */
  await page.getByRole('button', { name: /checkout/i }).click()
  await expect(page.getByRole('heading', { name: 'Checkout' })).toBeVisible()

  await page.locator('#checkout-name').fill('Nguyen Van Test')
  await page.locator('#checkout-phone').fill('0901234567')
  await page.locator('#checkout-email').fill('test@example.com')
  await page.locator('#checkout-address').fill('123 Test Street, Hanoi')

  await page.getByRole('button', { name: /place order/i }).click()

  /* ── 5. Confirmation ───────────────────────────────── */
  await expect(page.getByRole('heading', { name: 'Order placed' })).toBeVisible({ timeout: 15_000 })
  const codeLocator = page.locator('text=/TO-[A-Z0-9]{8}/')
  await expect(codeLocator).toBeVisible()
  const orderCode = (await codeLocator.textContent()) ?? ''

  /* ── 6. Admin orders — order appears ──────────────── */
  await page.goto('/admin/orders')
  await expect(page.getByRole('heading', { name: 'Orders' })).toBeVisible()
  await expect(page.locator(`text=${orderCode}`)).toBeVisible({ timeout: 5_000 })
})
