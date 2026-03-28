## ADDED Requirements

### Requirement: 員工可在時間窗口內下訂單
系統 SHALL 提供 POST /orders，允許員工在時間窗口內（午餐 08:00–10:30、晚餐 13:00–16:30 Asia/Taipei）下單，可選多家餐廳的多道餐點各別指定數量。

#### Scenario: 午餐時段下單成功
- **WHEN** 員工在 08:00–10:30 提交午餐訂單，包含 mealType=LUNCH 及 items（menuItemId + quantity）
- **THEN** 系統建立訂單（status=PENDING）並回傳訂單資料及 HTTP 201

#### Scenario: 在時間窗口外下單（一般員工）
- **WHEN** 一般員工在 10:31 之後嘗試下午餐訂單
- **THEN** 系統回傳 HTTP 403 及「目前不在訂餐時段」訊息

#### Scenario: 管理者可在任何時間下單
- **WHEN** 管理者在非訂餐時段提交訂單
- **THEN** 系統正常建立訂單

#### Scenario: 訂購已停用的餐點
- **WHEN** 員工嘗試訂購 isAvailable=false 的餐點
- **THEN** 系統回傳 HTTP 400

#### Scenario: 訂購非今日選單的餐廳
- **WHEN** 員工嘗試訂購未被指定為今日選單的餐廳餐點
- **THEN** 系統回傳 HTTP 400

### Requirement: 員工可在截止時間前修改訂單
系統 SHALL 提供 PATCH /orders/:id，允許員工在時間窗口關閉前修改訂單項目。

#### Scenario: 修改成功
- **WHEN** 員工在時間窗口內提交修改（新的 items 陣列）
- **THEN** 系統以新的 items 取代舊的，回傳更新後訂單及 HTTP 200

#### Scenario: 修改他人訂單
- **WHEN** 員工嘗試修改不屬於自己的訂單
- **THEN** 系統回傳 HTTP 403

### Requirement: 員工可在截止時間前取消訂單
系統 SHALL 提供 DELETE /orders/:id，將訂單 status 改為 CANCELLED。

#### Scenario: 取消成功
- **WHEN** 員工在時間窗口內取消自己的訂單
- **THEN** 系統將訂單 status 設為 CANCELLED 並回傳 HTTP 200

#### Scenario: 時間窗口關閉後取消
- **WHEN** 一般員工在截止後嘗試取消
- **THEN** 系統回傳 HTTP 403

### Requirement: 員工可查詢當日自己的訂單
系統 SHALL 提供 GET /orders/today/:mealType，回傳當前使用者今日指定餐別的訂單。

#### Scenario: 查詢有訂單
- **WHEN** 員工查詢今日午餐訂單
- **THEN** 系統回傳訂單（含 items、各餐點名稱、價格、數量）及 HTTP 200

#### Scenario: 查詢無訂單
- **WHEN** 員工今日尚未下單
- **THEN** 系統回傳 null 及 HTTP 200
