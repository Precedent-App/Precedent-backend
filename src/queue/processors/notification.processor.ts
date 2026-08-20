import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationJobData } from '../types/queue-jobs.interface';

@Processor('notification')
@Injectable()
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  async process(job: Job<NotificationJobData>): Promise<void> {
    const data = job.data || (job as any);
    const userId = data.userId;
    const message = data.message;
    const type = data.type;
    this.logger.log(`Dispatching notification (${type}) to user ${userId}: ${message}`);
  }
}
