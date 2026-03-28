import { BadRequestException, ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { UsersService } from './users.service';

const mockPrisma = {
  user: {
    findUnique: jest.fn(),
    findMany: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

const baseUser = {
  id: 'user-1',
  email: 'alice@example.com',
  name: 'Alice',
  role: 'USER',
  isActive: true,
  createdAt: new Date(),
};

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    jest.clearAllMocks();
  });

  describe('create', () => {
    const dto = { email: 'new@example.com', name: 'New User' };

    it('應成功建立使用者並回傳（不含密碼）', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ ...baseUser, email: dto.email, name: dto.name });

      const result = await service.create(dto);

      expect(result.email).toBe(dto.email);
      expect(mockPrisma.user.create).toHaveBeenCalled();
    });

    it('指定 role 時應以傳入的 role 建立使用者', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue({ ...baseUser, role: 'ADMIN' });

      await service.create({ ...dto, role: 'ADMIN' });

      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ role: 'ADMIN' }) }),
      );
    });

    it('未指定 role 時預設為 EMPLOYEE', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);
      mockPrisma.user.create.mockResolvedValue(baseUser);

      await service.create(dto);

      expect(mockPrisma.user.create).toHaveBeenCalledWith(
        expect.objectContaining({ data: expect.objectContaining({ role: 'EMPLOYEE' }) }),
      );
    });

    it('Email 已存在時應拋出 ConflictException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(baseUser);

      await expect(service.create(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe('findAll', () => {
    it('應回傳所有使用者列表', async () => {
      mockPrisma.user.findMany.mockResolvedValue([baseUser]);

      const result = await service.findAll();

      expect(result).toHaveLength(1);
      expect(mockPrisma.user.findMany).toHaveBeenCalledWith({ select: expect.any(Object) });
    });
  });

  describe('update', () => {
    it('應成功更新使用者資料', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(baseUser);
      mockPrisma.user.update.mockResolvedValue({ ...baseUser, name: 'Updated' });

      const result = await service.update('user-1', { name: 'Updated' });

      expect(result.name).toBe('Updated');
    });

    it('應成功更新 email', async () => {
      mockPrisma.user.findUnique
        .mockResolvedValueOnce(baseUser)   // findOneOrThrow
        .mockResolvedValueOnce(null);       // email 重複檢查
      mockPrisma.user.update.mockResolvedValue({ ...baseUser, email: 'new@example.com' });

      const result = await service.update('user-1', { email: 'new@example.com' });

      expect(result.email).toBe('new@example.com');
    });

    it('更新 email 與其他使用者重複時應拋出 ConflictException', async () => {
      const otherUser = { ...baseUser, id: 'user-2' };
      mockPrisma.user.findUnique
        .mockResolvedValueOnce(baseUser)   // findOneOrThrow
        .mockResolvedValueOnce(otherUser); // email 重複檢查

      await expect(service.update('user-1', { email: 'alice@example.com' })).rejects.toThrow(ConflictException);
    });

    it('使用者不存在時應拋出 NotFoundException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.update('no-exist', { name: 'X' })).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('應成功刪除使用者', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(baseUser);
      mockPrisma.user.delete.mockResolvedValue(baseUser);

      const result = await service.remove('user-1', 'admin-99');

      expect(mockPrisma.user.delete).toHaveBeenCalledWith({ where: { id: 'user-1' } });
      expect(result).toBeDefined();
    });

    it('刪除自己時應拋出 BadRequestException', async () => {
      await expect(service.remove('user-1', 'user-1')).rejects.toThrow(BadRequestException);
    });

    it('使用者不存在時應拋出 NotFoundException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.remove('no-exist', 'admin-99')).rejects.toThrow(NotFoundException);
    });
  });
});
