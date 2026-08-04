import { Test, TestingModule } from '@nestjs/testing';
import { VectorSearchRepository } from './vector-search.repository';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';

describe('VectorSearchRepository', () => {
  let repository: VectorSearchRepository;
  let mockSupabase: any;

  beforeEach(async () => {
    mockSupabase = {
      rpc: jest.fn(),
      from: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VectorSearchRepository,
        { provide: SUPABASE_CLIENT, useValue: mockSupabase },
      ],
    }).compile();

    repository = module.get<VectorSearchRepository>(VectorSearchRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  it('should return empty array for empty query vector', async () => {
    const res = await repository.searchSimilar([]);
    expect(res).toEqual([]);
  });

  it('should return results from RPC match_document_chunks if available', async () => {
    mockSupabase.rpc.mockResolvedValue({
      data: [
        {
          id: 'chunk-1',
          document_id: 'doc-1',
          content: 'RPC text content',
          similarity: 0.95,
          metadata: { court: 'Supreme' },
        },
      ],
      error: null,
    });

    const res = await repository.searchSimilar([0.1, 0.2]);
    expect(mockSupabase.rpc).toHaveBeenCalledWith('match_document_chunks', {
      query_embedding: [0.1, 0.2],
      match_threshold: 0,
      match_count: 5,
      filter_document_ids: null,
    });
    expect(res.length).toBe(1);
    expect(res[0].content).toBe('RPC text content');
  });

  it('should fall back to document_chunks select query if RPC fails', async () => {
    mockSupabase.rpc.mockRejectedValue(new Error('RPC function missing'));

    const mockQueryBuilder = {
      select: jest.fn().mockReturnThis(),
      in: jest.fn().mockReturnThis(),
      then: jest.fn().mockImplementation((resolve) =>
        resolve({
          data: [
            {
              id: 'chunk-fallback',
              document_id: 'doc-fb',
              content: 'Fallback content',
              embedding: [0.1, 0.2],
            },
          ],
          error: null,
        }),
      ),
    };

    mockSupabase.from.mockReturnValue(mockQueryBuilder);

    const res = await repository.searchSimilar([0.1, 0.2]);

    expect(mockSupabase.from).toHaveBeenCalledWith('document_chunks');
    expect(res.length).toBe(1);
    expect(res[0].chunkId).toBe('chunk-fallback');
    expect(res[0].similarity).toBeCloseTo(1.0, 5);
  });
});
