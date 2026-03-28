## ADDED Requirements

### Requirement: 管理者可指定每日可訂餐的餐廳
系統 SHALL 提供 POST /daily-menus，允許管理者為特定日期和餐別（LUNCH/DINNER）指定 1–3 家餐廳。

#### Scenario: 設定成功
- **WHEN** 管理者提供 date、mealType、restaurantIds（1–3 個）
- **THEN** 系統覆寫該日該餐的餐廳設定，回傳設定結果及 HTTP 201

#### Scenario: 指定超過 3 家餐廳
- **WHEN** 管理者提供 4 個以上的 restaurantId
- **THEN** 系統回傳 HTTP 400

#### Scenario: 指定不存在的餐廳
- **WHEN** 提供不存在或 isActive=false 的 restaurantId
- **THEN** 系統回傳 HTTP 400

### Requirement: 管理者可查詢每日排班
系統 SHALL 提供 GET /daily-menus?date=YYYY-MM-DD，回傳指定日期的午/晚餐餐廳設定（含菜單項目）。

#### Scenario: 查詢有設定的日期
- **WHEN** 提供有設定的日期
- **THEN** 系統回傳 LUNCH 和 DINNER 的餐廳及其菜單

#### Scenario: 查詢無設定的日期
- **WHEN** 提供尚未設定的日期
- **THEN** 系統回傳空陣列及 HTTP 200

### Requirement: 員工可查詢今日可訂餐的餐廳和菜單
系統 SHALL 提供 GET /daily-menus/today/:mealType（LUNCH 或 DINNER），回傳今日可訂餐廳及其 isAvailable=true 的菜單項目。

#### Scenario: 查詢今日午餐選單
- **WHEN** 員工呼叫 GET /daily-menus/today/LUNCH
- **THEN** 系統回傳今日午餐可選餐廳及其可用餐點

#### Scenario: 今日無設定選單
- **WHEN** 今日尚未設定每日選單
- **THEN** 系統回傳空陣列及 HTTP 200
