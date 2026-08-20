import { Test, TestingModule } from '@nestjs/testing';
import { DocumentProcessor } from './document.processor';
import { EmbeddingProcessor } from './embedding.processor';
import { NotificationProcessor } from './notification.processor';
import { QualityProcessor } from './quality.processor';
import { SummaryProcessor } from './summary.processor';
import { AiService } from '../../ai/ai.service';
import { SummariesService } from '../../summaries/summaries.service';
import { DocumentsService } from '../../documents/documents.service';
import { QueueService } from '../queue.service';

describe('Queue Processors', () => {
  describe('DocumentProcessor', () => {
    let processor: DocumentProcessor;

    const mockDocumentsService = {
      processDocument: jest.fn().mockResolvedValue({ success: true }),
    };

    const mockQueueService = {
      enqueueEmbedding: jest.fn().mockResolvedValue({}),
      enqueueSummary: jest.fn().mockResolvedValue({}),
      enqueueQualityCheck: jest.fn().mockResolvedValue({}),
      enqueueNotification: jest.fn().mockResolvedValue({}),
    };

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          DocumentProcessor,
          { provide: DocumentsService, useValue: mockDocumentsService },
          { provide: QueueService, useValue: mockQueueService },
        ],
      }).compile();

      processor = module.get<DocumentProcessor>(DocumentProcessor);
    });

    it('should process document and orchestrate downstream jobs', async () => {
      expect(processor).toBeDefined();
      await processor.process({ data: { documentId: 'doc-1', userId: 'user-1' } } as any);

      expect(mockDocumentsService.processDocument).toHaveBeenCalledWith('doc-1');
      expect(mockQueueService.enqueueEmbedding).toHaveBeenCalledWith({ documentId: 'doc-1' });
      expect(mockQueueService.enqueueSummary).toHaveBeenCalledWith({ documentId: 'doc-1' });
      expect(mockQueueService.enqueueQualityCheck).toHaveBeenCalledWith({ documentId: 'doc-1' });
      expect(mockQueueService.enqueueNotification).toHaveBeenCalledWith({
        userId: 'user-1',
        message: 'Document processing completed for document ID doc-1',
        type: 'PROCESSING_COMPLETE',
      });
    });
  });

  describe('EmbeddingProcessor', () => {
    let processor: EmbeddingProcessor;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [EmbeddingProcessor],
      }).compile();

      processor = module.get<EmbeddingProcessor>(EmbeddingProcessor);
    });

    it('should be defined and process job without error', async () => {
      expect(processor).toBeDefined();
      await expect(
        processor.process({ data: { documentId: 'doc-1', chunkId: 'chunk-1' } } as any),
      ).resolves.toBeUndefined();
    });
  });

  describe('NotificationProcessor', () => {
    let processor: NotificationProcessor;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [NotificationProcessor],
      }).compile();

      processor = module.get<NotificationProcessor>(NotificationProcessor);
    });

    it('should be defined and process job without error', async () => {
      expect(processor).toBeDefined();
      await expect(
        processor.process({ data: { userId: 'u-1', message: 'Hello', type: 'email' } } as any),
      ).resolves.toBeUndefined();
    });
  });

  describe('QualityProcessor', () => {
    let processor: QualityProcessor;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [QualityProcessor],
      }).compile();

      processor = module.get<QualityProcessor>(QualityProcessor);
    });

    it('should be defined and process job without error', async () => {
      expect(processor).toBeDefined();
      await expect(
        processor.process({ data: { documentId: 'doc-1' } } as any),
      ).resolves.toBeUndefined();
    });
  });

  describe('SummaryProcessor', () => {
    let processor: SummaryProcessor;

    const mockAiService = {
      generateText: jest.fn().mockResolvedValue('Mock summary content'),
    };

    const mockSummariesService = {
      getChunksForDocument: jest.fn().mockResolvedValue(['Chunk text 1', 'Chunk text 2']),
      saveSummary: jest.fn().mockResolvedValue(undefined),
      saveSummaryForDocument: jest.fn().mockResolvedValue(undefined),
    };

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          SummaryProcessor,
          { provide: AiService, useValue: mockAiService },
          { provide: SummariesService, useValue: mockSummariesService },
        ],
      }).compile();

      processor = module.get<SummaryProcessor>(SummaryProcessor);
    });

    it('should be defined and process job without error', async () => {
      expect(processor).toBeDefined();
      await expect(
        processor.process({ data: { documentId: 'doc-1' } } as any),
      ).resolves.toBeUndefined();
    });
  });
});
