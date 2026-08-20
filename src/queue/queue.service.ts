import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';


@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('document-processing') private documentQueue: Queue,
    @InjectQueue('summary') private summaryQueue: Queue,
    @InjectQueue('embedding') private embeddingQueue: Queue,
    @InjectQueue('notification') private notificationQueue: Queue,
    @InjectQueue('quality') private qualityQueue: Queue,
  ) {}
  async addDocumentProcessingJob(documentId: string) {
    return this.documentQueue.add('process', { documentId });
  }
   
  async addEmbeddingJob(documentId: string, chunkText: string) {
    return this.embeddingQueue.add('embed', { documentId, chunkText });
  }

  async addSummaryJob(documentId: string) {
    return this.summaryQueue.add('summarize', { documentId });
  }

  async addNotificationJob(userId: string, message: string, type: string) {
    return this.notificationQueue.add('notify', { userId, message, type });
  }

  async addQualityCheckJob(documentId: string) {
    return this.qualityQueue.add('check', { documentId });
  }
}
