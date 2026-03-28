import { test, expect } from '@playwright/test'
import { LoginPage } from '../pages/LoginPage'
import { loginAsAdmin, loginAsEmployee } from '../helpers/auth'

test.describe('認證流程', () => {
  test('管理者登入成功 → 跳轉到 /admin/daily-menu', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login('admin@company.com', 'admin1234')
    await loginPage.expectRedirectToAdmin()
  })

  test('員工登入成功 → 跳轉到 /orders/new', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login('user1@company.com', 'user11234')
    await loginPage.expectRedirectToOrders()
  })

  test('登入失敗 → 顯示錯誤訊息，停留在登入頁', async ({ page }) => {
    const loginPage = new LoginPage(page)
    await loginPage.goto()
    await loginPage.login('admin@company.com', 'wrong_password')
    await loginPage.expectError()
    await expect(page).toHaveURL(/\/login/)
  })

  test('未登入直接進入 /orders/new → 跳轉到登入頁', async ({ page }) => {
    await page.goto('/orders/new')
    await expect(page).toHaveURL(/\/login/)
  })

  test('未登入直接進入 /admin/users → 跳轉到登入頁', async ({ page }) => {
    await page.goto('/admin/users')
    await expect(page).toHaveURL(/\/login/)
  })

  test('員工登入後不能存取管理頁面 → 跳轉到員工頁', async ({ page }) => {
    await loginAsEmployee(page)
    await page.goto('/admin/users')
    // ProtectedRoute role="ADMIN" 保護，應被導向員工首頁
    await expect(page).not.toHaveURL(/\/admin\/users/)
  })
})
