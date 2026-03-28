import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MealType, OrderStatus, Role } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { OrdersService } from './orders.service';

const mockPrisma = {
  dailyMenu: { findMany: jest.fn() },
  menuItem: { findMany: jest.fn() },
  order: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    count: jest.fn(),
    upsert: jest.fn(),
    update: jest.fn(),
  },
  orderItem: {
    deleteMany: jest.fn(),
  },
};

const restaurant = { id: 'rest-1', name: '好吃便當' };
const menuItem = { id: 'item-1', name: '排骨飯', price: 80, restaurantId: 'rest-1', isAvailable: true, restaurant };
const order = {
  id: 'order-1',
  userId: 'user-1',
  date: new Date('2026-03-26T00:00:00.000Z'),
  mealType: MealType.LUNCH,
  status: OrderStatus.PENDING,
  orderItems: [],
};

describe('OrdersService', () => {
  let service: OrdersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OrdersService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<OrdersService>(OrdersService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = { mealType: MealType.LUNCH, items: [{ menuItemId: 'item-1', quantity: 2 }] };

    it('應成功建立新訂單', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([{ restaurantId: 'rest-1' }]);
      mockPrisma.menuItem.findMany.mockResolvedValue([menuItem]);
      mockPrisma.order.findUnique.mockResolvedValue(null);
      mockPrisma.order.upsert.mockResolvedValue({ ...order, orderItems: [{ menuItem, quantity: 2 }] });

      const result = await service.create('user-1', dto);

      expect(mockPrisma.order.upsert).toHaveBeenCalled();
      expect(result).toHaveProperty('orderItems');
    });

    it('已有訂單時應先刪除舊 orderItems 再覆寫', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([{ restaurantId: 'rest-1' }]);
      mockPrisma.menuItem.findMany.mockResolvedValue([menuItem]);
      mockPrisma.order.findUnique.mockResolvedValue(order);
      mockPrisma.orderItem.deleteMany.mockResolvedValue({ count: 1 });
      mockPrisma.order.upsert.mockResolvedValue({ ...order, orderItems: [{ menuItem, quantity: 2 }] });

      await service.create('user-1', dto);

      expect(mockPrisma.orderItem.deleteMany).toHaveBeenCalledWith({ where: { orderId: 'order-1' } });
    });

    it('餐點不在今日選單時應拋出 BadRequestException', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([]);        // 無今日選單
      mockPrisma.menuItem.findMany.mockResolvedValue([menuItem]); // 但餐點存在

      await expect(service.create('user-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('餐點不存在或已停用時應拋出 BadRequestException', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([{ restaurantId: 'rest-1' }]);
      mockPrisma.menuItem.findMany.mockResolvedValue([]); // 找不到 menuItem

      await expect(service.create('user-1', dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('update', () => {
    const dto = { mealType: MealType.LUNCH, items: [{ menuItemId: 'item-1', quantity: 1 }] };

    it('應成功更新訂單', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(order);
      mockPrisma.dailyMenu.findMany.mockResolvedValue([{ restaurantId: 'rest-1' }]);
      mockPrisma.menuItem.findMany.mockResolvedValue([menuItem]);
      mockPrisma.orderItem.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.order.update.mockResolvedValue({ ...order, orderItems: [{ menuItem, quantity: 1 }] });

      const result = await service.update('user-1', 'order-1', dto);

      expect(mockPrisma.order.update).toHaveBeenCalled();
      expect(result).toHaveProperty('orderItems');
    });

    it('修改他人訂單時應拋出 ForbiddenException', async () => {
      mockPrisma.order.findUnique.mockResolvedValue({ ...order, userId: 'other-user' });

      await expect(service.update('user-1', 'order-1', dto)).rejects.toThrow(ForbiddenException);
    });

    it('修改已取消訂單時應拋出 BadRequestException', async () => {
      mockPrisma.order.findUnique.mockResolvedValue({ ...order, status: OrderStatus.CANCELLED });

      await expect(service.update('user-1', 'order-1', dto)).rejects.toThrow(BadRequestException);
    });

    it('訂單不存在時應拋出 NotFoundException', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(null);

      await expect(service.update('user-1', 'no-order', dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('cancel', () => {
    it('使用者應可取消自己的訂單', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(order);
      mockPrisma.order.update.mockResolvedValue({ ...order, status: OrderStatus.CANCELLED });

      const result = await service.cancel('user-1', 'order-1', Role.USER);

      expect(result.status).toBe(OrderStatus.CANCELLED);
    });

    it('管理者可取消任意訂單', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(order);
      mockPrisma.order.update.mockResolvedValue({ ...order, status: OrderStatus.CANCELLED });

      const result = await service.cancel('admin-99', 'order-1', Role.ADMIN);

      expect(result.status).toBe(OrderStatus.CANCELLED);
    });

    it('取消他人訂單時（非管理者）應拋出 ForbiddenException', async () => {
      mockPrisma.order.findUnique.mockResolvedValue({ ...order, userId: 'other-user' });

      await expect(service.cancel('user-1', 'order-1', Role.USER)).rejects.toThrow(ForbiddenException);
    });

    it('訂單不存在時應拋出 NotFoundException', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(null);

      await expect(service.cancel('user-1', 'no-order', Role.USER)).rejects.toThrow(NotFoundException);
    });
  });

  describe('getToday', () => {
    it('應回傳今日指定餐型的訂單', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(order);

      const result = await service.getToday('user-1', MealType.LUNCH);

      expect(mockPrisma.order.findUnique).toHaveBeenCalled();
      expect(result).toBe(order);
    });

    it('無今日訂單時應回傳 null', async () => {
      mockPrisma.order.findUnique.mockResolvedValue(null);

      const result = await service.getToday('user-1', MealType.DINNER);

      expect(result).toBeNull();
    });
  });

  describe('getSummary', () => {
    it('應按餐廳分組統計訂單數量', async () => {
      mockPrisma.order.findMany.mockResolvedValue([
        {
          ...order,
          orderItems: [
            { menuItemId: 'item-1', quantity: 2, menuItem: { ...menuItem, restaurantId: 'rest-1', restaurant } },
            { menuItemId: 'item-1', quantity: 1, menuItem: { ...menuItem, restaurantId: 'rest-1', restaurant } },
          ],
        },
      ]);

      const result = await service.getSummary('2026-03-26', MealType.LUNCH);

      expect(result).toHaveLength(1);
      expect(result[0].restaurant.id).toBe('rest-1');
      expect(result[0].items[0].totalQuantity).toBe(3); // 2+1
    });

    it('無訂單時應回傳空陣列', async () => {
      mockPrisma.order.findMany.mockResolvedValue([]);

      const result = await service.getSummary('2026-03-26', MealType.LUNCH);

      expect(result).toHaveLength(0);
    });
  });

  describe('getHistory', () => {
    it('一般使用者只能看自己的歷史訂單', async () => {
      mockPrisma.order.findMany.mockResolvedValue([order]);
      mockPrisma.order.count.mockResolvedValue(1);

      const result = await service.getHistory('user-1', Role.USER);

      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      // where 條件要包含 userId
      expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-1' } }),
      );
    });

    it('管理者不帶 filter 時看所有訂單', async () => {
      mockPrisma.order.findMany.mockResolvedValue([order]);
      mockPrisma.order.count.mockResolvedValue(5);

      const result = await service.getHistory('admin-1', Role.ADMIN);

      expect(result.total).toBe(5);
      expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: {} }),
      );
    });

    it('管理者帶 filterUserId 時看指定使用者的訂單', async () => {
      mockPrisma.order.findMany.mockResolvedValue([order]);
      mockPrisma.order.count.mockResolvedValue(1);

      await service.getHistory('admin-1', Role.ADMIN, 'user-1');

      expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-1' } }),
      );
    });

    it('應支援分頁參數', async () => {
      mockPrisma.order.findMany.mockResolvedValue([]);
      mockPrisma.order.count.mockResolvedValue(100);

      const result = await service.getHistory('user-1', Role.USER, undefined, 3, 10);

      expect(result.page).toBe(3);
      expect(result.limit).toBe(10);
      expect(mockPrisma.order.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ skip: 20, take: 10 }),
      );
    });
  });
});
