import { Page, expect } from '@playwright/test'

export class OrderPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/orders/new')
  }

  get heading() {
    return this.page.getByRole('heading', { name: '今日訂餐' })
  }

  get lunchButton() {
    return this.page.getByRole('button', { name: /午餐/ })
  }

  get dinnerButton() {
    return this.page.getByRole('button', { name: /晚餐/ })
  }

  get submitOrderButton() {
    return this.page.getByRole('button', { name: '送出訂單' })
  }

  get cancelOrderButton() {
    return this.page.getByRole('button', { name: '取消訂單' })
  }

  get successMessage() {
    return this.page.getByText('訂單已送出！')
  }

  get existingOrderBanner() {
    return this.page.getByText('已有訂單')
  }

  get noMenuMessage() {
    return this.page.getByText('今日尚未設定可訂餐廳')
  }

  async increaseItem(itemName: string) {
    const itemCard = this.page.locator('div').filter({ hasText: itemName }).last()
    await itemCard.getByRole('button', { name: '＋' }).click()
  }

  async expectSubmitEnabled() {
    await expect(this.submitOrderButton).not.toBeDisabled()
  }

  async expectSubmitDisabled() {
    await expect(this.submitOrderButton).toBeDisabled()
  }
}
