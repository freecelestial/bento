import { MealType, OrderStatus, PrismaClient, Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// 取得台北時區今日 UTC midnight
function today(): Date {
  const taipeiDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' });
  return new Date(taipeiDate + 'T00:00:00.000Z');
}

async function main() {
  // 清除舊資料（保留 schema）
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.dailyMenu.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.restaurant.deleteMany();
  await prisma.user.deleteMany();

  const pw = await bcrypt.hash('password123', 10);
  const adminPw = await bcrypt.hash('admin1234', 10);

  // ── 使用者 ──────────────────────────────────────────────────
  const admin = await prisma.user.upsert({
    where: { email: 'admin@company.com' },
    update: {},
    create: { email: 'admin@company.com', name: '系統管理者', role: Role.ADMIN, password: adminPw, isActive: true },
  });

  const employees = await Promise.all([
    prisma.user.upsert({ where: { email: 'alice@company.com' }, update: {}, create: { email: 'alice@company.com', name: '林小美', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'bob@company.com' }, update: {}, create: { email: 'bob@company.com', name: '陳大明', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'carol@company.com' }, update: {}, create: { email: 'carol@company.com', name: '張雅婷', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'david@company.com' }, update: {}, create: { email: 'david@company.com', name: '王志偉', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'eva@company.com' }, update: {}, create: { email: 'eva@company.com', name: '李佳穎', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'frank@company.com' }, update: {}, create: { email: 'frank@company.com', name: '吳建國', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'grace@company.com' }, update: {}, create: { email: 'grace@company.com', name: '黃淑芬', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'henry@company.com' }, update: {}, create: { email: 'henry@company.com', name: '劉俊宏', role: Role.USER, password: pw, isActive: true } }),
    prisma.user.upsert({ where: { email: 'irene@company.com' }, update: {}, create: { email: 'irene@company.com', name: '蔡依珊', role: Role.USER, password: pw, isActive: true } }),
  ]);

  // ── 餐廳 ──────────────────────────────────────────────────
  const [r1, r2, r3] = await Promise.all([
    prisma.restaurant.create({ data: { name: '老張便當', phone: '02-2345-6789', address: '台北市中山區中山北路一段10號', isActive: true } }),
    prisma.restaurant.create({ data: { name: '阿嬤素食坊', phone: '02-2765-4321', address: '台北市大安區忠孝東路四段55號', isActive: true } }),
    prisma.restaurant.create({ data: { name: '港式燒臘快餐', phone: '02-2901-8888', address: '台北市信義區信義路五段8號', isActive: true } }),
  ]);

  // ── 菜單 ──────────────────────────────────────────────────
  const [r1Items, r2Items, r3Items] = await Promise.all([
    // 老張便當
    Promise.all([
      prisma.menuItem.create({ data: { restaurantId: r1.id, name: '排骨飯', price: 90, description: '嫩煎排骨配滷蛋，附三樣配菜', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1569050467447-ce54b3bbc37d?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r1.id, name: '雞腿飯', price: 95, description: '香煎雞腿，皮脆肉嫩', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1598103442097-8b74394b95c2?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r1.id, name: '爌肉飯', price: 85, description: '慢滷五花肉，入口即化', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1544025162-d76538147e07?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r1.id, name: '滷肉飯（小）', price: 45, description: '台式滷肉飯，附湯', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=400&h=300&fit=crop' } }),
    ]),
    // 阿嬤素食坊
    Promise.all([
      prisma.menuItem.create({ data: { restaurantId: r2.id, name: '素三寶飯', price: 75, description: '豆腐、麵輪、素雞，清爽健康', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r2.id, name: '麻婆豆腐飯', price: 70, description: '香辣麻婆豆腐，下飯神器', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1607330289024-1535c6b4e1c1?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r2.id, name: '素食炒麵', price: 65, description: '手工麵條大火快炒', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1555126634-323283e090fa?w=400&h=300&fit=crop' } }),
    ]),
    // 港式燒臘快餐
    Promise.all([
      prisma.menuItem.create({ data: { restaurantId: r3.id, name: '叉燒飯', price: 110, description: '蜜汁叉燒，港式正宗風味', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1563245372-f21724e3856d?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r3.id, name: '燒鴨飯', price: 120, description: '酥皮燒鴨，配港式醬汁', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?w=400&h=300&fit=crop' } }),
      prisma.menuItem.create({ data: { restaurantId: r3.id, name: '燒肉飯', price: 105, description: '脆皮燒肉，皮香肉嫩', isAvailable: true, imageUrl: 'https://images.unsplash.com/photo-1603360946369-dc9bb6258143?w=400&h=300&fit=crop' } }),
    ]),
  ]);

  // ── 今日排班 ──────────────────────────────────────────────
  const date = today();
  await prisma.dailyMenu.deleteMany({ where: { date } });
  await prisma.dailyMenu.createMany({
    data: [
      { date, mealType: MealType.LUNCH, restaurantId: r1.id },
      { date, mealType: MealType.LUNCH, restaurantId: r2.id },
      { date, mealType: MealType.DINNER, restaurantId: r3.id },
    ],
  });

  // ── 今日訂單（前5位員工各點一份午餐）─────────────────────
  const lunchItems = [...r1Items, ...r2Items];
  await Promise.all(
    employees.slice(0, 5).map((emp, i) =>
      prisma.order.create({
        data: {
          userId: emp.id,
          date,
          mealType: MealType.LUNCH,
          status: OrderStatus.PENDING,
          orderItems: {
            create: [{ menuItemId: lunchItems[i % lunchItems.length].id, quantity: 1 }],
          },
        },
      }),
    ),
  );

  // ── 歷史訂單（昨日資料）────────────────────────────────────
  const yesterday = new Date(date.getTime() - 86400_000);
  await Promise.all(
    employees.slice(0, 6).map((emp, i) =>
      prisma.order.create({
        data: {
          userId: emp.id,
          date: yesterday,
          mealType: i % 2 === 0 ? MealType.LUNCH : MealType.DINNER,
          status: i === 5 ? OrderStatus.CANCELLED : OrderStatus.PENDING,
          orderItems: {
            create: [{ menuItemId: r3Items[i % r3Items.length].id, quantity: 1 }],
          },
        },
      }),
    ),
  );

  console.log('');
  console.log('✅ Seed 完成！');
  console.log('');
  console.log('👤 帳號（密碼皆為 password123，管理者為 admin1234）');
  console.log(`   管理者：admin@company.com / admin1234`);
  console.log(`   員工：alice@company.com … irene@company.com / password123`);
  console.log('');
  console.log('🏪 餐廳：老張便當、阿嬤素食坊、港式燒臘快餐');
  console.log('🍱 菜單：共 11 道');
  console.log('📅 今日排班：午餐（老張＋素食坊）、晚餐（港式燒臘）');
  console.log('📦 今日訂單：5 筆（PENDING）');
  console.log('📜 昨日訂單：6 筆（5 PENDING + 1 CANCELLED）');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
