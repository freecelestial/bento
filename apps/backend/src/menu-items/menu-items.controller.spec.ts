import { Test, TestingModule } from '@nestjs/testing';
import { MenuItemsController } from './menu-items.controller';
import { MenuItemsService } from './menu-items.service';

const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('MenuItemsController', () => {
  let controller: MenuItemsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [MenuItemsController],
      providers: [{ provide: MenuItemsService, useValue: mockService }],
    }).compile();

    controller = module.get<MenuItemsController>(MenuItemsController);
    jest.clearAllMocks();
  });

  it('create', async () => {
    const dto = { name: '排骨飯', price: 80 };
    mockService.create.mockResolvedValue({ id: 'i1', ...dto });

    await controller.create('rest-1', dto);

    expect(mockService.create).toHaveBeenCalledWith('rest-1', dto);
  });

  it('findAll', async () => {
    mockService.findAll.mockResolvedValue([]);

    await controller.findAll('rest-1');

    expect(mockService.findAll).toHaveBeenCalledWith('rest-1');
  });

  it('update', async () => {
    mockService.update.mockResolvedValue({});

    await controller.update('rest-1', 'i1', { price: 90 });

    expect(mockService.update).toHaveBeenCalledWith('rest-1', 'i1', { price: 90 });
  });

  it('remove', async () => {
    mockService.remove.mockResolvedValue(undefined);

    await controller.remove('rest-1', 'i1');

    expect(mockService.remove).toHaveBeenCalledWith('rest-1', 'i1');
  });
});
