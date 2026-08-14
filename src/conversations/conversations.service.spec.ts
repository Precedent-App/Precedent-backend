import { Test, TestingModule } from '@nestjs/testing';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConversationsService } from './conversations.service';
import { AiService } from '../ai/ai.service';
import { RetrievalService } from '../retrieval/retrieval.service';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { ChatRequestDto, CreateConversationDto, CreateMessageDto } from './conversations.dto';

// ─────────────────────────────────────────────────────────────────────────────
// Mock factories
// ─────────────────────────────────────────────────────────────────────────────

const makeConversation = (overrides = {}) => ({
  id: 'conv-uuid-1',
  user_id: 'user-uuid-1',
  title: 'Test Session',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  ...overrides,
});

const makeMessage = (overrides = {}) => ({
  id: 'msg-uuid-1',
  conversation_id: 'conv-uuid-1',
  role: 'user',
  content: 'Test message',
  token_count: null,
  model_used: null,
  created_at: '2026-01-01T00:00:00Z',
  ...overrides,
});

/** Build a chainable Supabase query mock. */
function buildSupabaseMock(resolvedValue: { data: any; error: any }) {
  const chain = {
    from: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    select: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue(resolvedValue),
    maybeSingle: jest.fn().mockResolvedValue(resolvedValue),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockResolvedValue(resolvedValue),
  };
  return chain;
}

// ─────────────────────────────────────────────────────────────────────────────
// Test suite
// ─────────────────────────────────────────────────────────────────────────────

