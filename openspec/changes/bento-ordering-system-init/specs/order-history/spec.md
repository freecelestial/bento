## ADDED Requirements

### Requirement: 員工可查詢自己的歷史訂單
系統 SHALL 提供 GET /orders/history，回傳當前使用者的所有歷史訂單，支援分頁。

#### Scenario: 查詢歷史訂單
- **WHEN** 員工呼叫 GET /orders/history（可選 ?page=1&limit=20）
- **THEN** 系統回傳屬於該員工的訂單列表（含日期、餐別、狀態、items）及分頁資訊，HTTP 200

#### Scenario: 無歷史訂單
- **WHEN** 員工從未下單
- **THEN** 系統回傳空陣列及 HTTP 200

### Requirement: 管理者可查詢所有人的歷史訂單
系統 SHALL 允許管理者在 GET /orders/history 加上 ?userId=<id> 篩選特定員工，或不加篩選查看全部。

#### Scenario: 管理者查詢全部歷史
- **WHEN** 管理者呼叫 GET /orders/history（不帶 userId）
- **THEN** 系統回傳所有使用者的訂單列表（含使用者名稱）及 HTTP 200

#### Scenario: 管理者篩選特定員工
- **WHEN** 管理者提供 ?userId=<id>
- **THEN** 系統只回傳該員工的歷史訂單

#### Scenario: 一般員工嘗試查詢他人歷史
- **WHEN** 一般員工提供 ?userId=<otherId>
- **THEN** 系統忽略 userId 參數，只回傳自己的訂單
