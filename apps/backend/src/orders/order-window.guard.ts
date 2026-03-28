import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { MealType, Role } from '@prisma/client';

// UTC+8 台灣時區的時間窗口
const WINDOWS: Record<MealType, { start: number; end: number }> = {
  LUNCH: { start: 8 * 60, end: 10 * 60 + 30 },   // 08:00–10:30
  DINNER: { start: 13 * 60, end: 16 * 60 + 30 },  // 13:00–16:30
};

function nowMinutesTaipei(): number {
  const now = new Date();
  // 轉換成 Asia/Taipei 的時間
  const taipei = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Taipei',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const h = parseInt(taipei.find((p) => p.type === 'hour')!.value, 10);
  const m = parseInt(taipei.find((p) => p.type === 'minute')!.value, 10);
  return h * 60 + m;
}

@Injectable()
export class OrderWindowGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest();
    const user = req.user;

    // 管理者不受時間限制
    if (user?.role === Role.ADMIN) return true;

    const mealType: MealType = req.body?.mealType ?? req.params?.mealType;
    if (!mealType || !WINDOWS[mealType]) return true; // 非下單路由不限制

    const current = nowMinutesTaipei();
    const { start, end } = WINDOWS[mealType];

    if (current < start || current > end) {
      const label = mealType === 'LUNCH' ? '午餐（08:00–10:30）' : '晚餐（13:00–16:30）';
      throw new ForbiddenException(`目前不在${label}的訂餐時段`);
    }

    return true;
  }
}
