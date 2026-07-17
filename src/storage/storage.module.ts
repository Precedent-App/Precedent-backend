import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { SupabaseModule } from 'src/supabase/supabase.module';

/**
 * StorageModule
 * 
 * Future responsibilities:
 * - Register StorageController and StorageService.
 * - Load configuration settings for storage providers (e.g. AWS S3 SDK configuration).
 * - Export StorageService for other modules to upload/download source files.
 */
@Module({
  imports: [SupabaseModule],
  providers: [StorageService],
  exports: [StorageService],
})
export class StorageModule {}
