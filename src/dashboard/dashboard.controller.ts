import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';
import { DashboardSnapshotDto } from './dto/dashboard-snapshot.dto';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Dashboard')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('snapshot')
  @ApiOperation({ summary: 'Get unified dashboard study snapshot for current user' })
  async getSnapshot(@Req() req: any): Promise<DashboardSnapshotDto> {
    const userId = req.user.id;
    return this.dashboardService.getSnapshot(userId);
  }
}
