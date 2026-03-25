import { test, expect } from '@playwright/test'

test('login page renders', async ({ page }) => {
  await page.goto('/login')
  await expect(page.getByRole('heading', { name: /sign in|entrar/i })).toBeVisible()
})

test('redirects to login when not authenticated', async ({ page }) => {
  await page.goto('/products')
  await expect(page).toHaveURL(/\/login/)
})
