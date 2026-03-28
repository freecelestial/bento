# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## 系統概述

**便當訂購系統（Bento Ordering System）** — 公司員工訂餐管理平台。員工可點午/晚餐，管理者可管理使用者、餐廳、菜單與每日排班。

## 環境架構

**所有服務跑在 Docker Compose 內，禁止直接在本機執行 `npm run dev` 或 `npm run start:dev`。**

| 服務 | URL | 說明 |
|------|-----|------|
| Frontend | http://localhost:5173 | React + Vite |
| Backend | http://localhost:3000 | NestJS + Fastify |
| Adminer | http://localhost:8200 | DB 管理介面 |
| PostgreSQL | localhost:5432 | 資料庫 |
| Redis | localhost:6379 | 快取 |

## 常用指令

```bash
# 啟動所有服務
docker compose up -d

# 查看服務狀態 / 日誌
docker compose ps
docker compose logs backend --tail=50

# 重啟後端（修改 service/DTO 後若熱重載未生效，需手動重啟）
docker compose restart backend

# 執行 seed 資料
docker compose exec backend npm run seed

# Prisma 遷移
docker compose exec backend npx prisma migrate dev
docker compose exec backend npx prisma generate
```

### 後端測試（在容器內執行）

```bash
# 執行所有單元測試
docker compose exec backend npx jest --no-coverage

# 執行單一 spec 檔
docker compose exec backend npx jest users/users.service.spec.ts --no-coverage

# 執行並顯示覆蓋率（閾值：statements/functions/lines 80%，branches 70%）
docker compose exec backend npx jest --coverage
```

### 前端 E2E 測試（在本機執行）

```bash
cd apps/frontend

# 執行所有 E2E 測試
npx playwright test

# 執行單一 spec 檔
npx playwright test e2e/specs/admin-users.spec.ts

# 互動式偵錯
npx playwright test --debug

# 查看 HTML 測試報告
npx playwright show-report
```

## 程式架構

### Monorepo 結構

```
apps/
├── backend/          # NestJS + Fastify
│   ├── src/
│   │   ├── auth/         # JWT 認證、Guards、Roles decorator
│   │   ├── users/        # 使用者管理 CRUD
│   │   ├── restaurants/  # 餐廳管理
│   │   ├── menu-items/   # 菜單品項
│   │   ├── daily-menu/   # 每日排班
│   │   ├── orders/       # 訂單（含 summary、history）
│   │   └── prisma/       # PrismaService (singleton)
│   └── prisma/
│       ├── schema.prisma
│       └── seed.ts       # 建立 admin + 9 員工 + 3 餐廳 + 菜單 + 今日訂單
└── frontend/         # React 19 + Vite + TypeScript
    ├── src/
    │   ├── pages/        # 頁面元件（admin/ 子目錄為管理員功能）
    │   ├── components/   # Layout, ProtectedRoute
    │   ├── lib/api.ts    # Axios instance，自動附加 JWT，401 跳轉登入
    │   └── store/auth.ts # Zustand — 儲存 token/user
    └── e2e/
        ├── specs/        # Playwright 測試規格
        ├── pages/        # Page Object Model
        └── helpers/auth.ts  # loginAsAdmin / loginAsEmployee（直接呼叫 API）
```

### 後端關鍵模式

- **HTTP 框架**：Fastify（非 Express），`@nestjs/platform-fastify`
- **全域 ValidationPipe**：`whitelist: true, transform: true`
- **認證**：除 `POST /auth/login` 外所有路由都需 JWT Bearer token
- **權限**：管理功能使用 `@Roles(Role.ADMIN)` + `RolesGuard`
- **角色值**：Prisma enum — `ADMIN`、`USER`
- **金額**：整數儲存（元），無小數
- **Backend 單元測試**：一律 mock Prisma（`mockPrisma` 物件），不打真實 DB

### 前端測試策略

**前端不需要 TDD，也不需要 unit/component 測試。** 僅維護 Playwright E2E 測試即可。
- 不需要安裝 Vitest 或其他 unit test framework
- 不需要問「是否遵循 TDD 流程」
- 新增前端功能後，視需要補充或更新 E2E spec

### 前端關鍵模式

- **伺服器狀態**：React Query（`@tanstack/react-query`），mutation 成功後呼叫 `invalidateQueries`
- **認證狀態**：Zustand store（`src/store/auth.ts`）
- **路由保護**：`<ProtectedRoute>`，依 role 區分 admin/employee

### 前端路由結構

| 路徑 | 元件 | 權限 |
|------|------|------|
| `/login` | LoginPage | 公開 |
| `/orders/new` | OrderPage | 登入 |
| `/orders/history` | HistoryPage | 登入 |
| `/admin/daily-menu` | DailyMenuPage | ADMIN |
| `/admin/orders` | OrderSummaryPage | ADMIN |
| `/admin/users` | UsersPage | ADMIN |
| `/admin/restaurants` | RestaurantsPage | ADMIN |
| `/admin/restaurants/:restaurantId/menu` | MenuPage | ADMIN |

`/` 重定向至 `/orders/new`。`*` 重定向至 `/`。

### 業務規則（程式碼未必完整實作）

- 第一個 ADMIN（`createdAt` 最早）不得被停用或刪除，前端用 `firstAdminId` 判斷並隱藏按鈕
- 每位使用者每天每個餐別只能有一筆訂單（DB unique constraint：`userId + date + mealType`）
- 日期時區使用台北時區（`Asia/Taipei`），後端 `TZ=Asia/Taipei`
- **訂單時間窗口**（`OrderWindowGuard`）：
  - 午餐：08:00–10:30（Asia/Taipei）
  - 晚餐：13:00–16:30（Asia/Taipei）
  - ADMIN 不受時間限制
- **訂單建立為 upsert**：`POST /orders` 若當日同餐別已有訂單，會刪除舊 orderItems 並覆寫，不會報錯或新增第二筆
- **每日選單設定為覆寫**：`POST /daily-menu` 會刪除當日同餐別的舊設定再重建

## OpenSpec 工作流程

新功能 / 業務邏輯變更 / 重大 API 變更前，必須先走 OpenSpec 流程：

```
/opsx:new <change-name>   # 建立新 change（生成 proposal + design + specs + tasks）
/opsx:ff                  # fast-forward：一次跑完所有 spec 步驟
/opsx:apply               # 依照 specs 實作程式碼
```

Change 文件儲存在 `openspec/changes/<change-name>/`，包含：
- `proposal.md` — 需求與目標
- `design.md` — 設計決策
- `specs/` — API / 資料結構 spec
- `tasks.md` — 實作任務清單

## Seed 帳號

| 帳號 | 密碼 | 角色 |
|------|------|------|
| admin@company.com | admin1234 | ADMIN |
| alice@company.com … irene@company.com | password123 | USER |

## E2E 測試注意事項

- `workers: 1`、`fullyParallel: false` — 測試循序執行，共用真實 DB 狀態
- `loginAsAdmin(page)` 直接呼叫 API 取 token，不走 UI 登入頁
- 跨測試的 DB 資料不會自動清除，各測試應用 `Date.now()` timestamp 建立唯一資料
- E2E 在本機執行，連線到容器內的 frontend（5173）與 backend（3000）
