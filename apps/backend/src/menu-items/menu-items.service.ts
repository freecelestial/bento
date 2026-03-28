import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuItemsService {
  constructor(private prisma: PrismaService) {}

  async create(restaurantId: string, dto: CreateMenuItemDto) {
    await this.ensureRestaurantExists(restaurantId);
    return this.prisma.menuItem.create({ data: { ...dto, restaurantId } });
  }

  async findAll(restaurantId: string) {
    await this.ensureRestaurantExists(restaurantId);
    return this.prisma.menuItem.findMany({
      where: { restaurantId },
      orderBy: { name: 'asc' },
    });
  }

  async update(restaurantId: string, id: string, dto: UpdateMenuItemDto) {
    await this.findOneOrThrow(restaurantId, id);
    return this.prisma.menuItem.update({ where: { id }, data: dto });
  }

  async remove(restaurantId: string, id: string) {
    await this.findOneOrThrow(restaurantId, id);
    return this.prisma.menuItem.delete({ where: { id } });
  }

  private async ensureRestaurantExists(restaurantId: string) {
    const r = await this.prisma.restaurant.findUnique({ where: { id: restaurantId } });
    if (!r) throw new NotFoundException('餐廳不存在');
  }

  private async findOneOrThrow(restaurantId: string, id: string) {
    const item = await this.prisma.menuItem.findFirst({
      where: { id, restaurantId },
    });
    if (!item) throw new NotFoundException('菜單項目不存在');
    return item;
  }
}
