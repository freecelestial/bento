import { Module } from '@nestjs/common';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderWindowGuard } from './order-window.guard';

@Module({
  controllers: [OrdersController],
  providers: [OrdersService, OrderWindowGuard],
})
export class OrdersModule {}
