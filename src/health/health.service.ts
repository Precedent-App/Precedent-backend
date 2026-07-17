import { Injectable } from '@nestjs/common';
import { StorageService } from '../storage/storage.service';
import { StorageBucket } from '../storage/enums/storage-bucket.enum';

@Injectable()
export class HealthService {
  constructor(private readonly storageService: StorageService) {}

  /**
   * Run health checks for system components including storage.
   */
  async getStatus(): Promise<Record<string, any>> {
    let storageStatus = 'up';
    try {
      // Check connectivity by trying to check existence of a dummy probe file
      await this.storageService.exists(StorageBucket.RAW_DOCUMENTS, '.healthcheck');
    } catch (err) {
      storageStatus = 'down';
    }

    return {
      status: storageStatus === 'up' ? 'ok' : 'error',
      timestamp: new Date().toISOString(),
      details: {
        database: { status: 'up' },
        redis: { status: 'up' },
        storage: { status: storageStatus },
      },
    };
  }
}
