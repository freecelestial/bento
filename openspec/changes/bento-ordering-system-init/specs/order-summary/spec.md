## ADDED Requirements

### Requirement: 管理者可查詢當日訂單統計整合表
系統 SHALL 提供 GET /orders/summary?date=YYYY-MM-DD&mealType=LUNCH|DINNER，回傳整合後的統計表（按餐廳分組，每道餐點的總訂購數量）。

#### Scenario: 查詢有訂單的日期
- **WHEN** 管理者提供有訂單的日期和餐別
- **THEN** 系統回傳按餐廳分組的統計表：
  ```json
  [
    {
      "restaurant": { "id": "...", "name": "..." },
      "items": [
        { "menuItem": { "name": "...", "price": 80 }, "totalQuantity": 5 }
      ]
    }
  ]
  ```
  及 HTTP 200

#### Scenario: 查詢無訂單的日期
- **WHEN** 管理者提供無訂單的日期
- **THEN** 系統回傳空陣列及 HTTP 200

#### Scenario: 一般員工嘗試查詢統計表
- **WHEN** 角色為 USER 的使用者呼叫此端點
- **THEN** 系統回傳 HTTP 403

### Requirement: 統計表須排除已取消訂單
系統 SHALL 在計算統計數量時只計入 status=PENDING 的訂單。

#### Scenario: 含有取消訂單的統計
- **WHEN** 當日有部分訂單 status=CANCELLED
- **THEN** 統計表中只反映 PENDING 訂單的數量