describe('ConversationsService', () => {
  let service: ConversationsService;
  let supabase: any;
  let aiService: jest.Mocked<AiService>;
  let retrievalService: jest.Mocked<RetrievalService>;
  let configService: jest.Mocked<ConfigService>;

  const USER_ID = 'user-uuid-1';
  const CONV_ID = 'conv-uuid-1';

  beforeEach(async () => {
    supabase = {
      from: jest.fn(),
    };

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
        ConversationsService,
        { provide: SUPABASE_CLIENT, useValue: supabase },
        { provide: AiService, useValue: aiService },
        { provide: RetrievalService, useValue: retrievalService },
        { provide: ConfigService, useValue: configService },
      ],
    }).compile();

    service = module.get<ConversationsService>(ConversationsService);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // create()
  // ──────────────────────────────────────────────────────────────────────────

  describe('create()', () => {
    it('should create a conversation and return mapped data', async () => {
      const conv = makeConversation();
      const q = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      supabase.from.mockReturnValue(q);

      const dto: CreateConversationDto = { title: 'Test Session' };
      const result = await service.create(USER_ID, dto);

      expect(result.id).toBe(conv.id);
      expect(result.userId).toBe(USER_ID);
      expect(result.title).toBe('Test Session');
    });

    it('should use default title when none provided', async () => {
      const conv = makeConversation({ title: 'New Conversation' });
      const q = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      supabase.from.mockReturnValue(q);

      const result = await service.create(USER_ID, {});
      expect(result.title).toBe('New Conversation');
    });

    it('should throw when Supabase returns an error', async () => {
      const q = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: null, error: { message: 'DB error' } }),
      };
      supabase.from.mockReturnValue(q);

      await expect(service.create(USER_ID, {})).rejects.toThrow('Failed to create conversation');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // findAll()
  // ──────────────────────────────────────────────────────────────────────────

  describe('findAll()', () => {
    it('should return conversations mapped from DB rows', async () => {
      const conversations = [makeConversation(), makeConversation({ id: 'conv-2' })];
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: conversations, error: null }),
      };
      supabase.from.mockReturnValue(q);

      const result = await service.findAll(USER_ID);
      expect(result).toHaveLength(2);
      expect(result[0].userId).toBe(USER_ID);
    });

    it('should return empty array when no conversations exist', async () => {
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockResolvedValue({ data: [], error: null }),
      };
      supabase.from.mockReturnValue(q);

      const result = await service.findAll(USER_ID);
      expect(result).toEqual([]);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // findOne()
  // ──────────────────────────────────────────────────────────────────────────

  describe('findOne()', () => {
    it('should return the conversation for the owning user', async () => {
      const conv = makeConversation();
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      supabase.from.mockReturnValue(q);

      const result = await service.findOne(USER_ID, CONV_ID);
      expect(result.id).toBe(CONV_ID);
    });

    it('should throw NotFoundException when conversation does not exist', async () => {
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
      };
      supabase.from.mockReturnValue(q);

      await expect(service.findOne(USER_ID, CONV_ID)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException when conversation belongs to a different user', async () => {
      const conv = makeConversation({ user_id: 'other-user-id' });
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      supabase.from.mockReturnValue(q);

      await expect(service.findOne(USER_ID, CONV_ID)).rejects.toThrow(ForbiddenException);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // rename()
  // ──────────────────────────────────────────────────────────────────────────

  describe('rename()', () => {
    it('should update the title and return the renamed conversation', async () => {
      const original = makeConversation();
      const renamed = makeConversation({ title: 'Renamed' });

      // First call: assertOwnership
      const ownershipQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: original, error: null }),
      };
      // Second call: update
      const updateQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: renamed, error: null }),
      };

      supabase.from
        .mockReturnValueOnce(ownershipQuery)
        .mockReturnValueOnce(updateQuery);

      const result = await service.rename(USER_ID, CONV_ID, 'Renamed');
      expect(result.title).toBe('Renamed');
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // remove()
  // ──────────────────────────────────────────────────────────────────────────

  describe('remove()', () => {
    it('should delete the conversation and return a success message', async () => {
      const conv = makeConversation();
      const ownershipQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      const deleteQuery = {
        delete: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null }),
      };

      supabase.from
        .mockReturnValueOnce(ownershipQuery)
        .mockReturnValueOnce(deleteQuery);

      const result = await service.remove(USER_ID, CONV_ID);
      expect(result.message).toMatch(/deleted/i);
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // chat()
  // ──────────────────────────────────────────────────────────────────────────

  describe('chat()', () => {
    const chatDto: ChatRequestDto = {
      query: 'What is the limitation period under Nigerian law?',
    };

    function setupChatMocks(options: {
      existingMessages?: any[];
      aiResponse?: string;
    }) {
      const conv = makeConversation();
      const userMsg = makeMessage({ role: 'user', content: chatDto.query });
      const assistantMsg = makeMessage({
        role: 'assistant',
        content: options.aiResponse ?? 'The limitation period is 6 years.',
        model_used: 'google/gemini-flash-1.5',
      });

      // assertOwnership
      const ownershipQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };

      // Insert user message
      const insertUserQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: userMsg, error: null }),
      };

      // Fetch history
      const historyQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        order: jest.fn().mockReturnThis(),
        limit: jest.fn().mockResolvedValue({
          data: options.existingMessages ?? [],
          error: null,
        }),
      };

      // Insert assistant message
      const insertAssistantQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: assistantMsg, error: null }),
      };

      // Bump updated_at (called after each insert)
      const updateQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null }),
      };

      supabase.from
        .mockReturnValueOnce(ownershipQuery)   // assertOwnership
        .mockReturnValueOnce(insertUserQuery)   // persistMessage (user)
        .mockReturnValueOnce(updateQuery)       // bump updated_at
        .mockReturnValueOnce(historyQuery)      // fetchRecentHistory
        .mockReturnValueOnce(insertAssistantQuery) // persistMessage (assistant)
        .mockReturnValueOnce(updateQuery);      // bump updated_at

      retrievalService.retrieveContext.mockResolvedValue([]);
      aiService.generateChatWithHistory.mockResolvedValue(
        options.aiResponse ?? 'The limitation period is 6 years.',
      );
      aiService.generateSummary.mockResolvedValue('Nigerian Limitation Period');
    }

    it('should return an AI reply and persist both turns', async () => {
      setupChatMocks({ aiResponse: 'The limitation period is 6 years.' });

      const result = await service.chat(USER_ID, CONV_ID, chatDto);

      expect(result.reply).toBe('The limitation period is 6 years.');
      expect(result.modelUsed).toBe('google/gemini-flash-1.5');
      expect(aiService.generateChatWithHistory).toHaveBeenCalledTimes(1);
    });

    it('should use the reasoning model when useReasoningModel is true', async () => {
      setupChatMocks({});

      const dto: ChatRequestDto = { ...chatDto, useReasoningModel: true };
      const result = await service.chat(USER_ID, CONV_ID, dto);

      expect(aiService.generateChatWithHistory).toHaveBeenCalledWith(
        expect.any(Array),
        { model: 'deepseek/deepseek-chat' },
      );
      expect(result.modelUsed).toBe('deepseek/deepseek-chat');
    });

    it('should continue even if RAG retrieval fails', async () => {
      setupChatMocks({});
      retrievalService.retrieveContext.mockRejectedValue(
        new Error('Vector DB unavailable'),
      );

      const result = await service.chat(USER_ID, CONV_ID, chatDto);
      // Should still get an AI response
      expect(result.reply).toBeDefined();
      expect(result.retrievedChunks).toEqual([]);
    });

    it('should throw NotFoundException for unknown conversation', async () => {
      const q = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
      };
      supabase.from.mockReturnValue(q);

      await expect(service.chat(USER_ID, 'bad-id', chatDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // addMessage()
  // ──────────────────────────────────────────────────────────────────────────

  describe('addMessage()', () => {
    it('should persist a message and return it mapped', async () => {
      const conv = makeConversation();
      const msg = makeMessage();

      const ownershipQuery = {
        select: jest.fn().mockReturnThis(),
        eq: jest.fn().mockReturnThis(),
        maybeSingle: jest.fn().mockResolvedValue({ data: conv, error: null }),
      };
      const insertQuery = {
        insert: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        single: jest.fn().mockResolvedValue({ data: msg, error: null }),
      };
      const updateQuery = {
        update: jest.fn().mockReturnThis(),
        eq: jest.fn().mockResolvedValue({ error: null }),
      };

      supabase.from
        .mockReturnValueOnce(ownershipQuery)
        .mockReturnValueOnce(insertQuery)
        .mockReturnValueOnce(updateQuery);

      const dto: CreateMessageDto = { content: 'Test message', role: 'user' };
      const result = await service.addMessage(USER_ID, CONV_ID, dto);

      expect(result.content).toBe('Test message');
      expect(result.role).toBe('user');
    });
  });
});
