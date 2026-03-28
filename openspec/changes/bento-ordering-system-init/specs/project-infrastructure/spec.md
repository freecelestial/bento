## ADDED Requirements

### Requirement: 專案可透過 Docker Compose 一鍵啟動
系統 SHALL 提供 `docker-compose.yml`，包含 postgres、redis、backend、frontend、adminer 五個服務，執行 `docker compose up -d` 後所有服務健康。

#### Scenario: 首次啟動
- **WHEN** 執行 `docker compose up -d`
- **THEN** 所有 5 個服務啟動，backend 在 :3000，frontend 在 :5173，adminer 在 :8080

#### Scenario: 本地程式碼變更即時同步
- **WHEN** 開發者修改 `apps/backend/src/` 或 `apps/frontend/src/` 的程式碼
- **THEN** 容器內即時反映變更（backend nodemon 重啟、frontend Vite HMR 更新）

### Requirement: 後端提供健康檢查端點
系統 SHALL 在 GET /health 回傳 `{ status: "ok" }` 及 HTTP 200。

#### Scenario: 健康檢查
- **WHEN** 呼叫 GET /health
- **THEN** 系統回傳 `{ status: "ok" }` 及 HTTP 200（無需認證）

### Requirement: 資料庫 Schema 透過 Prisma Migration 管理
系統 SHALL 使用 Prisma 管理所有資料表，初始 migration 包含全部實體（User, Restaurant, MenuItem, DailyMenu, Order, OrderItem）。

#### Scenario: 執行 migration
- **WHEN** 執行 `npx prisma migrate dev`
- **THEN** 所有資料表建立成功，無錯誤

### Requirement: README 包含完整啟動步驟
系統 SHALL 在根目錄提供 README.md，說明前置需求、啟動指令、服務 URL、常用指令。

#### Scenario: 新進開發者依 README 啟動
- **WHEN** 開發者照 README 步驟操作
- **THEN** 可成功啟動所有服務並存取各端點
