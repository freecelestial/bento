import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { MealType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { DailyMenuService } from './daily-menu.service';

const mockPrisma = {
  restaurant: { findMany: jest.fn() },
  dailyMenu: {
    findMany: jest.fn(),
    deleteMany: jest.fn(),
    createMany: jest.fn(),
  },
};

const restaurant = { id: 'rest-1', name: '好吃便當', isActive: true };
const menuItems = [{ id: 'item-1', name: '排骨飯', price: 80, isAvailable: true }];

describe('DailyMenuService', () => {
  let service: DailyMenuService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DailyMenuService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<DailyMenuService>(DailyMenuService);
    jest.clearAllMocks();
  });

  describe('set', () => {
    const dto = { date: '2026-03-26', mealType: MealType.LUNCH, restaurantIds: ['rest-1'] };

    it('應設定每日選單（先刪舊再新增）', async () => {
      mockPrisma.restaurant.findMany.mockResolvedValue([restaurant]);
      mockPrisma.dailyMenu.deleteMany.mockResolvedValue({ count: 0 });
      mockPrisma.dailyMenu.createMany.mockResolvedValue({ count: 1 });
      mockPrisma.dailyMenu.findMany.mockResolvedValue([
        { mealType: MealType.LUNCH, restaurant: { ...restaurant, menuItems } },
      ]);

      const result = await service.set(dto);

      expect(mockPrisma.dailyMenu.deleteMany).toHaveBeenCalled();
      expect(mockPrisma.dailyMenu.createMany).toHaveBeenCalled();
      expect(result).toHaveProperty('LUNCH');
      expect(result).toHaveProperty('DINNER');
    });

    it('部分餐廳不存在時應拋出 BadRequestException', async () => {
      mockPrisma.restaurant.findMany.mockResolvedValue([]); // 0 found, 1 requested

      await expect(service.set(dto)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getByDate', () => {
    it('應回傳指定日期的選單（依餐型分組）', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([
        { mealType: MealType.LUNCH, restaurant: { ...restaurant, menuItems } },
        { mealType: MealType.DINNER, restaurant: { ...restaurant, menuItems } },
      ]);

      const result = await service.getByDate('2026-03-26');

      expect(result.LUNCH).toHaveLength(1);
      expect(result.DINNER).toHaveLength(1);
    });

    it('無選單時應回傳空陣列', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([]);

      const result = await service.getByDate('2026-03-26');

      expect(result.LUNCH).toHaveLength(0);
      expect(result.DINNER).toHaveLength(0);
    });
  });

  describe('getToday', () => {
    it('應回傳今日指定餐型的餐廳列表', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([
        { mealType: MealType.LUNCH, restaurant: { ...restaurant, menuItems } },
      ]);

      const result = await service.getToday(MealType.LUNCH);

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('好吃便當');
    });

    it('無選單時應回傳空陣列', async () => {
      mockPrisma.dailyMenu.findMany.mockResolvedValue([]);

      const result = await service.getToday(MealType.DINNER);

      expect(result).toHaveLength(0);
    });
  });
});
