import { Test, TestingModule } from '@nestjs/testing';
import { SupabaseVectorRepository } from './supabase-vector.repository';
import { SUPABASE_CLIENT } from '../../supabase/supabase.provider';
import { EmbeddingMetadata } from '../interfaces/embedding-metadata.interface';

describe('SupabaseVectorRepository', () => {
  let repository: SupabaseVectorRepository;
  let mockSupabaseClient: any;

  beforeEach(async () => {
    mockSupabaseClient = {
      from: jest.fn().mockReturnThis(),
      upsert: jest.fn().mockResolvedValue({ error: null }),
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      single: jest.fn().mockResolvedValue({ data: null, error: null }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SupabaseVectorRepository,
        {
          provide: SUPABASE_CLIENT,
          useValue: mockSupabaseClient,
        },
      ],
    }).compile();

    repository = module.get<SupabaseVectorRepository>(SupabaseVectorRepository);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should save a vector for a chunkId via upsert on document_chunks', async () => {
    const chunkId = 'chunk-abc';
    const vector = [0.1, 0.2, 0.3];
    const metadata: EmbeddingMetadata = {
      documentId: 'doc-100',
      chunkIndex: 2,
      source: 'document',
      uploadedBy: 'user-42',
    };

    await repository.saveVector(chunkId, vector, metadata);

    expect(mockSupabaseClient.from).toHaveBeenCalledWith('document_chunks');
    expect(mockSupabaseClient.upsert).toHaveBeenCalledWith(
      {
        id: chunkId,
        embedding: vector,
        metadata: metadata,
      },
      { onConflict: 'id' },
    );
  });

  it('should throw an error if Supabase upsert fails', async () => {
    mockSupabaseClient.upsert.mockResolvedValueOnce({
      error: { message: 'Database constraint failure' },
    });

    await expect(
      repository.saveVector('chunk-err', [0.1]),
    ).rejects.toThrow('SupabaseVectorRepository.saveVector failed: Database constraint failure');
  });

  it('should save a batch of vectors', async () => {
    const items = [
      { chunkId: 'c1', vector: [0.1, 0.2] },
      { chunkId: 'c2', vector: [0.3, 0.4] },
    ];

    await repository.saveVectorBatch(items);

    expect(mockSupabaseClient.from).toHaveBeenCalledWith('document_chunks');
    expect(mockSupabaseClient.upsert).toHaveBeenCalledWith(
      [
        { id: 'c1', embedding: [0.1, 0.2] },
        { id: 'c2', embedding: [0.3, 0.4] },
      ],
      { onConflict: 'id' },
    );
  });

  it('should retrieve a vector item by chunkId', async () => {
    const mockData = {
      id: 'c1',
      embedding: [0.5, 0.5],
      metadata: { documentId: 'doc-1', chunkIndex: 0, source: 'document', uploadedBy: 'u1' },
    };
    mockSupabaseClient.single.mockResolvedValueOnce({ data: mockData, error: null });

    const result = await repository.getVectorByChunkId('c1');

    expect(mockSupabaseClient.from).toHaveBeenCalledWith('document_chunks');
    expect(mockSupabaseClient.eq).toHaveBeenCalledWith('id', 'c1');
    expect(result).toEqual({
      chunkId: 'c1',
      vector: [0.5, 0.5],
      metadata: mockData.metadata,
    });
  });
});
