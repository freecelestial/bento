import { Module } from '@nestjs/common';
import { DailyMenuController } from './daily-menu.controller';
import { DailyMenuService } from './daily-menu.service';

@Module({
  controllers: [DailyMenuController],
  providers: [DailyMenuService],
  exports: [DailyMenuService],
})
export class DailyMenuModule {}
