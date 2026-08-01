import { Test, TestingModule } from '@nestjs/testing';
import { SummariesController } from './summaries.controller';
import { SummariesService } from './summaries.service';

describe('SummariesController', () => {
  let controller: SummariesController;
  let service: SummariesService;

  const mockSummariesService = {
    getSummary: jest.fn().mockResolvedValue('Summary of document'),
    requestSummaryGeneration: jest.fn().mockResolvedValue('Summary generation requested'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [SummariesController],
      providers: [
        {
          provide: SummariesService,
          useValue: mockSummariesService,
        },
      ],
    }).compile();

    controller = module.get<SummariesController>(SummariesController);
    service = module.get<SummariesService>(SummariesService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getSummary', () => {
    it('should delegate getSummary call to summariesService', async () => {
      const result = await controller.getSummary('doc-100');

      expect(service.getSummary).toHaveBeenCalledWith('doc-100');
      expect(result).toBe('Summary of document');
    });
  });

  describe('generateSummary', () => {
    it('should delegate generateSummary call to summariesService', async () => {
      const result = await controller.generateSummary('doc-100');

      expect(service.requestSummaryGeneration).toHaveBeenCalledWith('doc-100');
      expect(result).toBe('Summary generation requested');
    });
  });
});
