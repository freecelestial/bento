# 便當訂餐系統

員工自助訂便當系統，支援午餐（08:00–10:30）與晚餐（13:00–16:30）兩個時段訂餐。

## 前置需求

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) >= 4.x
- Node.js >= 20（僅用於本地開發工具，程式執行在容器內）

## 快速啟動

```bash
# 1. 複製環境變數設定
cp .env.example .env

# 2. 啟動所有服務
docker compose up -d

# 3. 等待後端就緒（健康檢查回應 200 後再繼續）
curl http://localhost:3000/health

# 4. 執行 migration
docker compose exec backend npx prisma migrate dev --name init

# 5. 建立初始帳號與 Seed 資料
docker compose exec backend npm run seed
```

## 服務 URL

| 服務 | URL | 說明 |
|------|-----|------|
| 前端 | http://localhost:5173 | React 應用 |
| 後端 API | http://localhost:3000 | NestJS + Fastify |
| 健康檢查 | http://localhost:3000/health | 確認後端正常 |
| Adminer | http://localhost:8200 | PostgreSQL 管理介面 |

### Adminer 連線設定

| 欄位 | 值 |
|------|-----|
| 系統 | PostgreSQL |
| 伺服器 | postgres |
| 使用者名稱 | bento |
| 密碼 | bento_secret |
| 資料庫 | bento_db |

## Seed 預設帳號

執行 `npm run seed` 後會建立以下帳號：

| 角色 | Email | 密碼 | 說明 |
|------|-------|------|------|
| ADMIN | admin@company.com | admin1234 | 系統管理者 |


## 常用指令

```bash
# 查看所有服務狀態
docker compose ps

# 查看後端 log
docker compose logs -f backend

# 進入後端容器
docker compose exec backend sh

# 執行 Prisma migration（schema 變更後）
docker compose exec backend npx prisma migrate dev

# 開啟 Prisma Studio（資料瀏覽器）
docker compose exec backend npx prisma studio

# 停止所有服務
docker compose down

# 停止並清除資料庫 volume（重置資料）
docker compose down -v
```

## 技術架構

```
apps/
├── backend/          # NestJS + Fastify + TypeScript
│   ├── prisma/       # Prisma schema 和 migrations
│   └── src/
│       ├── auth/     # JWT 認證
│       ├── users/    # 使用者管理
│       ├── restaurants/  # 餐廳管理
│       ├── menu-items/   # 菜單管理
│       ├── daily-menu/   # 每日排班
│       └── orders/       # 訂單管理
└── frontend/         # React + Vite + TypeScript
```

**資料庫**: PostgreSQL 15 + Prisma ORM
**快取**: Redis 7
**認證**: JWT（1 小時有效期）

## 開發注意事項

- 程式碼修改後 backend 會自動熱重載（nodemon）、frontend 會 HMR
- `.env` 已加入 `.gitignore`，不會被 commit
- Email 通知目前為 Mock 模式，密碼會印在 backend log 中
- 時區設定為 `Asia/Taipei`（UTC+8）
