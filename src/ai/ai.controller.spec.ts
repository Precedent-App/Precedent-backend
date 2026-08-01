import { Test, TestingModule } from '@nestjs/testing';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { PRECEDENT_LEGAL_PROMPT } from './prompts/precedent-legal.prompt';

describe('AiController', () => {
  let controller: AiController;
  let service: AiService;

  const mockAiService = {
    generateText: jest.fn().mockResolvedValue('AI generated legal response'),
    checkHealth: jest.fn().mockResolvedValue({
      status: 'ok',
      provider: 'mock-provider',
      timestamp: '2026-08-01T00:00:00.000Z',
    }),
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiController],
      providers: [
        {
          provide: AiService,
          useValue: mockAiService,
        },
      ],
    }).compile();

    controller = module.get<AiController>(AiController);
    service = module.get<AiService>(AiService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('chat', () => {
    it('should call aiService.generateText with prompt and PRECEDENT_LEGAL_PROMPT', async () => {
      const result = await controller.chat({ prompt: 'What is summary judgment?' });

      expect(service.generateText).toHaveBeenCalledWith(
        'What is summary judgment?',
        PRECEDENT_LEGAL_PROMPT,
      );
      expect(result).toEqual({ response: 'AI generated legal response' });
    });
  });

  describe('getHealth', () => {
    it('should return health status from aiService.checkHealth', async () => {
      const result = await controller.getHealth();

      expect(service.checkHealth).toHaveBeenCalled();
      expect(result).toEqual({
        status: 'ok',
        provider: 'mock-provider',
        timestamp: '2026-08-01T00:00:00.000Z',
      });
    });
  });
});
