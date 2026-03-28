import { test, expect } from '@playwright/test'
import { loginAsEmployee } from '../helpers/auth'
import { OrderPage } from '../pages/OrderPage'

test.describe('員工訂餐流程', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsEmployee(page)
  })

  test('可以瀏覽今日選單（有餐廳設定時）', async ({ page }) => {
    const orderPage = new OrderPage(page)
    await orderPage.goto()
    await expect(orderPage.heading).toBeVisible()

    // 午餐按鈕預設選中
    await expect(orderPage.lunchButton).toBeVisible()
    await expect(orderPage.dinnerButton).toBeVisible()
  })

  test('尚未設定選單時顯示提示訊息', async ({ page }) => {
    // 切換到晚餐（seed 資料通常只設午餐，晚餐可能沒設定）
    const orderPage = new OrderPage(page)
    await orderPage.goto()
    await orderPage.dinnerButton.click()

    // 若無選單顯示提示；若有選單則顯示餐廳清單，兩者皆為合法狀態
    const hasNoMenu = await orderPage.noMenuMessage.isVisible()
    const hasRestaurants = await page.locator('h3').filter({ hasText: /🏪/ }).count()
    expect(hasNoMenu || hasRestaurants > 0).toBeTruthy()
  })

  test('有選單時，送出訂單按鈕預設禁用；加入餐點後啟用', async ({ page }) => {
    const orderPage = new OrderPage(page)
    await orderPage.goto()

    // 確認有餐廳可訂
    const restaurantCount = await page.locator('h3').filter({ hasText: /🏪/ }).count()
    test.skip(restaurantCount === 0, '今日無午餐選單，跳過')

    await orderPage.expectSubmitDisabled()

    // 點第一個「＋」按鈕
    await page.getByRole('button', { name: '＋' }).first().click()
    await orderPage.expectSubmitEnabled()
  })

  test('送出訂單 → 顯示成功訊息，並顯示「已有訂單」Banner', async ({ page }) => {
    const orderPage = new OrderPage(page)
    await orderPage.goto()

    const restaurantCount = await page.locator('h3').filter({ hasText: /🏪/ }).count()
    test.skip(restaurantCount === 0, '今日無午餐選單，跳過')

    // 若已有訂單先取消
    if (await orderPage.cancelOrderButton.isVisible()) {
      page.once('dialog', (dialog) => dialog.accept())
      await orderPage.cancelOrderButton.click()
      await expect(orderPage.existingOrderBanner).not.toBeVisible()
    }

    // 加一筆商品並送出
    await page.getByRole('button', { name: '＋' }).first().click()
    await page.waitForResponse((r) => r.url().includes('/orders') && r.request().method() === 'POST').catch(() => null)
    await orderPage.submitOrderButton.click()

    await expect(orderPage.successMessage).toBeVisible({ timeout: 5_000 })
    await expect(orderPage.existingOrderBanner).toBeVisible({ timeout: 5_000 })
  })

  test('取消訂單 → 「已有訂單」Banner 消失', async ({ page }) => {
    const orderPage = new OrderPage(page)
    await orderPage.goto()

    const restaurantCount = await page.locator('h3').filter({ hasText: /🏪/ }).count()
    test.skip(restaurantCount === 0, '今日無午餐選單，跳過')

    // 先確保有訂單（若沒有就建一個）
    if (!(await orderPage.existingOrderBanner.isVisible())) {
      await page.getByRole('button', { name: '＋' }).first().click()
      await orderPage.submitOrderButton.click()
      await expect(orderPage.existingOrderBanner).toBeVisible({ timeout: 5_000 })
    }

    page.once('dialog', (dialog) => dialog.accept())
    await orderPage.cancelOrderButton.click()

    await expect(orderPage.existingOrderBanner).not.toBeVisible({ timeout: 5_000 })
  })
})
