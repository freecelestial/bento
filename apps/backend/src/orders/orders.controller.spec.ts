import { Test, TestingModule } from '@nestjs/testing';
import { MealType, Role } from '@prisma/client';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

const mockService = {
  create: jest.fn(),
  update: jest.fn(),
  cancel: jest.fn(),
  getToday: jest.fn(),
  getSummary: jest.fn(),
  getHistory: jest.fn(),
};

const req = { user: { id: 'user-1', role: Role.USER } };
const adminReq = { user: { id: 'admin-1', role: Role.ADMIN } };

describe('OrdersController', () => {
  let controller: OrdersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [OrdersController],
      providers: [{ provide: OrdersService, useValue: mockService }],
    }).compile();

    controller = module.get<OrdersController>(OrdersController);
    jest.clearAllMocks();
  });

  it('create', async () => {
    const dto = { mealType: MealType.LUNCH, items: [{ menuItemId: 'i1', quantity: 1 }] };
    mockService.create.mockResolvedValue({});

    await controller.create(req, dto);

    expect(mockService.create).toHaveBeenCalledWith('user-1', dto);
  });

  it('update', async () => {
    const dto = { mealType: MealType.LUNCH, items: [] };
    mockService.update.mockResolvedValue({});

    await controller.update(req, 'order-1', dto);

    expect(mockService.update).toHaveBeenCalledWith('user-1', 'order-1', dto);
  });

  it('cancel', async () => {
    mockService.cancel.mockResolvedValue({});

    await controller.cancel(req, 'order-1');

    expect(mockService.cancel).toHaveBeenCalledWith('user-1', 'order-1', Role.USER);
  });

  it('getToday', async () => {
    mockService.getToday.mockResolvedValue(null);

    await controller.getToday(req, MealType.LUNCH);

    expect(mockService.getToday).toHaveBeenCalledWith('user-1', MealType.LUNCH);
  });

  it('getSummary', async () => {
    mockService.getSummary.mockResolvedValue([]);

    await controller.getSummary('2026-03-26', MealType.LUNCH);

    expect(mockService.getSummary).toHaveBeenCalledWith('2026-03-26', MealType.LUNCH);
  });

  it('getHistory — 不帶 query 參數時使用預設值', async () => {
    mockService.getHistory.mockResolvedValue({ data: [], total: 0, page: 1, limit: 20 });

    await controller.getHistory(req);

    expect(mockService.getHistory).toHaveBeenCalledWith('user-1', Role.USER, undefined, 1, 20);
  });

  it('getHistory — 帶分頁 query 參數', async () => {
    mockService.getHistory.mockResolvedValue({ data: [], total: 0, page: 2, limit: 10 });

    await controller.getHistory(adminReq, 'user-1', '2', '10');

    expect(mockService.getHistory).toHaveBeenCalledWith('admin-1', Role.ADMIN, 'user-1', 2, 10);
  });
});
