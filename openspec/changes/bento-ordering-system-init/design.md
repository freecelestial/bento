## Context

全新員工訂便當系統，不存在任何現有程式碼。
技術選型已由業主確認：NestJS + Fastify、React + Vite、PostgreSQL + Prisma、Redis、Docker Compose。
開發環境在本機，所有執行環境在 Docker 容器內，透過 Volume 與本地同步。

## Goals / Non-Goals

**Goals:**
- 完整的 Monorepo scaffold（`apps/backend`、`apps/frontend`）
- 可一鍵 `docker compose up` 啟動所有服務
- Prisma schema 涵蓋全部實體（User, Restaurant, MenuItem, DailyMenu, Order, OrderItem）
- NestJS 模組化架構：Auth, Users, Restaurants, MenuItems, DailyMenu, Orders
- JWT 認證 + 角色授權（ADMIN / USER）
- 時間窗口 Guard（午餐 08:00–10:30、晚餐 13:00–16:30 UTC+8）
- 管理者介面（使用者、餐廳、菜單、每日排班、訂單統計）
- 員工介面（下單、歷史訂單）

**Non-Goals:**
- 真實 Email 發送（本次 Mock）
- 行動 App
- 多租戶（單一公司）
- 付款功能

## Decisions

### 1. Monorepo without workspace tool
**決策**：單純 `apps/` 目錄分層，不用 Nx 或 pnpm workspaces。
**理由**：專案規模小，兩個 app 獨立 package.json 即可；避免 monorepo 工具學習成本。

### 2. NestJS + Fastify adapter
**決策**：使用 `@nestjs/platform-fastify` 取代預設 Express。
**理由**：效能較佳；Fastify 的 schema-based validation 與 NestJS pipes 整合良好。

### 3. Redis 用途
**決策**：Redis 僅作為可選的 session cache 與時間窗口 rate-limiting 備用，初期不強依賴。
**理由**：時間窗口邏輯簡單，可在 NestJS Guard 直接判斷伺服器時間（UTC+8），Redis 未來用於快取每日選單。

### 4. JWT 策略
**決策**：Access Token（短效，1h）存於 Authorization header。不實作 Refresh Token（初期）。
**理由**：內部工具，安全需求不高；簡化實作複雜度。

### 5. 圖片儲存
**決策**：MenuItem.imageUrl 存 URL 字串，不上傳檔案至伺服器。
**理由**：避免 file storage 複雜度；管理者貼入外部圖片 URL 即可。

### 6. 前端狀態管理
**決策**：TanStack Query（伺服器狀態） + Zustand（UI 狀態，如登入資訊）。
**理由**：輕量；TanStack Query 自動快取 + 失效，減少手動管理。

### 7. 時區處理
**決策**：後端所有時間以 UTC 儲存；時間窗口判斷轉換為 Asia/Taipei（UTC+8）。
**理由**：資料庫統一 UTC，避免日光節約時間問題。

## Risks / Trade-offs

- **Mock Email 可能被忘記換成真實 SMTP** → 在 EmailService 加 TODO 註解 + README 說明
- **單一 JWT secret 硬編碼風險** → 從 `.env` 讀取，`.env` 加入 `.gitignore`
- **Volume 掛載在 Windows 上可能有換行符號問題** → docker-compose 加 `COMPOSE_CONVERT_WINDOWS_PATHS=1` 說明
- **初始密碼以明文出現在 log** → Mock 階段可接受；生產環境需換 SMTP

## Migration Plan

1. `git clone` → `docker compose up -d` → 服務全部健康
2. 執行 `docker compose exec backend npx prisma migrate dev` 建立 schema
3. 執行 seed 建立初始 admin 帳號
4. 前端 `http://localhost:5173` 可開啟

## Open Questions

- 每日選單是否需要 copy-forward（自動複製昨天的設定）？→ 暫不實作
- 訂單是否需要匯出 Excel？→ 暫不實作，統計頁面可截圖/列印
