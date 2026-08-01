import { Test, TestingModule } from '@nestjs/testing';
import { SummariesService } from './summaries.service';

describe('SummariesService', () => {
  let service: SummariesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SummariesService],
    }).compile();

    service = module.get<SummariesService>(SummariesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getSummary', () => {
    it('should return placeholder summary for document', async () => {
      const result = await service.getSummary('doc-100');

      expect(result).toContain('doc-100');
    });
  });

  describe('requestSummaryGeneration', () => {
    it('should initiate background summarization task', async () => {
      const result = await service.requestSummaryGeneration('doc-100');

      expect(result).toContain('doc-100');
    });
  });
});
