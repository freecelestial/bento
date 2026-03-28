import { Page, expect } from '@playwright/test'

export class DailyMenuPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/admin/daily-menu')
  }

  get heading() {
    return this.page.getByRole('heading', { name: '每日排班' })
  }

  get dateInput() {
    return this.page.locator('input[type="date"]')
  }

  async selectRestaurantForLunch(restaurantName: string) {
    // 午餐區塊在第一個 mealType card 裡
    const lunchCard = this.page.locator('div').filter({ hasText: /午餐（08:00/ }).last()
    await lunchCard.getByRole('button', { name: restaurantName }).click()
  }

  async saveLunch() {
    await this.page.getByRole('button', { name: '儲存 午餐排班' }).click()
  }

  async saveDinner() {
    await this.page.getByRole('button', { name: '儲存 晚餐排班' }).click()
  }

  async expectCurrentLunchIncludes(restaurantName: string) {
    // 「目前設定：」下方的 tag
    const lunchCard = this.page.locator('div').filter({ hasText: /午餐（08:00/ }).last()
    await expect(lunchCard.getByText(restaurantName)).toBeVisible()
  }

  async selectRestaurantForDinner(restaurantName: string) {
    const dinnerCard = this.page.locator('div').filter({ hasText: /晚餐（13:00/ }).last()
    await dinnerCard.getByRole('button', { name: restaurantName }).click()
  }

  async expectCurrentDinnerIncludes(restaurantName: string) {
    const dinnerCard = this.page.locator('div').filter({ hasText: /晚餐（13:00/ }).last()
    await expect(dinnerCard.getByText(restaurantName)).toBeVisible()
  }
}
