import { Controller, Get, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardSnapshotDto } from './dto/dashboard-snapshot.dto';

@ApiTags('Client - Dashboard')
@ApiBearerAuth()
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('snapshot')
  @ApiOperation({ summary: 'Get unified dashboard study snapshot for current user' })
  async getSnapshot(@Req() req: any): Promise<DashboardSnapshotDto> {
    const userId = req.user?.id || req.headers['x-user-id'] || 'user-default';
    return this.dashboardService.getSnapshot(userId);
  }
}
