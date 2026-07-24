import { Test, TestingModule } from '@nestjs/testing';
import { AiService } from './ai.service';
import { IAiProvider } from './providers/ai-provider.interface';
import { AiProcessingException } from './exceptions/ai.exception';

const mockAiProvider: jest.Mocked<IAiProvider> = {
  providerName: 'mock-provider',
  generateChatCompletion: jest.fn(),
  generateEmbeddings: jest.fn(),
  healthCheck: jest.fn(),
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

    it('should send only user prompt when no system instruction is provided', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce('ok');

      await service.generateText('Hello, AI!');

      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledTimes(1);
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        undefined,
        [{ role: 'user', content: 'Hello, AI!' }],
      );
    });

    it('should include system prompt when systemInstruction is provided', async () => {
      mockAiProvider.generateChatCompletion.mockResolvedValueOnce('ok');

      await service.generateText('Hello, AI!', 'You are a legal assistant.');

      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledTimes(1);
      expect(mockAiProvider.generateChatCompletion).toHaveBeenCalledWith(
        undefined,
        [
          { role: 'system', content: 'You are a legal assistant.' },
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

  describe('checkHealth', () => {
    it('should return status ok when provider healthCheck succeeds', async () => {
      mockAiProvider.healthCheck.mockResolvedValueOnce({ ok: true });

      const health = await service.checkHealth();

      expect(health).toEqual({
        status: 'ok',
        provider: 'mock-provider',
        timestamp: expect.any(String),
      });
    });

    it('should return status error when provider healthCheck fails', async () => {
      mockAiProvider.healthCheck.mockResolvedValueOnce({
        ok: false,
        message: 'API key missing',
      });

      const health = await service.checkHealth();

      expect(health).toEqual({
        status: 'error',
        provider: 'mock-provider',
        timestamp: expect.any(String),
        details: 'API key missing',
      });
    });
  });
});

