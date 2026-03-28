import { Test, TestingModule } from '@nestjs/testing';
import { MealType } from '@prisma/client';
import { DailyMenuController } from './daily-menu.controller';
import { DailyMenuService } from './daily-menu.service';

const mockService = {
  set: jest.fn(),
  getByDate: jest.fn(),
  getToday: jest.fn(),
};

describe('DailyMenuController', () => {
  let controller: DailyMenuController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DailyMenuController],
      providers: [{ provide: DailyMenuService, useValue: mockService }],
    }).compile();

    controller = module.get<DailyMenuController>(DailyMenuController);
    jest.clearAllMocks();
  });

  it('set', async () => {
    const dto = { date: '2026-03-26', mealType: MealType.LUNCH, restaurantIds: ['r1'] };
    mockService.set.mockResolvedValue({ LUNCH: [], DINNER: [] });

    await controller.set(dto);

    expect(mockService.set).toHaveBeenCalledWith(dto);
  });

  it('getByDate', async () => {
    mockService.getByDate.mockResolvedValue({ LUNCH: [], DINNER: [] });

    await controller.getByDate('2026-03-26');

    expect(mockService.getByDate).toHaveBeenCalledWith('2026-03-26');
  });

  it('getToday', async () => {
    mockService.getToday.mockResolvedValue([]);

    await controller.getToday(MealType.DINNER);

    expect(mockService.getToday).toHaveBeenCalledWith(MealType.DINNER);
  });
});
