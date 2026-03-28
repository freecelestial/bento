import { UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { JwtStrategy } from './jwt.strategy';

const mockPrisma = {
  user: { findUnique: jest.fn() },
};

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        JwtStrategy,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
    jest.clearAllMocks();
  });

  const payload = { sub: 'user-1', email: 'a@b.com', role: 'USER' };

  it('有效 payload 應回傳使用者物件', async () => {
    const user = { id: 'user-1', email: 'a@b.com', name: 'Alice', role: 'USER', isActive: true };
    mockPrisma.user.findUnique.mockResolvedValue(user);

    const result = await strategy.validate(payload);

    expect(result).toEqual(user);
  });

  it('使用者不存在時應拋出 UnauthorizedException', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
  });

  it('帳號已停用時應拋出 UnauthorizedException', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'user-1', isActive: false });

    await expect(strategy.validate(payload)).rejects.toThrow(UnauthorizedException);
  });
});
