import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { StorageModule } from '../storage/storage.module';

/**
 * HealthModule
 * 
 * Future responsibilities:
 * - Register HealthController and HealthService.
 * - Configure Terminus health check orchestrator or third-party monitoring modules.
 */
@Module({
  imports: [StorageModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}
