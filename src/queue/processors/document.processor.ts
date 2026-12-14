import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Inject, forwardRef, Logger } from '@nestjs/common';
import { DocumentsService } from '../../documents/documents.service';
import { QueueService } from '../queue.service';
import { DocumentProcessingJobData } from '../types/queue-jobs.interface';

@Processor('document-processing')
export class DocumentProcessor extends WorkerHost {
  private readonly logger = new Logger(DocumentProcessor.name);

  constructor(
    @Inject(forwardRef(() => DocumentsService)) 
    private readonly documentService: DocumentsService,
    private readonly queueService: QueueService,
  ) {
    super();
  }

  async process(job: Job<DocumentProcessingJobData>): Promise<void> {
    const { documentId, userId } = job.data;
    this.logger.log(`Processing document with ID: ${documentId}`);

    // 1. Perform document parsing & chunking
    await this.documentService.processDocument(documentId);

    // 2. Explicit pipeline orchestration for downstream independent workers
    this.logger.log(`Orchestrating downstream workers for document: ${documentId}`);

    await this.queueService.enqueueEmbedding({ documentId });
    await this.queueService.enqueueSummary({ documentId, userId });
    await this.queueService.enqueueQualityCheck({ documentId });

    if (userId) {
      await this.queueService.enqueueNotification({
        userId,
        message: `Document processing completed for document ID ${documentId}`,
        type: 'course_update',
      });
    }
  }
}
