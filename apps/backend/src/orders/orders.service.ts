import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MealType, OrderStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateOrderDto) {
    const today = this.today();

    // 確認所有 menuItem 都在今日選單內且可用
    const menuItemIds = dto.items.map((i) => i.menuItemId);
    await this.validateMenuItems(menuItemIds, dto.mealType, today);

    // 若當日已有訂單則覆寫（upsert 邏輯：先刪後建）
    const existing = await this.prisma.order.findUnique({
      where: { userId_date_mealType: { userId, date: today, mealType: dto.mealType } },
    });
    if (existing) {
      await this.prisma.orderItem.deleteMany({ where: { orderId: existing.id } });
    }

    const order = await this.prisma.order.upsert({
      where: { userId_date_mealType: { userId, date: today, mealType: dto.mealType } },
      create: {
        userId,
        date: today,
        mealType: dto.mealType,
        status: OrderStatus.PENDING,
        orderItems: {
          create: dto.items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
          })),
        },
      },
      update: {
        status: OrderStatus.PENDING,
        orderItems: {
          create: dto.items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
          })),
        },
      },
      include: { orderItems: { include: { menuItem: true } } },
    });

    return order;
  }

  async update(userId: string, orderId: string, dto: CreateOrderDto) {
    const order = await this.findOrderOrThrow(orderId);
    if (order.userId !== userId) throw new ForbiddenException('無法修改他人訂單');
    if (order.status === OrderStatus.CANCELLED) {
      throw new BadRequestException('已取消的訂單無法修改');
    }

    const today = this.today();
    await this.validateMenuItems(dto.items.map((i) => i.menuItemId), order.mealType, today);

    await this.prisma.orderItem.deleteMany({ where: { orderId } });
    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        orderItems: {
          create: dto.items.map((i) => ({
            menuItemId: i.menuItemId,
            quantity: i.quantity,
          })),
        },
      },
      include: { orderItems: { include: { menuItem: true } } },
    });
  }

  async cancel(userId: string, orderId: string, userRole: Role) {
    const order = await this.findOrderOrThrow(orderId);

    if (order.userId !== userId && userRole !== Role.ADMIN) {
      throw new ForbiddenException('無法取消他人訂單');
    }

    return this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.CANCELLED },
    });
  }

  async getToday(userId: string, mealType: MealType) {
    const today = this.today();
    return this.prisma.order.findFirst({
      where: { userId, date: today, mealType, status: OrderStatus.PENDING },
      include: {
        orderItems: {
          include: { menuItem: { include: { restaurant: true } } },
        },
      },
    });
  }

  async getSummary(dateStr: string, mealType: MealType) {
    const date = new Date(dateStr);
    const orders = await this.prisma.order.findMany({
      where: { date, mealType, status: OrderStatus.PENDING },
      include: {
        orderItems: {
          include: { menuItem: { include: { restaurant: true } } },
        },
      },
    });

    // 按餐廳分組統計
    const map = new Map<string, { restaurant: any; items: Map<string, { menuItem: any; totalQuantity: number }> }>();

    for (const order of orders) {
      for (const item of order.orderItems) {
        const restaurantId = item.menuItem.restaurantId;
        if (!map.has(restaurantId)) {
          map.set(restaurantId, { restaurant: item.menuItem.restaurant, items: new Map() });
        }
        const group = map.get(restaurantId)!;
        const existing = group.items.get(item.menuItemId);
        if (existing) {
          existing.totalQuantity += item.quantity;
        } else {
          group.items.set(item.menuItemId, {
            menuItem: item.menuItem,
            totalQuantity: item.quantity,
          });
        }
      }
    }

    return Array.from(map.values()).map((g) => ({
      restaurant: g.restaurant,
      items: Array.from(g.items.values()),
    }));
  }

  async getHistory(userId: string, userRole: Role, filterUserId?: string, page = 1, limit = 20) {
    const targetUserId = userRole === Role.ADMIN && filterUserId ? filterUserId : userId;

    const where = userRole === Role.ADMIN && !filterUserId ? {} : { userId: targetUserId };

    const [data, total] = await Promise.all([
      this.prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true } },
          orderItems: { include: { menuItem: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.order.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  private async validateMenuItems(menuItemIds: string[], mealType: MealType, date: Date) {
    // 取得今日選單中的餐廳 ID 集合
    const dailyMenus = await this.prisma.dailyMenu.findMany({
      where: { date, mealType },
      select: { restaurantId: true },
    });
    const allowedRestaurantIds = new Set(dailyMenus.map((d) => d.restaurantId));

    const menuItems = await this.prisma.menuItem.findMany({
      where: { id: { in: menuItemIds }, isAvailable: true },
    });

    if (menuItems.length !== menuItemIds.length) {
      throw new BadRequestException('部分餐點不存在或已停用');
    }

    for (const item of menuItems) {
      if (!allowedRestaurantIds.has(item.restaurantId)) {
        throw new BadRequestException(`餐點「${item.name}」不在今日選單的餐廳內`);
      }
    }
  }

  private async findOrderOrThrow(orderId: string) {
    const order = await this.prisma.order.findUnique({ where: { id: orderId } });
    if (!order) throw new NotFoundException('訂單不存在');
    return order;
  }

  private today(): Date {
    // 取得台灣時區的今日日期字串（YYYY-MM-DD），再轉為 UTC midnight
    const taipeiDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' });
    return new Date(taipeiDate + 'T00:00:00.000Z');
  }
}
