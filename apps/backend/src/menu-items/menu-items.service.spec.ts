import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { MenuItemsService } from './menu-items.service';

const mockPrisma = {
  restaurant: { findUnique: jest.fn() },
  menuItem: {
    findFirst: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const baseRestaurant = { id: 'rest-1', name: '好吃便當', isActive: true };
const baseItem = {
  id: 'item-1',
  restaurantId: 'rest-1',
  name: '排骨飯',
  price: 80,
  isAvailable: true,
};

describe('MenuItemsService', () => {
  let service: MenuItemsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MenuItemsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<MenuItemsService>(MenuItemsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = { name: '排骨飯', price: 80 };

    it('應建立菜單項目', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(baseRestaurant);
      mockPrisma.menuItem.create.mockResolvedValue(baseItem);

      const result = await service.create('rest-1', dto);

      expect(result).toEqual(baseItem);
      expect(mockPrisma.menuItem.create).toHaveBeenCalledWith({
        data: { ...dto, restaurantId: 'rest-1' },
      });
    });

    it('餐廳不存在時應拋出 NotFoundException', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(null);

      await expect(service.create('no-rest', dto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('應回傳指定餐廳的菜單（按名稱排序）', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(baseRestaurant);
      mockPrisma.menuItem.findMany.mockResolvedValue([baseItem]);

      const result = await service.findAll('rest-1');

      expect(result).toHaveLength(1);
      expect(mockPrisma.menuItem.findMany).toHaveBeenCalledWith({
        where: { restaurantId: 'rest-1' },
        orderBy: { name: 'asc' },
      });
    });

    it('餐廳不存在時應拋出 NotFoundException', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(null);

      await expect(service.findAll('no-rest')).rejects.toThrow(NotFoundException);
    });
  });

  describe('update', () => {
    it('應成功更新菜單項目', async () => {
      mockPrisma.menuItem.findFirst.mockResolvedValue(baseItem);
      mockPrisma.menuItem.update.mockResolvedValue({ ...baseItem, price: 90 });

      const result = await service.update('rest-1', 'item-1', { price: 90 });

      expect(result.price).toBe(90);
    });

    it('菜單項目不存在時應拋出 NotFoundException', async () => {
      mockPrisma.menuItem.findFirst.mockResolvedValue(null);

      await expect(service.update('rest-1', 'no-item', { price: 90 })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('應成功刪除菜單項目', async () => {
      mockPrisma.menuItem.findFirst.mockResolvedValue(baseItem);
      mockPrisma.menuItem.delete.mockResolvedValue(baseItem);

      await service.remove('rest-1', 'item-1');

      expect(mockPrisma.menuItem.delete).toHaveBeenCalledWith({ where: { id: 'item-1' } });
    });

    it('菜單項目不存在時應拋出 NotFoundException', async () => {
      mockPrisma.menuItem.findFirst.mockResolvedValue(null);

      await expect(service.remove('rest-1', 'no-item')).rejects.toThrow(NotFoundException);
    });
  });
});
