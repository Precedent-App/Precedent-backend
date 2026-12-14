import { NotificationCategory } from '../../notifications/dto/notification-response.dto';
export interface DocumentProcessingJobData {
  documentId: string;
  userId?: string;
}

export interface EmbeddingJobData {
  documentId: string;
  chunkId?: string;
}

export interface SummaryJobData {
  documentId: string;
  userId?: string;
  summaryId?: string;
  text?: string;
  title?: string;
}

export interface QualityCheckJobData {
  documentId: string;
}

export interface NotificationJobData {
  userId: string;
  message: string;
  type: NotificationCategory;
}
