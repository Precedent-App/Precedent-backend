import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import {
  DocumentProcessingJobData,
  EmbeddingJobData,
  SummaryJobData,
  NotificationJobData,
  QualityCheckJobData,
} from './types/queue-jobs.interface';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('document-processing') private documentQueue: Queue<DocumentProcessingJobData>,
    @InjectQueue('summary') private summaryQueue: Queue<SummaryJobData>,
    @InjectQueue('embedding') private embeddingQueue: Queue<EmbeddingJobData>,
    @InjectQueue('notification') private notificationQueue: Queue<NotificationJobData>,
    @InjectQueue('quality') private qualityQueue: Queue<QualityCheckJobData>,
  ) {}

  /**
   * Enqueue a heavy document parsing & text extraction job.
   */
  async enqueueDocumentProcessing(payload: DocumentProcessingJobData) {
    return this.documentQueue.add('process', payload);
  }

  /**
   * Enqueue a vector embedding generation job.
   */
  async enqueueEmbedding(payload: EmbeddingJobData) {
    return this.embeddingQueue.add('embed', payload);
  }

  /**
   * Enqueue an AI document summarization job.
   */
  async enqueueSummary(payload: SummaryJobData) {
    return this.summaryQueue.add('summarize', payload);
  }

  /**
   * Enqueue a document quality review job.
   */
  async enqueueQualityCheck(payload: QualityCheckJobData) {
    return this.qualityQueue.add('check', payload);
  }

  /**
   * Enqueue a user or system notification job.
   */
  async enqueueNotification(payload: NotificationJobData) {
    return this.notificationQueue.add('notify', payload);
  }

  // Helper aliases
  async addDocumentProcessingJob(documentId: string, userId?: string) {
    return this.enqueueDocumentProcessing({ documentId, userId });
  }

  async addEmbeddingJob(documentId: string, chunkId?: string) {
    return this.enqueueEmbedding({ documentId, chunkId });
  }

  async addSummaryJob(documentId: string) {
    return this.enqueueSummary({ documentId });
  }

  async addNotificationJob(userId: string, message: string, type: NotificationJobData['type']) {
    return this.enqueueNotification({ userId, message, type });
  }

  async addQualityCheckJob(documentId: string) {
    return this.enqueueQualityCheck({ documentId });
  }
}
