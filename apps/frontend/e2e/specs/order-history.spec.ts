import { test, expect } from '@playwright/test'
import { loginAsEmployee } from '../helpers/auth'
import { HistoryPage } from '../pages/HistoryPage'
import { OrderPage } from '../pages/OrderPage'

test.describe('員工歷史訂單頁', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsEmployee(page)
  })

  test('可以進入歷史訂單頁並看到標題', async ({ page }) => {
    const historyPage = new HistoryPage(page)
    await historyPage.goto()
    await expect(historyPage.heading).toBeVisible()
  })

  test('seed 使用者有歷史訂單，可看到狀態標籤', async ({ page }) => {
    const historyPage = new HistoryPage(page)
    await historyPage.goto()

    await historyPage.expectHasOrdersOrEmpty()

    const noOrders = await historyPage.noOrdersMessage.isVisible()
    if (!noOrders) {
      // 至少有一筆訂單，應顯示狀態標籤
      const statusCount = await page.getByText(/已訂|已取消/).count()
      expect(statusCount).toBeGreaterThan(0)
    }
  })

  test('歷史訂單顯示日期與餐別資訊', async ({ page }) => {
    const historyPage = new HistoryPage(page)
    await historyPage.goto()

    const noOrders = await historyPage.noOrdersMessage.isVisible()
    test.skip(noOrders, '此帳號尚無歷史訂單，跳過')

    // 應顯示午餐或晚餐標籤
    const mealTypeCount = await page.getByText(/☀️ 午餐|🌙 晚餐/).count()
    expect(mealTypeCount).toBeGreaterThan(0)
  })

  test('取消訂單後，歷史頁出現「已取消」狀態', async ({ page }) => {
    const orderPage = new OrderPage(page)
    await orderPage.goto()

    const restaurantCount = await page.locator('h3').filter({ hasText: /🏪/ }).count()
    test.skip(restaurantCount === 0, '今日無午餐選單，跳過')

    // 確保有訂單
    if (!(await orderPage.existingOrderBanner.isVisible())) {
      await page.getByRole('button', { name: '＋' }).first().click()
      await orderPage.submitOrderButton.click()
      await expect(orderPage.existingOrderBanner).toBeVisible({ timeout: 5_000 })
    }

    // 取消訂單
    page.once('dialog', (dialog) => dialog.accept())
    await orderPage.cancelOrderButton.click()
    await expect(orderPage.existingOrderBanner).not.toBeVisible({ timeout: 5_000 })

    // 歷史頁應出現「已取消」
    const historyPage = new HistoryPage(page)
    await historyPage.goto()
    await expect(page.getByText('已取消').first()).toBeVisible({ timeout: 8_000 })
  })
})
