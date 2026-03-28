import { Page } from '@playwright/test'

const API_BASE = 'http://localhost:3000'

export async function loginAsAdmin(page: Page) {
  await loginViaApi(page, 'admin@company.com', 'admin1234')
}

export async function loginAsEmployee(page: Page, email = 'user1@company.com', password = 'user11234') {
  await loginViaApi(page, email, password)
}

/**
 * 直接呼叫後端 API 取得 token，寫入 localStorage，跳過 UI 登入。
 * auth store 從 localStorage 讀取 token / user，初始化時就會是登入狀態。
 */
async function loginViaApi(page: Page, email: string, password: string) {
  // 先 navigate 到任意頁讓 origin 與 app 相同
  await page.goto('/login')

  const loginRes = await page.request.post(`${API_BASE}/auth/login`, {
    data: { email, password },
  })

  if (!loginRes.ok()) {
    throw new Error(`Login failed for ${email}: ${loginRes.status()} ${await loginRes.text()}`)
  }

  const { token } = await loginRes.json()

  const meRes = await page.request.get(`${API_BASE}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
  })
  const user = await meRes.json()

  await page.evaluate(
    ({ token, user }) => {
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
    },
    { token, user },
  )
}
