import { Test, TestingModule } from '@nestjs/testing';
import { SummariesService } from './summaries.service';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { getQueueToken } from '@nestjs/bullmq';

describe('SummariesService', () => {
  let service: SummariesService;

  const mockSupabase = {
    from: jest.fn().mockImplementation((table: string) => {
      return {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(),
        single: jest.fn().mockImplementation(() => {
          if (table === 'documents') {
            return Promise.resolve({ data: { id: 'doc-100', status: 'PROCESSED' }, error: null });
          }
          return Promise.resolve({
            data: { id: 'summary-doc-100', document_id: 'doc-100', content: 'Summary for doc-100' },
            error: null,
          });
        }),
        insert: jest.fn().mockReturnValue({
          select: jest.fn().mockReturnValue({
            single: jest.fn().mockResolvedValue({
              data: { id: 'summary-doc-100', document_id: 'doc-100', status: 'PENDING' },
              error: null,
            }),
          }),
        }),
      };
    }),
  };

  const mockQueue = {
    add: jest.fn().mockResolvedValue({ id: 'job-1' }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SummariesService,
        { provide: SUPABASE_CLIENT, useValue: mockSupabase },
        { provide: getQueueToken('summary'), useValue: mockQueue },
      ],
    }).compile();

    service = module.get<SummariesService>(SummariesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSummary', () => {
    it('should return summary for document', async () => {
      const result = await service.getSummary('doc-100');

      expect(result.document_id).toBe('doc-100');
    });
  });

  describe('requestSummaryGeneration', () => {
    it('should initiate background summarization task', async () => {
      const result = await service.requestSummaryGeneration('doc-100');

      expect(result.documentId).toBe('doc-100');
      expect(result.status).toBe('PENDING');
    });
  });
});
