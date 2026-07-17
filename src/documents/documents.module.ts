import { Module } from '@nestjs/common';
import { DocumentsController } from './documents.controller';
import { DocumentsService } from './documents.service';
import { StorageModule } from 'src/storage/storage.module';

/**
 * DocumentsModule
 * 
 * Future responsibilities:
 * - Register DocumentsController and DocumentsService.
 * - Import QueueModule to push background parsing/embedding jobs.
 * - Import StorageModule to upload PDF/Word files.
 * - Export DocumentsService for retrieval or summaries modules if they need direct document metadata.
 */
@Module({
  imports: [StorageModule],
  controllers: [DocumentsController],
  providers: [DocumentsService],
  exports: [DocumentsService],
})
export class DocumentsModule {}
