import { Page, expect } from '@playwright/test'

export class UsersPage {
  constructor(private page: Page) {}

  async goto() {
    await this.page.goto('/admin/users')
  }

  get heading() {
    return this.page.getByRole('heading', { name: '使用者管理' })
  }

  get nameInput() {
    return this.page.getByPlaceholder('姓名')
  }

  get emailInput() {
    return this.page.getByPlaceholder('Email')
  }

  get createButton() {
    return this.page.getByRole('button', { name: /新增/ })
  }

  getUserRow(nameOrEmail: string) {
    return this.page.getByRole('row').filter({ hasText: nameOrEmail })
  }

  getToggleButtonInRow(row: ReturnType<Page['getByRole']>) {
    return row.getByRole('button', { name: /停用|啟用/ })
  }

  getDeleteButtonInRow(row: ReturnType<Page['getByRole']>) {
    return row.getByRole('button', { name: '刪除' })
  }

  get createRoleSelect() {
    return this.page.getByLabel('新增角色')
  }

  async createUser(name: string, email: string, role?: '管理者' | '員工') {
    await this.nameInput.fill(name)
    await this.emailInput.fill(email)
    if (role !== undefined) {
      await this.createRoleSelect.selectOption(role)
    }
    await this.createButton.click()
  }

  async expectUserInTable(nameOrEmail: string) {
    await expect(this.getUserRow(nameOrEmail)).toBeVisible()
  }

  async expectStatusInRow(nameOrEmail: string, status: '啟用' | '停用') {
    const row = this.getUserRow(nameOrEmail)
    await expect(row.getByText(status, { exact: true }).first()).toBeVisible()
  }

  getEditButtonInRow(row: ReturnType<Page['getByRole']>) {
    return row.getByRole('button', { name: '編輯' })
  }

  get editModal() {
    return this.page.getByRole('dialog', { name: '編輯使用者' })
  }

  get editNameInput() {
    return this.editModal.getByLabel('姓名')
  }

  get editEmailInput() {
    return this.editModal.getByLabel('Email')
  }

  get editRoleSelect() {
    return this.editModal.getByLabel('角色')
  }

  get editSaveButton() {
    return this.editModal.getByRole('button', { name: '儲存' })
  }

  get editCancelButton() {
    return this.editModal.getByRole('button', { name: '取消' })
  }

  async openEditModal(nameOrEmail: string) {
    const row = this.getUserRow(nameOrEmail)
    await this.getEditButtonInRow(row).click()
    await expect(this.editModal).toBeVisible()
  }

  async saveEdit(fields: { name?: string; email?: string; role?: '管理者' | '員工' }) {
    if (fields.name !== undefined) {
      await this.editNameInput.fill(fields.name)
    }
    if (fields.email !== undefined) {
      await this.editEmailInput.fill(fields.email)
    }
    if (fields.role !== undefined) {
      await this.editRoleSelect.selectOption(fields.role)
    }
    await this.editSaveButton.click()
  }
}
