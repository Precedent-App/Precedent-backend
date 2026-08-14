import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { ResearchAssistantService } from './research-assistant.service';
import { AiService } from '../ai/ai.service';
import { RetrievalService } from '../retrieval/retrieval.service';
import { ResearchQueryDto } from './dto/research-query.dto';

// ─────────────────────────────────────────────────────────────────────────────
// Test suite
// ─────────────────────────────────────────────────────────────────────────────

describe('ResearchAssistantService', () => {
  let service: ResearchAssistantService;
  let aiService: jest.Mocked<AiService>;
  let retrievalService: jest.Mocked<RetrievalService>;
  let configService: jest.Mocked<ConfigService>;

  beforeEach(async () => {
    aiService = {
      generateChatWithHistory: jest.fn(),
      generateSummary: jest.fn(),
      generateText: jest.fn(),
      getProviderName: jest.fn(),
    } as any;

    retrievalService = {
      retrieveContext: jest.fn(),
      indexDocumentChunks: jest.fn(),
    } as any;

    configService = {
      get: jest.fn((key: string) => {
        const map: Record<string, string> = {
          'research.chatModel': 'google/gemini-flash-1.5',
          'research.reasoningModel': 'deepseek/deepseek-chat',
          'research.summaryModel': 'anthropic/claude-haiku-3',
        };
        return map[key];
      }),
    } as any;

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ResearchAssistantService,
        { provide: AiService, useValue: aiService },
        { provide: RetrievalService, useValue: retrievalService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<ResearchAssistantService>(ResearchAssistantService);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // conductResearch()
  // ──────────────────────────────────────────────────────────────────────────

  describe('conductResearch()', () => {
    const baseDto: ResearchQueryDto = {
      query: 'What is the limitation period for civil suits in Nigeria?',
    };

    beforeEach(() => {
      retrievalService.retrieveContext.mockResolvedValue([]);
      aiService.generateChatWithHistory.mockResolvedValue(
        'The Limitation Act 1966 prescribes a 6-year period for contract actions.',
      );
      aiService.generateSummary.mockResolvedValue('Nigerian Limitation Period');
    });

    it('should return answer, modelUsed, retrievedChunks, and queryTitle', async () => {
      const result = await service.conductResearch(baseDto);

      expect(result.answer).toBeTruthy();
      expect(result.modelUsed).toBeDefined();
      expect(Array.isArray(result.retrievedChunks)).toBe(true);
      expect(result.queryTitle).toBeDefined();
    });

    it('should call retrievalService with the query', async () => {
      await service.conductResearch(baseDto);
      expect(retrievalService.retrieveContext).toHaveBeenCalledWith(
        baseDto.query,
        undefined,
      );
    });

    it('should pass documentIds to retrievalService when provided', async () => {
      const dto: ResearchQueryDto = {
        ...baseDto,
        documentIds: ['uuid-doc-1'],
      };
      await service.conductResearch(dto);
      expect(retrievalService.retrieveContext).toHaveBeenCalledWith(
        dto.query,
        ['uuid-doc-1'],
      );
    });

    it('should still return a response when RAG retrieval fails', async () => {
      retrievalService.retrieveContext.mockRejectedValue(
        new Error('Vector DB down'),
      );
      const result = await service.conductResearch(baseDto);
      expect(result.answer).toBeTruthy();
      expect(result.retrievedChunks).toEqual([]);
    });

    it('should use fallback title when generateSummary fails', async () => {
      aiService.generateSummary.mockRejectedValue(new Error('Summary failed'));
      const result = await service.conductResearch(baseDto);
      expect(result.queryTitle).toBe('Legal Research Query');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // selectModel()
  // ──────────────────────────────────────────────────────────────────────────

  describe('selectModel()', () => {
    it('should return the reasoning model when forceReasoning is true', () => {
      const model = service.selectModel('simple query', true);
      expect(model).toBe('deepseek/deepseek-chat');
    });

    it('should return the chat model for simple queries', () => {
      const model = service.selectModel(
        'What is a contract under Nigerian law?',
      );
      expect(model).toBe('google/gemini-flash-1.5');
    });

    it('should return the reasoning model for queries containing "compare"', () => {
      const model = service.selectModel(
        'Compare the Criminal Code with the Penal Code in Nigeria',
      );
      expect(model).toBe('deepseek/deepseek-chat');
    });

    it('should return the reasoning model for queries containing "constitutional"', () => {
      const model = service.selectModel(
        'What are the constitutional provisions for fundamental rights?',
      );
      expect(model).toBe('deepseek/deepseek-chat');
    });

    it('should return the reasoning model for queries containing "analyse"', () => {
      const model = service.selectModel(
        'Analyse the doctrine of locus standi in Nigerian courts.',
      );
      expect(model).toBe('deepseek/deepseek-chat');
    });

    it('should return the reasoning model for queries with "vs"', () => {
      const model = service.selectModel('Customary law vs Statutory law in Lagos');
      expect(model).toBe('deepseek/deepseek-chat');
    });

    it('should return the chat model for queries that have no complexity signals', () => {
      const model = service.selectModel(
        'What documents do I need to register a company?',
      );
      expect(model).toBe('google/gemini-flash-1.5');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // buildResearchPrompt()
  // ──────────────────────────────────────────────────────────────────────────

  describe('buildResearchPrompt()', () => {
    it('should return only a user message when no real context chunks provided', () => {
      const messages = service.buildResearchPrompt('What is CAMA?', []);
      expect(messages).toHaveLength(1);
      expect(messages[0].role).toBe('user');
      expect(messages[0].content).toBe('What is CAMA?');
    });

    it('should inject a system context message when real chunks are provided', () => {
      const chunks = [
        'Section 18 of CAMA governs the registration of companies.',
        'The Companies and Allied Matters Act (CAMA) 2020 replaced the 1990 Act.',
      ];
      const messages = service.buildResearchPrompt('Explain CAMA 2020', chunks);

      expect(messages).toHaveLength(2);
      expect(messages[0].role).toBe('system');
      expect(messages[0].content).toContain('Excerpt 1');
      expect(messages[1].role).toBe('user');
    });

    it('should NOT inject a context message for placeholder chunks', () => {
      const chunks = [
        'RetrievalService.retrieveContext placeholder for query: "test"',
      ];
      const messages = service.buildResearchPrompt('test query', chunks);
      // Only user message — no context injection for placeholders
      expect(messages).toHaveLength(1);
      expect(messages[0].role).toBe('user');
    });

    it('should include all excerpt numbers in the context block', () => {
      const chunks = ['First excerpt', 'Second excerpt', 'Third excerpt'];
      const messages = service.buildResearchPrompt('question', chunks);
      const systemContent = messages[0].content;

      expect(systemContent).toContain('Excerpt 1');
      expect(systemContent).toContain('Excerpt 2');
      expect(systemContent).toContain('Excerpt 3');
    });
  });
});
