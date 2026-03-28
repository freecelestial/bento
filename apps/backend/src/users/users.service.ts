import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const USER_SELECT = {
  id: true,
  email: true,
  name: true,
  role: true,
  isActive: true,
  createdAt: true,
};

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const exists = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (exists) throw new ConflictException('Email 已被使用');

    const rawPassword = Math.random().toString(36).slice(-10);
    const password = await bcrypt.hash(rawPassword, 10);

    const user = await this.prisma.user.create({
      data: { email: dto.email, name: dto.name, password, role: dto.role ?? 'USER' },
      select: USER_SELECT,
    });

    // Mock Email：實際上只印到 log
    console.log(`[MockEmail] 新帳號建立 → email: ${user.email} / 密碼: ${rawPassword}`);

    return user;
  }

  findAll() {
    return this.prisma.user.findMany({ select: USER_SELECT });
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findOneOrThrow(id);
    if (dto.email) {
      const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
      if (existing && existing.id !== id) throw new ConflictException('Email 已被使用');
    }
    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: USER_SELECT,
    });
  }

  async remove(id: string, requesterId: string) {
    if (id === requesterId) {
      throw new BadRequestException('無法刪除自己的帳號');
    }
    await this.findOneOrThrow(id);
    return this.prisma.user.delete({ where: { id } });
  }

  private async findOneOrThrow(id: string) {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) throw new NotFoundException('使用者不存在');
    return user;
  }
}
