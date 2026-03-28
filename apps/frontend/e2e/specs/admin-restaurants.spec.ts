import { test, expect } from '@playwright/test'
import { loginAsAdmin } from '../helpers/auth'
import { RestaurantsPage } from '../pages/RestaurantsPage'
import { MenuPage } from '../pages/MenuPage'

test.describe('管理者餐廳管理', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('可以看到餐廳列表', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()
    await expect(restaurantsPage.heading).toBeVisible()
    // seed 資料至少有幾間餐廳
    const rowCount = await page.getByRole('row').count()
    expect(rowCount).toBeGreaterThan(1) // header row + 至少一筆資料
  })

  test('新增餐廳 → 出現在列表', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const ts = Date.now()
    const newName = `E2E測試餐廳_${ts}`

    await restaurantsPage.createRestaurant(newName, '02-1234-5678')

    await restaurantsPage.expectRestaurantInTable(newName)
  })

  test('未填餐廳名稱時，新增按鈕禁用', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    // 名稱欄位空白，按鈕應 disabled
    await expect(restaurantsPage.createButton).toBeDisabled()

    // 填入名稱後按鈕啟用
    await restaurantsPage.nameInput.fill('測試')
    await expect(restaurantsPage.createButton).not.toBeDisabled()
  })

  test('點餐廳名稱連結 → 進入菜單管理頁', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    // 點第一個餐廳名稱連結
    const firstRestaurantLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link')
      .first()

    await firstRestaurantLink.click()
    await expect(page).toHaveURL(/\/admin\/restaurants\/.+\/menu/)

    const menuPage = new MenuPage(page)
    await expect(menuPage.heading).toBeVisible()
  })

  test('在餐廳菜單頁新增餐點 → 出現在列表', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    // 進入第一間餐廳的菜單頁
    const firstMenuLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link', { name: '菜單' })

    await firstMenuLink.click()
    await expect(page).toHaveURL(/\/admin\/restaurants\/.+\/menu/)

    const menuPage = new MenuPage(page)
    await expect(menuPage.heading).toBeVisible()

    const ts = Date.now()
    const itemName = `E2E測試餐點_${ts}`

    await menuPage.createMenuItem(itemName, 120)
    await menuPage.expectMenuItemVisible(itemName)
  })

  test('新增餐點時未填名稱 → 顯示驗證錯誤', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const firstMenuLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link', { name: '菜單' })

    await firstMenuLink.click()

    const menuPage = new MenuPage(page)
    // 只填價格不填名稱
    await menuPage.priceInput.fill('100')
    await menuPage.createButton.click()
    await menuPage.expectNameError()
  })

  test('新增餐點時未填價格 → 顯示驗證錯誤', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const firstMenuLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link', { name: '菜單' })

    await firstMenuLink.click()

    const menuPage = new MenuPage(page)
    // 只填名稱不填價格
    await menuPage.nameInput.fill('測試餐點')
    await menuPage.createButton.click()
    await menuPage.expectPriceError()
  })

  test('停用餐廳 → 狀態欄變成「停用」', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const ts = Date.now()
    const restaurantName = `E2E停用測試_${ts}`
    await restaurantsPage.createRestaurant(restaurantName)
    await restaurantsPage.expectRestaurantInTable(restaurantName)

    // 點停用
    await restaurantsPage.getToggleButtonInRow(restaurantName).click()
    await page.waitForResponse((r) => r.url().includes('/restaurants/') && r.request().method() === 'PATCH')

    const row = restaurantsPage.getRestaurantRow(restaurantName)
    await expect(row.getByText('停用', { exact: true })).toBeVisible()
  })

  test('刪除餐廳 → 從列表消失', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const ts = Date.now()
    const restaurantName = `E2E刪除測試_${ts}`
    await restaurantsPage.createRestaurant(restaurantName)
    await restaurantsPage.expectRestaurantInTable(restaurantName)

    await restaurantsPage.deleteRestaurant(restaurantName, page)
    await page.waitForResponse((r) => r.url().includes('/restaurants/') && r.request().method() === 'DELETE')

    await expect(restaurantsPage.getRestaurantRow(restaurantName)).not.toBeVisible()
  })

  test('下架餐點 → 按鈕變成「上架」', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const firstMenuLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link', { name: '菜單' })
    await firstMenuLink.click()

    const menuPage = new MenuPage(page)
    const ts = Date.now()
    const itemName = `E2E下架測試_${ts}`
    await menuPage.createMenuItem(itemName, 80)
    await menuPage.expectMenuItemVisible(itemName)

    await menuPage.toggleMenuItemAvailability(itemName)
    await page.waitForResponse((r) => r.url().includes('/menu-items/') && r.request().method() === 'PATCH')

    const card = menuPage.getMenuItemCard(itemName)
    await expect(card.getByRole('button', { name: '上架' })).toBeVisible()
  })

  test('刪除餐點 → 從列表消失', async ({ page }) => {
    const restaurantsPage = new RestaurantsPage(page)
    await restaurantsPage.goto()

    const firstMenuLink = page
      .getByRole('row')
      .filter({ hasText: /啟用|停用/ })
      .first()
      .getByRole('link', { name: '菜單' })
    await firstMenuLink.click()

    const menuPage = new MenuPage(page)
    const ts = Date.now()
    const itemName = `E2E刪除餐點_${ts}`
    await menuPage.createMenuItem(itemName, 90)
    await menuPage.expectMenuItemVisible(itemName)

    await menuPage.deleteMenuItem(itemName)
    await page.waitForResponse((r) => r.url().includes('/menu-items/') && r.request().method() === 'DELETE')

    await expect(page.getByText(itemName)).not.toBeVisible()
  })
})
