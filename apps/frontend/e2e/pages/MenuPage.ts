import { Page, expect } from '@playwright/test'

export class MenuPage {
  constructor(private page: Page) {}

  get heading() {
    return this.page.getByRole('heading', { name: '菜單管理' })
  }

  get nameInput() {
    return this.page.getByPlaceholder('餐點名稱 *')
  }

  get priceInput() {
    return this.page.getByPlaceholder('價格（元）*')
  }

  get createButton() {
    return this.page.getByRole('button', { name: '新增' })
  }

  async createMenuItem(name: string, price: number) {
    await this.nameInput.fill(name)
    await this.priceInput.fill(String(price))
    await this.createButton.click()
  }

  async expectMenuItemVisible(name: string) {
    await expect(this.page.getByText(name)).toBeVisible()
  }

  async expectNameError() {
    await expect(this.page.getByText('請填寫餐點名稱')).toBeVisible()
  }

  async expectPriceError() {
    await expect(this.page.getByText('請填寫價格')).toBeVisible()
  }

  getMenuItemCard(name: string) {
    return this.page.locator('div').filter({ hasText: name }).last()
  }

  async deleteMenuItem(name: string) {
    const card = this.getMenuItemCard(name)
    this.page.once('dialog', (dialog) => dialog.accept())
    await card.getByRole('button', { name: '刪除' }).click()
  }

  async toggleMenuItemAvailability(name: string) {
    const card = this.getMenuItemCard(name)
    await card.getByRole('button', { name: /下架|上架/ }).click()
  }
}
