import { test, expect } from '@playwright/test'

test('customer can place an order end to end', async ({ page }) => {
  await page.goto('/')

  // Home page shows products
  await expect(page.locator('h1')).toBeVisible()

  // Find a product that is not sold out and click it
  const productLink = page.locator('a[href^="/product/"]').first()
  await productLink.click()

  // Add to cart
  const addBtn = page.getByRole('button', { name: /add to cart/i })
  await expect(addBtn).toBeVisible()
  await addBtn.click()

  // Go to cart
  await page.getByRole('link', { name: /cart/i }).first().click()
  await expect(page.locator('h1', { hasText: 'Cart' })).toBeVisible()

  // Proceed to checkout
  await page.getByRole('button', { name: /checkout/i }).click()
  await expect(page.locator('h1', { hasText: 'Checkout' })).toBeVisible()

  // Fill in customer details
  await page.getByLabel(/full name/i).fill('Nguyen Van Test')
  await page.getByLabel(/phone/i).fill('0901234567')
  await page.getByLabel(/email/i).fill('test@example.com')
  await page.getByLabel(/address/i).fill('123 Test Street, Hanoi')

  // Place order
  await page.getByRole('button', { name: /place order/i }).click()

  // Confirmation page
  await expect(page.locator('h1', { hasText: 'Order placed' })).toBeVisible({ timeout: 10000 })
  await expect(page.locator('text=TO-')).toBeVisible()
})
