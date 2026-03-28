import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

const mockUsersService = {
  create: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('UsersController', () => {
  let controller: UsersController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    jest.clearAllMocks();
  });

  it('create 應委派給 UsersService.create', async () => {
    const dto = { email: 'a@b.com', name: 'Alice' };
    mockUsersService.create.mockResolvedValue({ id: 'u1', ...dto });

    await controller.create(dto);

    expect(mockUsersService.create).toHaveBeenCalledWith(dto);
  });

  it('findAll 應委派給 UsersService.findAll', async () => {
    mockUsersService.findAll.mockResolvedValue([]);

    await controller.findAll();

    expect(mockUsersService.findAll).toHaveBeenCalled();
  });

  it('update 應委派給 UsersService.update', async () => {
    mockUsersService.update.mockResolvedValue({});

    await controller.update('u1', { name: 'Bob' });

    expect(mockUsersService.update).toHaveBeenCalledWith('u1', { name: 'Bob' });
  });

  it('remove 應委派給 UsersService.remove（帶 requesterId）', async () => {
    mockUsersService.remove.mockResolvedValue(undefined);
    const req = { user: { id: 'admin-1' } };

    await controller.remove('u1', req);

    expect(mockUsersService.remove).toHaveBeenCalledWith('u1', 'admin-1');
  });
});
