import { Controller, Get } from '@nestjs/common';
import { HealthService } from './health.service';

/**
 * HealthController
 * 
 * Future responsibilities:
 * - Expose `/health` route for service mesh liveness/readiness probes.
 * - Return HTTP 503 Service Unavailable if critical services are offline.
 */
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  async getStatus(): Promise<Record<string, any>> {
    return this.healthService.getStatus();
  }
}
