import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MealType, Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { DailyMenuService } from './daily-menu.service';
import { SetDailyMenuDto } from './dto/set-daily-menu.dto';

@UseGuards(JwtAuthGuard)
@Controller('daily-menus')
export class DailyMenuController {
  constructor(private dailyMenuService: DailyMenuService) {}

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  set(@Body() dto: SetDailyMenuDto) {
    return this.dailyMenuService.set(dto);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get()
  getByDate(@Query('date') date: string) {
    return this.dailyMenuService.getByDate(date);
  }

  @Get('today/:mealType')
  getToday(@Param('mealType') mealType: MealType) {
    return this.dailyMenuService.getToday(mealType);
  }
}
