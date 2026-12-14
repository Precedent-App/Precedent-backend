import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { Injectable, Logger } from '@nestjs/common';
import { NotificationJobData } from '../types/queue-jobs.interface';
import { NotificationsService } from '../../notifications/notifications.service';

@Processor('notification')
@Injectable()
export class NotificationProcessor extends WorkerHost {
  private readonly logger = new Logger(NotificationProcessor.name);

  constructor(private readonly notificationsService: NotificationsService) { super(); }

  async process(job: Job<NotificationJobData>): Promise<void> {
    const data = job.data || (job as any);
    const userId = data.userId;
    const message = data.message;
    const type = data.type;
    await this.notificationsService.createInternalNotification(
      userId,
      type,
      type === 'course_update' ? 'Document processing complete' : 'Precedent notification',
      message,
    );
    this.logger.log(`Saved notification (${type}) for user ${userId}`);
  }
}
