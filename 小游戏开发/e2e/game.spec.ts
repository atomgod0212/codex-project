import { expect, test } from '@playwright/test'

test('player can enter the open road and pause', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: /把城市/ })).toBeVisible()
  await page.getByRole('button', { name: /开始驰骋/ }).click()
  await expect(page.locator('[data-intro]')).toHaveClass(/hidden/)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: '停在此刻' })).toBeVisible()
})

test('settings survive reload', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: /开始驰骋/ }).click()
  await page.keyboard.press('Escape')
  await page.locator('[data-quality]').selectOption('low')
  await page.reload()
  await page.getByRole('button', { name: /开始驰骋/ }).click()
  await page.keyboard.press('Escape')
  await expect(page.locator('[data-quality]')).toHaveValue('low')
})
