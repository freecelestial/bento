import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

const mockAuthService = {
  login: jest.fn().mockResolvedValue({ token: 'mock-token' }),
};

describe('AuthController', () => {
  let controller: AuthController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    jest.clearAllMocks();
  });

  describe('login', () => {
    it('應將請求委派給 AuthService.login', async () => {
      const dto = { email: 'test@example.com', password: 'pw' };
      const result = await controller.login(dto);

      expect(mockAuthService.login).toHaveBeenCalledWith(dto);
      expect(result).toEqual({ token: 'mock-token' });
    });
  });

  describe('me', () => {
    it('應回傳當前使用者資訊', () => {
      const req = { user: { id: 'u1', email: 'a@b.com', name: 'Alice', role: 'USER', extra: 'ignored' } };
      const result = controller.me(req);

      expect(result).toEqual({ id: 'u1', email: 'a@b.com', name: 'Alice', role: 'USER' });
    });
  });
});
