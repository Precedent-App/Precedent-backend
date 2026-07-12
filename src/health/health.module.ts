import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

/**
 * HealthModule
 * 
 * Future responsibilities:
 * - Register HealthController and HealthService.
 * - Configure Terminus health check orchestrator or third-party monitoring modules.
 */
@Module({
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
