import { Page, expect } from '@playwright/test'

export class RestaurantsPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/admin/restaurants')
  }

  get heading() {
    return this.page.getByRole('heading', { name: '餐廳管理' })
  }

  get nameInput() {
    return this.page.getByPlaceholder('餐廳名稱 *')
  }

  get phoneInput() {
    return this.page.getByPlaceholder('電話')
  }

  get createButton() {
    return this.page.getByRole('button', { name: '新增' })
  }

  getRestaurantRow(name: string) {
    return this.page.getByRole('row').filter({ hasText: name })
  }

  async createRestaurant(name: string, phone?: string) {
    await this.nameInput.fill(name)
    if (phone) await this.phoneInput.fill(phone)
    await this.createButton.click()
  }

  async expectRestaurantInTable(name: string) {
    await expect(this.getRestaurantRow(name)).toBeVisible()
  }

  async clickMenuLink(restaurantName: string) {
    const row = this.getRestaurantRow(restaurantName)
    await row.getByRole('link', { name: '菜單' }).click()
  }

  getToggleButtonInRow(restaurantName: string) {
    return this.getRestaurantRow(restaurantName).getByRole('button', { name: /停用|啟用/ })
  }

  getDeleteButtonInRow(restaurantName: string) {
    return this.getRestaurantRow(restaurantName).getByRole('button', { name: '刪除' })
  }

  async deleteRestaurant(restaurantName: string, page: import('@playwright/test').Page) {
    page.once('dialog', (dialog) => dialog.accept())
    await this.getDeleteButtonInRow(restaurantName).click()
  }
}
