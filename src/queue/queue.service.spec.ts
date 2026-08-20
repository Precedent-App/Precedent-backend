import { Test, TestingModule } from '@nestjs/testing';
import { QueueService } from './queue.service';
import { getQueueToken } from '@nestjs/bullmq';

describe('QueueService', () => {
  let service: QueueService;

  const mockQueue = {
    add: jest.fn().mockImplementation((_name: string, data: any) => {
      const id = data.documentId || data.userId || '123';
      return Promise.resolve(`Job ${id} job enqueued`);
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        QueueService,
        { provide: getQueueToken('document-processing'), useValue: mockQueue },
        { provide: getQueueToken('summary'), useValue: mockQueue },
        { provide: getQueueToken('embedding'), useValue: mockQueue },
        { provide: getQueueToken('notification'), useValue: mockQueue },
        { provide: getQueueToken('quality'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<QueueService>(QueueService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('addEmbeddingJob', () => {
    it('should enqueue embedding job and return confirmation string', async () => {
      const result = await service.addEmbeddingJob('doc-123', 'sample chunk text');

      expect(result).toContain('doc-123');
      expect(result).toContain('job enqueued');
    });
  });

  describe('addSummaryJob', () => {
    it('should enqueue summary job and return confirmation string', async () => {
      const result = await service.addSummaryJob('doc-123');

      expect(result).toContain('doc-123');
      expect(result).toContain('job enqueued');
    });
  });

  describe('addNotificationJob', () => {
    it('should enqueue notification job and return confirmation string', async () => {
      const result = await service.addNotificationJob('user-456', 'Document ready', 'EMAIL');

      expect(result).toContain('user-456');
      expect(result).toContain('job enqueued');
    });
  });

  describe('addQualityCheckJob', () => {
    it('should enqueue quality check job and return confirmation string', async () => {
      const result = await service.addQualityCheckJob('doc-123');

      expect(result).toContain('doc-123');
      expect(result).toContain('job enqueued');
    });
  });
});
