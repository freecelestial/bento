import { Test, TestingModule } from '@nestjs/testing';
import { RestaurantsController } from './restaurants.controller';
import { RestaurantsService } from './restaurants.service';

const mockService = {
  create: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('RestaurantsController', () => {
  let controller: RestaurantsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RestaurantsController],
      providers: [{ provide: RestaurantsService, useValue: mockService }],
    }).compile();

    controller = module.get<RestaurantsController>(RestaurantsController);
    jest.clearAllMocks();
  });

  it('create', async () => {
    const dto = { name: '便當店', phone: '02-1234', address: '台北' };
    mockService.create.mockResolvedValue({ id: 'r1', ...dto });

    await controller.create(dto);

    expect(mockService.create).toHaveBeenCalledWith(dto);
  });

  it('findAll', async () => {
    mockService.findAll.mockResolvedValue([]);

    await controller.findAll();

    expect(mockService.findAll).toHaveBeenCalled();
  });

  it('update', async () => {
    mockService.update.mockResolvedValue({});

    await controller.update('r1', { name: '新名稱' });

    expect(mockService.update).toHaveBeenCalledWith('r1', { name: '新名稱' });
  });

  it('remove', async () => {
    mockService.remove.mockResolvedValue(undefined);

    await controller.remove('r1');

    expect(mockService.remove).toHaveBeenCalledWith('r1');
  });
});
