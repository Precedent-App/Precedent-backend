import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService } from './health.service';

@ApiTags('System - Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOperation({ summary: 'System health check probe' })
  @ApiResponse({ status: 200, description: 'Service is healthy.' })
  async getStatus(): Promise<Record<string, any>> {
    return this.healthService.getStatus();
  }
}
