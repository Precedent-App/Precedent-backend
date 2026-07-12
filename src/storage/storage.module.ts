import { Module } from '@nestjs/common';
import { StorageController } from './storage.controller';
import { StorageService } from './storage.service';

/**
 * StorageModule
 * 
 * Future responsibilities:
 * - Register StorageController and StorageService.
 * - Load configuration settings for storage providers (e.g. AWS S3 SDK configuration).
 * - Export StorageService for other modules to upload/download source files.
 */
@Module({
  controllers: [StorageController],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
