import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { RestaurantsService } from './restaurants.service';

const mockPrisma = {
  restaurant: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const baseRestaurant = {
  id: 'rest-1',
  name: '好吃便當',
  phone: '02-1234-5678',
  address: '台北市',
  isActive: true,
};

describe('RestaurantsService', () => {
  let service: RestaurantsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RestaurantsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<RestaurantsService>(RestaurantsService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    it('應建立並回傳餐廳', async () => {
      mockPrisma.restaurant.create.mockResolvedValue(baseRestaurant);

      const result = await service.create({ name: '好吃便當', phone: '02-1234-5678', address: '台北市' });

      expect(result).toEqual(baseRestaurant);
      expect(mockPrisma.restaurant.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('應回傳所有餐廳（按名稱排序）', async () => {
      mockPrisma.restaurant.findMany.mockResolvedValue([baseRestaurant]);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(mockPrisma.restaurant.findMany).toHaveBeenCalledWith({ orderBy: { name: 'asc' } });
    });
  });

  describe('update', () => {
    it('應成功更新餐廳', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(baseRestaurant);
      mockPrisma.restaurant.update.mockResolvedValue({ ...baseRestaurant, name: '超好吃便當' });

      const result = await service.update('rest-1', { name: '超好吃便當' });

      expect(result.name).toBe('超好吃便當');
    });

    it('餐廳不存在時應拋出 NotFoundException', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(null);

      await expect(service.update('no-exist', { name: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('應成功刪除餐廳', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(baseRestaurant);
      mockPrisma.restaurant.delete.mockResolvedValue(baseRestaurant);

      await service.remove('rest-1');

      expect(mockPrisma.restaurant.delete).toHaveBeenCalledWith({ where: { id: 'rest-1' } });
    });

    it('餐廳不存在時應拋出 NotFoundException', async () => {
      mockPrisma.restaurant.findUnique.mockResolvedValue(null);

      await expect(service.remove('no-exist')).rejects.toThrow(NotFoundException);
    });
  });
});
