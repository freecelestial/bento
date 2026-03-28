import { BadRequestException, Injectable } from '@nestjs/common';
import { MealType } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { SetDailyMenuDto } from './dto/set-daily-menu.dto';

@Injectable()
export class DailyMenuService {
  constructor(private prisma: PrismaService) {}

  async set(dto: SetDailyMenuDto) {
    const date = new Date(dto.date);

    // 驗證所有餐廳存在且啟用
    const restaurants = await this.prisma.restaurant.findMany({
      where: { id: { in: dto.restaurantIds }, isActive: true },
    });
    if (restaurants.length !== dto.restaurantIds.length) {
      throw new BadRequestException('部分餐廳不存在或已停用');
    }

    // 覆寫：先刪除舊設定，再新增
    await this.prisma.dailyMenu.deleteMany({
      where: { date, mealType: dto.mealType },
    });

    await this.prisma.dailyMenu.createMany({
      data: dto.restaurantIds.map((restaurantId) => ({
        date,
        mealType: dto.mealType,
        restaurantId,
      })),
    });

    return this.getByDate(dto.date);
  }

  async getByDate(dateStr: string) {
    const date = new Date(dateStr);
    const menus = await this.prisma.dailyMenu.findMany({
      where: { date },
      include: {
        restaurant: {
          include: {
            menuItems: { where: { isAvailable: true } },
          },
        },
      },
    });

    return this.groupByMealType(menus);
  }

  async getToday(mealType: MealType) {
    const taipeiDate = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Taipei' });
    const today = new Date(taipeiDate + 'T00:00:00.000Z');

    const menus = await this.prisma.dailyMenu.findMany({
      where: { date: today, mealType },
      include: {
        restaurant: {
          include: {
            menuItems: { where: { isAvailable: true }, orderBy: { name: 'asc' } },
          },
        },
      },
    });

    return menus.map((m) => m.restaurant);
  }

  private groupByMealType(menus: any[]) {
    return {
      LUNCH: menus.filter((m) => m.mealType === 'LUNCH').map((m) => m.restaurant),
      DINNER: menus.filter((m) => m.mealType === 'DINNER').map((m) => m.restaurant),
    };
  }
}
