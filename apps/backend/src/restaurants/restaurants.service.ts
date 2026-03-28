import {
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateRestaurantDto) {
    return this.prisma.restaurant.create({ data: dto });
  }

  findAll() {
    return this.prisma.restaurant.findMany({ orderBy: { name: 'asc' } });
  }

  async update(id: string, dto: UpdateRestaurantDto) {
    await this.findOneOrThrow(id);
    return this.prisma.restaurant.update({ where: { id }, data: dto });
  }

  async remove(id: string) {
    await this.findOneOrThrow(id);
    return this.prisma.restaurant.delete({ where: { id } });
  }

  private async findOneOrThrow(id: string) {
    const r = await this.prisma.restaurant.findUnique({ where: { id } });
    if (!r) throw new NotFoundException('餐廳不存在');
    return r;
  }
}
