import { Test, TestingModule } from '@nestjs/testing';
import { EmbeddingProcessor } from './embedding.processor';
import { NotificationProcessor } from './notification.processor';
import { QualityProcessor } from './quality.processor';
import { SummaryProcessor } from './summary.processor';

describe('Queue Processors', () => {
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
        processor.process({ documentId: 'doc-1', chunkText: 'sample' }),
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
        processor.process({ userId: 'u-1', message: 'Hello', type: 'email' }),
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
        processor.process({ documentId: 'doc-1' }),
      ).resolves.toBeUndefined();
    });
  });

  describe('SummaryProcessor', () => {
    let processor: SummaryProcessor;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [SummaryProcessor],
      }).compile();

      processor = module.get<SummaryProcessor>(SummaryProcessor);
    });

    it('should be defined and process job without error', async () => {
      expect(processor).toBeDefined();
      await expect(
        processor.process({ documentId: 'doc-1' }),
      ).resolves.toBeUndefined();
    });
  });
});
