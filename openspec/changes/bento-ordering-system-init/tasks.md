## 1. 專案基礎建設

- [ ] 1.1 建立 `apps/backend/` 和 `apps/frontend/` 目錄結構
- [ ] 1.2 初始化 NestJS 專案（`@nestjs/cli`，選 Fastify adapter）
- [ ] 1.3 初始化 React + Vite + TypeScript 前端專案
- [ ] 1.4 建立根目錄 `docker-compose.yml`（postgres, redis, backend, frontend, adminer）
- [ ] 1.5 建立 `.env.example` 和 `.env`（包含 DB_URL, JWT_SECRET, REDIS_URL 等）
- [ ] 1.6 建立根目錄 `.gitignore`（排除 .env, node_modules, dist）
- [ ] 1.7 建立根目錄 `README.md`（前置需求、啟動步驟、服務 URL、常用指令）

## 2. Prisma 資料庫設定

- [ ] 2.1 在 `apps/backend/` 安裝 Prisma，建立 `prisma/schema.prisma`
- [ ] 2.2 定義所有 Model：User, Restaurant, MenuItem, DailyMenu, Order, OrderItem
- [ ] 2.3 執行 `prisma migrate dev --name init` 建立初始 migration
- [ ] 2.4 建立 seed 腳本（建立初始 admin 帳號）
- [ ] 2.5 建立 PrismaModule（全域 injectable）

## 3. 認證模組（AuthModule）

- [ ] 3.1 安裝 `@nestjs/jwt`、`@nestjs/passport`、`passport-jwt`、`bcrypt`
- [ ] 3.2 實作 JwtStrategy + JwtAuthGuard
- [ ] 3.3 實作 RolesGuard（ADMIN / USER）
- [ ] 3.4 實作 POST /auth/login（驗證帳密，回傳 JWT）
- [ ] 3.5 實作 GET /auth/me（回傳當前使用者）
- [ ] 3.6 撰寫 AuthModule 單元測試

## 4. 使用者管理模組（UsersModule）

- [ ] 4.1 實作 POST /users（管理者新增員工 + Mock Email）
- [ ] 4.2 實作 GET /users（管理者查詢列表）
- [ ] 4.3 實作 PATCH /users/:id（管理者更新）
- [ ] 4.4 實作 DELETE /users/:id（管理者刪除，禁止刪自己）
- [ ] 4.5 撰寫 UsersModule 單元測試

## 5. 餐廳管理模組（RestaurantsModule）

- [ ] 5.1 實作 POST /restaurants
- [ ] 5.2 實作 GET /restaurants
- [ ] 5.3 實作 PATCH /restaurants/:id
- [ ] 5.4 實作 DELETE /restaurants/:id
- [ ] 5.5 撰寫 RestaurantsModule 單元測試

## 6. 菜單管理模組（MenuItemsModule）

- [ ] 6.1 實作 POST /restaurants/:restaurantId/menu-items
- [ ] 6.2 實作 GET /restaurants/:restaurantId/menu-items
- [ ] 6.3 實作 PATCH /restaurants/:restaurantId/menu-items/:id
- [ ] 6.4 實作 DELETE /restaurants/:restaurantId/menu-items/:id
- [ ] 6.5 撰寫 MenuItemsModule 單元測試

## 7. 每日選單模組（DailyMenuModule）

- [ ] 7.1 實作 POST /daily-menus（管理者設定當日餐廳）
- [ ] 7.2 實作 GET /daily-menus?date=...（管理者查詢）
- [ ] 7.3 實作 GET /daily-menus/today/:mealType（員工查今日選單）
- [ ] 7.4 撰寫 DailyMenuModule 單元測試

## 8. 訂單模組（OrdersModule）

- [ ] 8.1 實作時間窗口 Guard（UTC+8 時區判斷 + 管理者豁免）
- [ ] 8.2 實作 POST /orders（員工下單）
- [ ] 8.3 實作 PATCH /orders/:id（員工修改訂單）
- [ ] 8.4 實作 DELETE /orders/:id（員工取消訂單）
- [ ] 8.5 實作 GET /orders/today/:mealType（員工查今日訂單）
- [ ] 8.6 實作 GET /orders/summary（管理者查統計表）
- [ ] 8.7 實作 GET /orders/history（員工/管理者查歷史）
- [ ] 8.8 撰寫 OrdersModule 單元測試

## 9. 前端基礎建設

- [ ] 9.1 安裝並設定 React Router v6、TanStack Query、Zustand、Axios
- [ ] 9.2 建立 auth store（Zustand，儲存 token + user）
- [ ] 9.3 建立 Axios instance（自動帶 JWT header）
- [ ] 9.4 建立 ProtectedRoute 元件（未登入導向 /login）
- [ ] 9.5 建立路由結構（/login、/admin/*、/orders/*）

## 10. 前端頁面實作

- [ ] 10.1 實作登入頁（/login）
- [ ] 10.2 實作管理者 — 使用者管理頁（/admin/users）
- [ ] 10.3 實作管理者 — 餐廳管理頁（/admin/restaurants）
- [ ] 10.4 實作管理者 — 菜單管理頁（/admin/restaurants/:id/menu）
- [ ] 10.5 實作管理者 — 每日排班頁（/admin/daily-menu）
- [ ] 10.6 實作管理者 — 訂單統計頁（/admin/orders）
- [ ] 10.7 實作員工 — 下單頁（/orders/new）
- [ ] 10.8 實作員工 — 歷史訂單頁（/orders/history）

## 11. 整合驗證

- [ ] 11.1 `docker compose up -d` 所有服務健康
- [ ] 11.2 執行 seed 建立 admin 帳號
- [ ] 11.3 端對端手動測試：登入 → 設定每日選單 → 下單 → 查統計
- [ ] 11.4 驗證 Adminer 可連線 PostgreSQL（http://localhost:8080）
