import { Controller, Get, Query } from '@nestjs/common';
import { StorageService } from './storage.service';

/**
 * StorageController
 * 
 * Future responsibilities:
 * - Expose endpoints to generate secure signed URLs for uploads or downloads.
 * - Protect object access with tenancy and user ownership checks.
 */
@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Get('upload-url')
  async getUploadUrl(@Query('path') path: string): Promise<string> {
    return this.storageService.getPresignedUploadUrl(path);
  }

  @Get('download-url')
  async getDownloadUrl(@Query('path') path: string): Promise<string> {
    return this.storageService.getPresignedDownloadUrl(path);
  }
}
