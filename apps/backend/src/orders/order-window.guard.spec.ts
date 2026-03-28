import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { MealType, Role } from '@prisma/client';
import { OrderWindowGuard } from './order-window.guard';

function makeContext(user: { role: Role }, body: Record<string, any> = {}): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user, body }),
    }),
  } as unknown as ExecutionContext;
}

/** 固定當前 Taipei 時間為指定分鐘數 */
function mockTaipeiTime(hour: number, minute: number) {
  const fakeDate = new Date();
  jest.spyOn(global, 'Date').mockImplementation((...args) => {
    if (args.length === 0) return fakeDate;
    return new (jest.requireActual('Date') as any)(...args);
  });

  jest.spyOn(Intl, 'DateTimeFormat').mockImplementation(() => ({
    formatToParts: () => [
      { type: 'hour', value: String(hour) },
      { type: 'minute', value: String(minute) },
    ],
    format: () => '',
    resolvedOptions: () => ({} as any),
  }));
}

describe('OrderWindowGuard', () => {
  let guard: OrderWindowGuard;

  beforeEach(() => {
    guard = new OrderWindowGuard();
    jest.restoreAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('管理者不受時段限制，任何時間都應通過', () => {
    mockTaipeiTime(0, 0); // 凌晨 0:00，遠在午餐時段外
    const ctx = makeContext({ role: Role.ADMIN }, { mealType: MealType.LUNCH });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('午餐時段內（09:00）應通過', () => {
    mockTaipeiTime(9, 0);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.LUNCH });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('午餐時段剛開始（08:00）應通過', () => {
    mockTaipeiTime(8, 0);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.LUNCH });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('午餐時段結束前（10:30）應通過', () => {
    mockTaipeiTime(10, 30);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.LUNCH });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('午餐時段外（11:00）應拋出 ForbiddenException', () => {
    mockTaipeiTime(11, 0);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.LUNCH });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('午餐時段前（07:59）應拋出 ForbiddenException', () => {
    mockTaipeiTime(7, 59);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.LUNCH });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('晚餐時段內（15:00）應通過', () => {
    mockTaipeiTime(15, 0);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.DINNER });

    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('晚餐時段外（17:00）應拋出 ForbiddenException', () => {
    mockTaipeiTime(17, 0);
    const ctx = makeContext({ role: Role.USER }, { mealType: MealType.DINNER });

    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('無 mealType 時應直接通過（非下單路由）', () => {
    mockTaipeiTime(0, 0);
    const ctx = makeContext({ role: Role.USER }, {});

    expect(guard.canActivate(ctx)).toBe(true);
  });
});
