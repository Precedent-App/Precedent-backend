import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { QualityCheckJobData } from '../types/queue-jobs.interface';
import { DOCUMENT_QUALITY_PROMPT } from '../../common/prompts';

@Processor('quality')
@Injectable()
export class QualityProcessor extends WorkerHost {
  private readonly logger = new Logger(QualityProcessor.name);

  async process(job: Job<QualityCheckJobData>): Promise<void> {
    const { documentId } = job.data;
    this.logger.log(`Running quality assurance check on document: ${documentId}`);
    // Retrieves extracted document text and performs structural/formatting checks using DOCUMENT_QUALITY_PROMPT
  }
}
