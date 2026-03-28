## ADDED Requirements

### Requirement: 管理者可新增餐廳
系統 SHALL 提供 POST /restaurants，允許管理者新增餐廳（name、phone、address）。

#### Scenario: 新增成功
- **WHEN** 管理者提供 name、phone、address
- **THEN** 系統建立餐廳（isActive=true）並回傳餐廳資料及 HTTP 201

#### Scenario: 缺少必填欄位
- **WHEN** 管理者未提供 name
- **THEN** 系統回傳 HTTP 400

### Requirement: 管理者可查詢所有餐廳
系統 SHALL 提供 GET /restaurants，回傳所有餐廳列表。

#### Scenario: 取得餐廳列表
- **WHEN** 管理者呼叫 GET /restaurants
- **THEN** 系統回傳餐廳陣列（含 id, name, phone, address, isActive）及 HTTP 200

### Requirement: 管理者可更新餐廳資料
系統 SHALL 提供 PATCH /restaurants/:id，允許管理者修改餐廳資訊或停用餐廳（isActive）。

#### Scenario: 更新成功
- **WHEN** 管理者提供有效的餐廳 id 和更新欄位
- **THEN** 系統更新並回傳更新後的餐廳資料及 HTTP 200

### Requirement: 管理者可刪除餐廳
系統 SHALL 提供 DELETE /restaurants/:id，刪除指定餐廳。

#### Scenario: 刪除成功
- **WHEN** 管理者提供有效的餐廳 id
- **THEN** 系統刪除餐廳及其所有菜單，回傳 HTTP 204
