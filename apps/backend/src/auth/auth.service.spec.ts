import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { AuthService } from './auth.service';

const mockPrisma = {
  user: { findUnique: jest.fn() },
};

const mockJwt = {
  sign: jest.fn().mockReturnValue('mock-token'),
};

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: JwtService, useValue: mockJwt },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe('login', () => {
    const dto = { email: 'test@example.com', password: 'password123' };
    const hashedPassword = bcrypt.hashSync('password123', 10);

    const activeUser = {
      id: 'user-1',
      email: 'test@example.com',
      name: 'Test',
      role: 'USER',
      isActive: true,
      password: hashedPassword,
    };

    it('應回傳 JWT token（帳密正確）', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(activeUser);

      const result = await service.login(dto);

      expect(result).toEqual({ token: 'mock-token' });
      expect(mockJwt.sign).toHaveBeenCalledWith({
        sub: 'user-1',
        email: 'test@example.com',
        role: 'USER',
      });
    });

    it('使用者不存在時應拋出 UnauthorizedException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('帳號已停用時應拋出 UnauthorizedException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...activeUser, isActive: false });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });

    it('密碼錯誤時應拋出 UnauthorizedException', async () => {
      mockPrisma.user.findUnique.mockResolvedValue({ ...activeUser, password: bcrypt.hashSync('wrong', 10) });

      await expect(service.login(dto)).rejects.toThrow(UnauthorizedException);
    });
  });
});
