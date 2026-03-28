import { Page, expect } from '@playwright/test'

export class HistoryPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/orders/history')
  }

  get heading() {
    return this.page.getByRole('heading', { name: '歷史訂單' })
  }

  get noOrdersMessage() {
    return this.page.getByText('尚無歷史訂單')
  }

  async expectHasOrdersOrEmpty() {
    const hasOrders = (await this.page.getByText(/已訂|已取消/).count()) > 0
    const isEmpty = await this.noOrdersMessage.isVisible()
    expect(hasOrders || isEmpty).toBeTruthy()
  }
}
