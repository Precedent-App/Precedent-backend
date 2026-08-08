import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject, forwardRef } from '@nestjs/common';
import { DocumentsService } from '../../documents/documents.service';

@Processor('document-processing')
export class DocumentProcessor extends WorkerHost {
  constructor(
    @Inject(forwardRef(() => DocumentsService)) 
    private readonly documentService: DocumentsService
  ) {
    super();
  }

  async process(job: Job): Promise<void> {
    const { documentId } = job.data;
    console.log(`Processing document with ID: ${documentId}`);
    await this.documentService.processDocument(documentId);
  }
}