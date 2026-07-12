import { Injectable } from '@nestjs/common';

/**
 * QueueService
 * 
 * Future responsibilities:
 * - Wrap BullMQ queue interactions to expose clean methods for other modules to enqueue background jobs.
 * - Manage queue connections and job options (e.g. retries, backoff, delays, priorities).
 * - Expose queue metrics and job status monitoring.
 */
@Injectable()
export class QueueService {
  /**
   * Placeholder to add an embedding job to the queue.
   */
  async addEmbeddingJob(documentId: string, chunkText: string): Promise<string> {
    return `QueueService.addEmbeddingJob placeholder for document: ${documentId} (job enqueued)`;
  }

  /**
   * Placeholder to add a summarization job to the queue.
   */
  async addSummaryJob(documentId: string): Promise<string> {
    return `QueueService.addSummaryJob placeholder for document: ${documentId} (job enqueued)`;
  }

  /**
   * Placeholder to add a notification job to the queue.
   */
  async addNotificationJob(userId: string, message: string, type: string): Promise<string> {
    return `QueueService.addNotificationJob placeholder for user: ${userId} (job enqueued)`;
  }

  /**
   * Placeholder to add a document quality assurance check job to the queue.
   */
  async addQualityCheckJob(documentId: string): Promise<string> {
    return `QueueService.addQualityCheckJob placeholder for document: ${documentId} (job enqueued)`;
  }
}
