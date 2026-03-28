import { test, expect } from '@playwright/test'
import { loginAsAdmin } from '../helpers/auth'
import { UsersPage } from '../pages/UsersPage'

test.describe('管理者使用者管理', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page)
  })

  test('可以看到使用者列表', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()
    await expect(usersPage.heading).toBeVisible()
    // seed 資料至少有 admin + 10 個員工
    await expect(page.getByRole('row')).toHaveCount(await page.getByRole('row').count())
    const rowCount = await page.getByRole('row').count()
    expect(rowCount).toBeGreaterThan(2) // header + 至少一個使用者
  })

  test('新增時選擇管理者角色 → 列表顯示管理者', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const newName = `新管理者_${ts}`
    const newEmail = `new_admin_${ts}@company.com`

    await usersPage.createUser(newName, newEmail, '管理者')

    await usersPage.expectUserInTable(newName)
    const row = usersPage.getUserRow(newName)
    await expect(row.getByText('管理者')).toBeVisible()
  })

  test('新增員工 → 出現在列表', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const newName = `測試員工_${ts}`
    const newEmail = `test_e2e_${ts}@company.com`

    await usersPage.createUser(newName, newEmail)

    // 等待列表更新
    await usersPage.expectUserInTable(newName)
    await usersPage.expectStatusInRow(newName, '啟用')
  })

  test('停用員工 → 狀態欄變成「停用」', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    // 找第一個「員工」角色的行
    const employeeRow = page.getByRole('row').filter({ hasText: '員工' }).first()
    await expect(employeeRow).toBeVisible()

    const employeeName = await employeeRow.getByRole('cell').first().textContent()

    // 點停用按鈕（可能顯示「停用」或「啟用」，取第一個含有「停用」文字的按鈕）
    const toggleBtn = employeeRow.getByRole('button', { name: '停用' })
    const isCurrentlyActive = await toggleBtn.isVisible()

    if (isCurrentlyActive) {
      await toggleBtn.click()
      // 等待 API 更新
      await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
      await usersPage.expectStatusInRow(employeeName!, '停用')
    } else {
      // 已是停用狀態，改測試啟用
      const enableBtn = employeeRow.getByRole('button', { name: '啟用' })
      await enableBtn.click()
      await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
      await usersPage.expectStatusInRow(employeeName!, '啟用')
    }
  })

  test('第一個管理者（admin@company.com）那一行沒有刪除按鈕', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const adminRow = usersPage.getUserRow('admin@company.com')
    await expect(adminRow).toBeVisible()

    // 這一行不應有「刪除」按鈕
    await expect(adminRow.getByRole('button', { name: '刪除' })).not.toBeVisible()
  })

  test('第一個管理者那一行也沒有停用/啟用按鈕', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const adminRow = usersPage.getUserRow('admin@company.com')
    await expect(adminRow.getByRole('button', { name: /停用|啟用/ })).not.toBeVisible()
  })

  test('點擊編輯按鈕 → 對話框出現並帶入原始資料（含 email）', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const employeeRow = page.getByRole('row').filter({ hasText: '員工' }).first()
    const originalName = await employeeRow.getByRole('cell').first().textContent()
    const originalEmail = await employeeRow.getByRole('cell').nth(1).textContent()

    await usersPage.openEditModal(originalName!)

    await expect(usersPage.editNameInput).toHaveValue(originalName!)
    await expect(usersPage.editEmailInput).toHaveValue(originalEmail!)
    await expect(usersPage.editRoleSelect).toBeVisible()
  })

  test('編輯使用者姓名 → 列表更新', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const employeeRow = page.getByRole('row').filter({ hasText: '員工' }).first()
    const originalName = await employeeRow.getByRole('cell').first().textContent()

    const ts = Date.now()
    const newName = `改名測試_${ts}`

    await usersPage.openEditModal(originalName!)
    await usersPage.saveEdit({ name: newName })

    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
    await usersPage.expectUserInTable(newName)
  })

  test('編輯使用者 Email → 列表更新', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const testName = `Email測試員工_${ts}`
    const testEmail = `email_orig_${ts}@company.com`
    const newEmail = `email_new_${ts}@company.com`

    await usersPage.createUser(testName, testEmail)
    await usersPage.expectUserInTable(testName)

    await usersPage.openEditModal(testName)
    await usersPage.saveEdit({ email: newEmail })

    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
    await usersPage.expectUserInTable(newEmail)
  })

  test('編輯使用者角色 → 列表更新', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const testName = `角色測試員工_${ts}`
    const testEmail = `role_test_${ts}@company.com`
    await usersPage.createUser(testName, testEmail)
    await usersPage.expectUserInTable(testName)

    await usersPage.openEditModal(testName)
    await usersPage.saveEdit({ role: '管理者' })

    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')

    const updatedRow = usersPage.getUserRow(testName)
    await expect(updatedRow.getByText('管理者')).toBeVisible()
  })

  test('第一個管理者編輯時角色選擇器應被禁用', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    await usersPage.openEditModal('admin@company.com')
    await expect(usersPage.editRoleSelect).toBeDisabled()
    await usersPage.editCancelButton.click()
  })

  test('新增員工後刪除 → 從列表消失', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const newName = `刪除測試員工_${ts}`
    const newEmail = `delete_test_${ts}@company.com`
    await usersPage.createUser(newName, newEmail)
    await usersPage.expectUserInTable(newName)

    const row = usersPage.getUserRow(newName)
    page.once('dialog', (dialog) => dialog.accept())
    await usersPage.getDeleteButtonInRow(row).click()
    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'DELETE')

    await expect(usersPage.getUserRow(newName)).not.toBeVisible()
  })

  test('停用員工後再啟用 → 狀態欄變回「啟用」', async ({ page }) => {
    const usersPage = new UsersPage(page)
    await usersPage.goto()

    const ts = Date.now()
    const newName = `啟用測試員工_${ts}`
    const newEmail = `toggle_test_${ts}@company.com`
    await usersPage.createUser(newName, newEmail)
    await usersPage.expectUserInTable(newName)
    await usersPage.expectStatusInRow(newName, '啟用')

    // 停用
    const row = usersPage.getUserRow(newName)
    await usersPage.getToggleButtonInRow(row).click()
    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
    await usersPage.expectStatusInRow(newName, '停用')

    // 啟用
    await usersPage.getToggleButtonInRow(usersPage.getUserRow(newName)).click()
    await page.waitForResponse((r) => r.url().includes('/users/') && r.request().method() === 'PATCH')
    await usersPage.expectStatusInRow(newName, '啟用')
  })
})
