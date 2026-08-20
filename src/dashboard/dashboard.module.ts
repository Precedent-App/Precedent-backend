import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { UsersModule } from '../users/users.module';
import { SummariesModule } from '../summaries/summaries.module';
import { PlannerModule } from '../planner/planner.module';

@Module({
  imports: [UsersModule, SummariesModule, PlannerModule],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}
