## ADDED Requirements

### Requirement: 員工可用 email 和密碼登入
系統 SHALL 提供 POST /auth/login 端點，接受 email 與 password，驗證成功後回傳 JWT Access Token（有效期 1 小時）。

#### Scenario: 登入成功
- **WHEN** 使用者提供正確的 email 和密碼
- **THEN** 系統回傳 `{ token: "<jwt>" }` 及 HTTP 200

#### Scenario: 密碼錯誤
- **WHEN** 使用者提供正確 email 但錯誤密碼
- **THEN** 系統回傳 HTTP 401 及錯誤訊息

#### Scenario: 帳號不存在
- **WHEN** 使用者提供不存在的 email
- **THEN** 系統回傳 HTTP 401（不透露帳號是否存在）

#### Scenario: 帳號已停用
- **WHEN** 使用者的 isActive 為 false
- **THEN** 系統回傳 HTTP 401 及「帳號已停用」訊息

### Requirement: 已登入使用者可取得自身資訊
系統 SHALL 提供 GET /auth/me 端點，回傳當前登入使用者的基本資料（不含密碼）。

#### Scenario: 取得個人資料
- **WHEN** 使用者攜帶有效 JWT 呼叫 GET /auth/me
- **THEN** 系統回傳 `{ id, email, name, role }` 及 HTTP 200

#### Scenario: 未登入存取
- **WHEN** 請求未帶 Authorization header
- **THEN** 系統回傳 HTTP 401
