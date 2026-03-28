## ADDED Requirements

### Requirement: 管理者可新增員工帳號
系統 SHALL 允許管理者 POST /users 新增員工，系統自動產生隨機密碼並以 Mock Email（console.log）通知員工。

#### Scenario: 成功新增員工
- **WHEN** 管理者提供 email、name
- **THEN** 系統建立帳號（role=USER）、產生隨機密碼、console.log 印出 email 與密碼，回傳新使用者資料及 HTTP 201

#### Scenario: Email 重複
- **WHEN** 管理者提供已存在的 email
- **THEN** 系統回傳 HTTP 409 衝突錯誤

#### Scenario: 一般員工嘗試新增帳號
- **WHEN** 角色為 USER 的使用者呼叫此端點
- **THEN** 系統回傳 HTTP 403

### Requirement: 管理者可查詢所有使用者
系統 SHALL 提供 GET /users 端點，回傳所有使用者列表（含 id, email, name, role, isActive）。

#### Scenario: 取得使用者列表
- **WHEN** 管理者呼叫 GET /users
- **THEN** 系統回傳使用者陣列及 HTTP 200

### Requirement: 管理者可更新使用者資料
系統 SHALL 提供 PATCH /users/:id，允許管理者修改 name、role、isActive。

#### Scenario: 更新成功
- **WHEN** 管理者提供有效的使用者 id 和更新欄位
- **THEN** 系統更新並回傳更新後的使用者資料及 HTTP 200

#### Scenario: 使用者不存在
- **WHEN** 提供不存在的 id
- **THEN** 系統回傳 HTTP 404

### Requirement: 管理者可刪除使用者
系統 SHALL 提供 DELETE /users/:id，刪除指定使用者。

#### Scenario: 刪除成功
- **WHEN** 管理者提供有效的使用者 id
- **THEN** 系統刪除使用者並回傳 HTTP 204

#### Scenario: 嘗試刪除自己
- **WHEN** 管理者嘗試刪除自己的帳號
- **THEN** 系統回傳 HTTP 400 並拒絕操作
