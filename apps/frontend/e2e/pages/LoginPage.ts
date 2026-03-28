import { Page, expect } from '@playwright/test'

export class LoginPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/login')
  }

  get emailInput() {
    return this.page.getByPlaceholder('Email')
  }

  get passwordInput() {
    return this.page.getByPlaceholder('密碼')
  }

  get submitButton() {
    return this.page.getByRole('button', { name: '登入' })
  }

  get errorMessage() {
    return this.page.getByText('帳號或密碼錯誤')
  }

  async login(email: string, password: string) {
    await this.emailInput.fill(email)
    await this.passwordInput.fill(password)
    await this.submitButton.click()
  }

  async expectError() {
    await expect(this.errorMessage).toBeVisible()
  }

  async expectRedirectToAdmin() {
    await expect(this.page).toHaveURL(/\/admin\/daily-menu/)
  }

  async expectRedirectToOrders() {
    await expect(this.page).toHaveURL(/\/orders\/new/)
  }
}
