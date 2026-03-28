## ADDED Requirements

### Requirement: 管理者可為餐廳新增菜單項目
系統 SHALL 提供 POST /restaurants/:restaurantId/menu-items，允許管理者新增餐點。

#### Scenario: 新增成功
- **WHEN** 管理者提供 name、price，以及可選的 description、imageUrl
- **THEN** 系統建立菜單項目（isAvailable=true）並回傳資料及 HTTP 201

#### Scenario: 餐廳不存在
- **WHEN** 提供不存在的 restaurantId
- **THEN** 系統回傳 HTTP 404

### Requirement: 管理者可查詢餐廳的所有菜單項目
系統 SHALL 提供 GET /restaurants/:restaurantId/menu-items，回傳該餐廳的所有餐點。

#### Scenario: 取得菜單列表
- **WHEN** 呼叫 GET /restaurants/:restaurantId/menu-items
- **THEN** 系統回傳餐點陣列（含 id, name, description, price, imageUrl, isAvailable）及 HTTP 200

### Requirement: 管理者可更新菜單項目
系統 SHALL 提供 PATCH /restaurants/:restaurantId/menu-items/:id，允許修改名稱、描述、價格、圖片、可用狀態。

#### Scenario: 更新成功
- **WHEN** 管理者提供有效的 id 和更新欄位
- **THEN** 系統更新並回傳更新後的菜單項目及 HTTP 200

### Requirement: 管理者可刪除菜單項目
系統 SHALL 提供 DELETE /restaurants/:restaurantId/menu-items/:id。

#### Scenario: 刪除成功
- **WHEN** 管理者提供有效的 id
- **THEN** 系統刪除該餐點並回傳 HTTP 204
