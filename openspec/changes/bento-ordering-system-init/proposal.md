## Why

公司員工目前以人工方式（LINE / 口頭）訂午餐和晚餐，流程雜亂、統計費時。
建立一套員工自助訂便當系統，讓員工在指定時段內自行下單，管理者一鍵取得統計表後傳給店家，節省每日午晚餐協調成本。

## What Changes

- 全新系統，從零建置（無現有程式碼）
- 引入後端 API（NestJS + Fastify + PostgreSQL + Redis）
- 引入前端 SPA（React + Vite）
- 透過 Docker Compose 一鍵啟動所有服務（含 Adminer）
- 訂單受時間窗口控制（午餐 08:00–10:30、晚餐 13:00–16:30）；管理者不受限制
- 新增使用者時以 Mock Email 發送初始密碼

## Capabilities

### New Capabilities

- `auth`: JWT 登入、取得當前使用者資訊
- `user-management`: 管理者 CRUD 使用者，新增時 mock email 寄送密碼
- `restaurant-management`: 管理者 CRUD 餐廳基本資料
- `menu-management`: 管理者 CRUD 各餐廳菜單（含價格、描述、圖片）
- `daily-menu`: 管理者每日指定可訂餐廳（午/晚餐分開）；員工查看今日選單
- `order-placement`: 員工在時間窗口內下單（多餐廳、多餐點、各別數量）；截止前可修改/取消
- `order-summary`: 管理者查看當日訂單統計整合表
- `order-history`: 員工查自己歷史、管理者查所有人歷史
- `project-infrastructure`: Docker Compose、環境設定、Prisma schema、README

### Modified Capabilities

（無現有規格，本次全部新建）

## Impact

- 新建 `apps/backend/`（NestJS）、`apps/frontend/`（React）
- 新建 `docker-compose.yml`、`.env.example`、`README.md`
- 新建 `apps/backend/prisma/schema.prisma`（User, Restaurant, MenuItem, DailyMenu, Order, OrderItem）
- 依賴：Node.js 20、PostgreSQL 15、Redis 7、Docker Desktop
