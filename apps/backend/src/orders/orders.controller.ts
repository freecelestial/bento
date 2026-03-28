import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Request,
  UseGuards,
} from '@nestjs/common';
import { MealType, Role } from '@prisma/client';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrderWindowGuard } from './order-window.guard';
import { OrdersService } from './orders.service';

@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @UseGuards(OrderWindowGuard)
  @Post()
  create(@Request() req: any, @Body() dto: CreateOrderDto) {
    return this.ordersService.create(req.user.id, dto);
  }

  @UseGuards(OrderWindowGuard)
  @Patch(':id')
  update(
    @Request() req: any,
    @Param('id') id: string,
    @Body() dto: CreateOrderDto,
  ) {
    return this.ordersService.update(req.user.id, id, dto);
  }

  @UseGuards(OrderWindowGuard)
  @Delete(':id')
  cancel(@Request() req: any, @Param('id') id: string) {
    return this.ordersService.cancel(req.user.id, id, req.user.role);
  }

  @Get('today/:mealType')
  getToday(@Request() req: any, @Param('mealType') mealType: MealType) {
    return this.ordersService.getToday(req.user.id, mealType);
  }

  @UseGuards(RolesGuard)
  @Roles(Role.ADMIN)
  @Get('summary')
  getSummary(@Query('date') date: string, @Query('mealType') mealType: MealType) {
    return this.ordersService.getSummary(date, mealType);
  }

  @Get('history')
  getHistory(
    @Request() req: any,
    @Query('userId') userId?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.ordersService.getHistory(
      req.user.id,
      req.user.role as Role,
      userId,
      page ? parseInt(page) : 1,
      limit ? parseInt(limit) : 20,
    );
  }
}
