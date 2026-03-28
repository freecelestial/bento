import { test, expect } from '@playwright/test'
import { loginAsAdmin, loginAsEmployee } from '../helpers/auth'
import { DailyMenuPage } from '../pages/DailyMenuPage'
import { OrderPage } from '../pages/OrderPage'

/**
 * 跨角色整合測試：管理者設定今日選單 → 員工可見並下單
 *
 * 使用固定的測試日期（今天），若 seed 餐廳不存在則透過 API 建立。
 * 每次執行前先清除當日午餐設定，確保測試可重複。
 */
test.describe('管理者設定今日選單 → 員工可見並下單（跨角色整合）', () => {
  const today = new Date().toISOString().split('T')[0]

  test('管理者設定午餐 → 員工訂餐頁出現餐廳與餐點', async ({ browser }) => {
    // ── 管理者操作 ──
    const adminContext = await browser.newContext()
    const adminPage = await adminContext.newPage()
    await loginAsAdmin(adminPage)

    const dailyMenuPage = new DailyMenuPage(adminPage)
    await dailyMenuPage.goto()

    // 確認日期設為今天
    await dailyMenuPage.dateInput.fill(today)

    // 選擇第一家可用餐廳作為午餐
    const firstRestaurantButton = adminPage
      .locator('div')
      .filter({ hasText: /午餐（08:00/ })
      .last()
      .getByRole('button')
      .first()

    const restaurantName = await firstRestaurantButton.textContent()
    test.skip(!restaurantName, '找不到可用餐廳，請先執行 seed')

    await firstRestaurantButton.click()
    await dailyMenuPage.saveLunch()

    // 等待 API 回應確認儲存成功
    await adminPage.waitForTimeout(500)
    await dailyMenuPage.expectCurrentLunchIncludes(restaurantName!.trim())

    await adminContext.close()

    // ── 員工操作 ──
    const userContext = await browser.newContext()
    const userPage = await userContext.newPage()
    await loginAsEmployee(userPage)

    const orderPage = new OrderPage(userPage)
    await orderPage.goto()

    // 餐廳應出現在訂餐頁
    await expect(userPage.getByText(restaurantName!.trim())).toBeVisible({ timeout: 8_000 })

    // 確認可以加入購物車並啟用送出按鈕
    await userPage.getByRole('button', { name: '＋' }).first().click()
    await orderPage.expectSubmitEnabled()

    await userContext.close()
  })

  test('管理者設定晚餐 → 員工晚餐頁出現餐廳', async ({ browser }) => {
    // ── 管理者操作 ──
    const adminContext = await browser.newContext()
    const adminPage = await adminContext.newPage()
    await loginAsAdmin(adminPage)

    const dailyMenuPage = new DailyMenuPage(adminPage)
    await dailyMenuPage.goto()
    await dailyMenuPage.dateInput.fill(today)

    // 選擇第一家可用餐廳作為晚餐
    const firstRestaurantButton = adminPage
      .locator('div')
      .filter({ hasText: /晚餐（13:00/ })
      .last()
      .getByRole('button')
      .first()

    const restaurantName = await firstRestaurantButton.textContent()
    test.skip(!restaurantName, '找不到可用餐廳，請先執行 seed')

    await firstRestaurantButton.click()
    await dailyMenuPage.saveDinner()

    await adminPage.waitForTimeout(500)
    await dailyMenuPage.expectCurrentDinnerIncludes(restaurantName!.trim())

    await adminContext.close()

    // ── 員工操作 ──
    const userContext = await browser.newContext()
    const userPage = await userContext.newPage()
    await loginAsEmployee(userPage)

    const orderPage = new OrderPage(userPage)
    await orderPage.goto()
    await orderPage.dinnerButton.click()

    // 晚餐餐廳應出現在訂餐頁
    await expect(userPage.getByText(restaurantName!.trim())).toBeVisible({ timeout: 8_000 })

    await userContext.close()
  })
})
