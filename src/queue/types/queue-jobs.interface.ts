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
}

export interface QualityCheckJobData {
  documentId: string;
}

export interface NotificationJobData {
  userId: string;
  message: string;
  type: string;
}
