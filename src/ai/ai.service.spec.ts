import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';
import { IAiProvider } from './providers/ai-provider.interface';
import { AiProcessingException } from './exceptions/ai.exception';

const mockAiProvider: jest.Mocked<IAiProvider> = {
  providerName: 'mock-provider',
  generateChatCompletion: jest.fn(),
  generateEmbeddings: jest.fn(),
};

describe('AiService', () => {
  let service: AiService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AiService,
        {
          provide: 'AI_PROVIDER',
          useValue: mockAiProvider,
        },
      ],
    }).compile();

    service = module.get<AiService>(AiService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should expose the provider name via getProviderName()', () => {
    expect(service.getProviderName()).toBe('mock-provider');
  });

  describe('generateText — success', () => {
    it('should return the response from the AI provider', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce(
        'There are 3 r\'s in strawberry.',
      );

      const result = await service.generateText(
        'How many r\'s are in strawberry?',
      );

      expect(result).toBe('There are 3 r\'s in strawberry.');
    });

    it('should call generateChatCompletion with the correct message shape including system prompt', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce('ok');

      await service.generateText('Hello, AI!');

      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledTimes(1);
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        '', // model resolved by provider
        [
          expect.objectContaining({ role: 'system' }), // Nigerian law system prompt
          { role: 'user', content: 'Hello, AI!' },
        ],
      );
    });
  });


  describe('generateText — 429 rate-limit', () => {
    it('should re-throw AiProcessingException when the provider returns 429', async () => {
      const rateLimitError = new AiProcessingException(
        'OpenRouter request failed: Rate limit exceeded (429)',
      );
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(
        rateLimitError,
      );

      await expect(service.generateText('trigger rate limit')).rejects.toThrow(
        AiProcessingException,
      );
    });

    it('should preserve the 429 error message', async () => {
      const rateLimitError = new AiProcessingException(
        'OpenRouter request failed: Rate limit exceeded (429)',
      );
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(
        rateLimitError,
      );

      await expect(service.generateText('trigger rate limit')).rejects.toThrow(
        'OpenRouter request failed: Rate limit exceeded (429)',
      );
    });
  });


  describe('generateText — timeout / unexpected errors', () => {
    it('should wrap a generic Error in AiProcessingException', async () => {
      const networkError = new Error('ETIMEDOUT: connection timed out');
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(networkError);

      await expect(service.generateText('heavy prompt')).rejects.toThrow(
        AiProcessingException,
      );
    });

    it('should include the original error message when wrapping', async () => {
      const networkError = new Error('ETIMEDOUT: connection timed out');
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(networkError);

      await expect(service.generateText('heavy prompt')).rejects.toThrow(
        'Failed to generate response: ETIMEDOUT: connection timed out',
      );
    });

    it('should call the provider exactly once even on error', async () => {
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(
        new Error('boom'),
      );

      await expect(service.generateText('test')).rejects.toThrow();
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledTimes(1);
    });
  });

  describe('generateChatWithHistory', () => {
    it('should pass full message history and prepend system prompt if not present', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce('AI reply');

      const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
        { role: 'user', content: 'What is CAMA?' },
        { role: 'assistant', content: 'CAMA stands for Companies and Allied Matters Act.' },
        { role: 'user', content: 'What about Section 18?' },
      ];

      const result = await service.generateChatWithHistory(messages, {
        model: 'google/gemini-flash-1.5',
      });

      expect(result).toBe('AI reply');
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        'google/gemini-flash-1.5',
        [
          expect.objectContaining({ role: 'system' }),
          ...messages,
        ],
        { temperature: undefined, maxTokens: undefined },
      );
    });

    it('should not duplicate system prompt if one is already present', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce('AI reply');

      const messages: Array<{ role: 'user' | 'assistant' | 'system'; content: string }> = [
        { role: 'system', content: 'Custom system prompt' },
        { role: 'user', content: 'Hello' },
      ];

      await service.generateChatWithHistory(messages);

      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        '',
        messages,
        { temperature: undefined, maxTokens: undefined },
      );
    });

    it('should throw AiProcessingException when provider throws', async () => {
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(
        new Error('API error'),
      );

      await expect(
        service.generateChatWithHistory([{ role: 'user', content: 'Hello' }]),
      ).rejects.toThrow(AiProcessingException);
    });
  });

  describe('generateSummary', () => {
    it('should call provider with summary prompt and return trimmed text', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce(
        '  Nigerian Company Registration Laws  \n',
      );

      const result = await service.generateSummary('A long query about registration');
      expect(result).toBe('Nigerian Company Registration Laws');
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        'anthropic/claude-haiku-3',
        expect.any(Array),
        { maxTokens: 60, temperature: 0.3 },
      );
    });

    it('should return fallback string if summary generation fails', async () => {
      mockAiProvider.generateChatCompletion.mockRejectedValueOnce(
        new Error('Model unavailable'),
      );

      const result = await service.generateSummary('Query');
      expect(result).toBe('Legal Research Session');
    });
  });
});

