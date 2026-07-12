import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { DocumentsService } from './documents.service';

/**
 * DocumentsController
 * 
 * Future responsibilities:
 * - Expose endpoints for uploading documents, editing metadata, and retrieval.
 * - Wire up file upload middleware (e.g. Multer) for source files.
 * - Enforce security and tenant isolation rules.
 */
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('ingest')
  async ingest(@Body('filename') filename: string): Promise<string> {
    return this.documentsService.ingest(filename);
  }

  @Get(':id')
  async getMetadata(@Param('id') id: string): Promise<string> {
    return this.documentsService.getMetadata(id);
  }
}
