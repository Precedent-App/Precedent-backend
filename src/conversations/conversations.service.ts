import {
  Injectable,
  Logger,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseClient } from '@supabase/supabase-js';
import { Inject } from '@nestjs/common';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { AiService, ChatMessage } from '../ai/ai.service';
import { RetrievalService } from '../retrieval/retrieval.service';
import {
  CreateConversationDto,
  CreateMessageDto,
  ChatRequestDto,
} from './conversations.dto';

/** Maximum number of previous messages to include as conversation history. */
const MAX_HISTORY_TURNS = 10;

@Injectable()
export class ConversationsService {
  private readonly logger = new Logger(ConversationsService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly aiService: AiService,
    private readonly retrievalService: RetrievalService,
    private readonly configService: ConfigService,
  ) {}

  // ────────────────────────────────────────────────────────────────────────────
  // Conversation CRUD
  // ────────────────────────────────────────────────────────────────────────────

  /**
   * Create a new conversation for a user.
   * Auto-generates a title from the first message if none is provided.
   */
  async create(userId: string, dto: CreateConversationDto) {
    const title = dto.title?.trim() || 'New Conversation';

    const { data, error } = await this.supabase
      .from('conversations')
      .insert({ user_id: userId, title })
      .select()
      .single();

    if (error) {
      this.logger.error(`create conversation failed: ${error.message}`);
      throw new Error(`Failed to create conversation: ${error.message}`);
    }

    this.logger.log(`Conversation created — id: ${data.id}, user: ${userId}`);
    return this.mapConversation(data);
  }

  /** List all conversations for a user, newest first. */
  async findAll(userId: string) {
    const { data, error } = await this.supabase
      .from('conversations')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });

    if (error) {
      this.logger.error(`findAll conversations failed: ${error.message}`);
      throw new Error(`Failed to fetch conversations: ${error.message}`);
    }

    return (data ?? []).map(this.mapConversation);
  }

  /** Get a single conversation, asserting it belongs to the requesting user. */
  async findOne(userId: string, id: string) {
    const conversation = await this.assertOwnership(userId, id);
    return this.mapConversation(conversation);
  }

  /** Rename a conversation title. */
  async rename(userId: string, id: string, title: string) {
    await this.assertOwnership(userId, id);

    const { data, error } = await this.supabase
      .from('conversations')
      .update({ title: title.trim(), updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      this.logger.error(`rename conversation failed: ${error.message}`);
      throw new Error(`Failed to rename conversation: ${error.message}`);
    }

    return this.mapConversation(data);
  }

  /** Delete a conversation and all its messages (cascade handled by DB). */
  async remove(userId: string, id: string) {
    await this.assertOwnership(userId, id);

    const { error } = await this.supabase
      .from('conversations')
      .delete()
      .eq('id', id);

    if (error) {
      this.logger.error(`delete conversation failed: ${error.message}`);
      throw new Error(`Failed to delete conversation: ${error.message}`);
    }

    this.logger.log(`Conversation deleted — id: ${id}, user: ${userId}`);
    return { message: 'Conversation deleted successfully' };
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Message management
  // ────────────────────────────────────────────────────────────────────────────

  /** Fetch all messages in a conversation, oldest first. */
  async getMessages(userId: string, conversationId: string) {
    await this.assertOwnership(userId, conversationId);

    const { data, error } = await this.supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      this.logger.error(`getMessages failed: ${error.message}`);
      throw new Error(`Failed to fetch messages: ${error.message}`);
    }

    return (data ?? []).map(this.mapMessage);
  }

  /**
   * Directly insert a message into a conversation.
   * Used for manual message storage (not the AI chat flow).
   */
  async addMessage(
    userId: string,
    conversationId: string,
    dto: CreateMessageDto,
  ) {
    await this.assertOwnership(userId, conversationId);
    return this.persistMessage(conversationId, dto.role, dto.content);
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Research Assistant — main chat method
  // ────────────────────────────────────────────────────────────────────────────

  /**
   * Core research assistant chat method.
   *
   * Flow:
   * 1. Verify conversation belongs to user.
   * 2. Persist the incoming user message.
   * 3. Fetch recent history (last N turns) to provide conversation context.
   * 4. Retrieve relevant legal document chunks via RAG.
   * 5. Build a context-rich prompt: system → history → RAG context → user query.
   * 6. Route to the appropriate AI model (fast vs reasoning).
   * 7. Persist the assistant response.
   * 8. Auto-update conversation title on the first turn.
   * 9. Return the response with metadata.
   */
  async chat(userId: string, conversationId: string, dto: ChatRequestDto) {
    this.logger.log(
      `chat — user: ${userId}, conversation: ${conversationId}, query length: ${dto.query.length}`,
    );

    // 1. Ownership check
    await this.assertOwnership(userId, conversationId);

    // 2. Persist user message
    await this.persistMessage(conversationId, 'user', dto.query);

    // 3. Fetch recent history (excluding the message we just inserted)
    const recentMessages = await this.fetchRecentHistory(
      conversationId,
      MAX_HISTORY_TURNS,
    );

    // 4. Retrieve RAG context
    let retrievedChunks: string[] = [];
    try {
      retrievedChunks = await this.retrievalService.retrieveContext(
        dto.query,
        dto.documentIds,
      );
    } catch (err) {
      this.logger.warn(
        `RAG retrieval failed (non-fatal) — conversation: ${conversationId}: ${err.message}`,
      );
    }

    // 5. Build full message array for the AI
    const messages = this.buildPromptMessages(
      recentMessages,
      retrievedChunks,
      dto.query,
    );

    // 6. Pick model: reasoning vs fast chat
    const model = dto.useReasoningModel
      ? this.configService.get<string>('research.reasoningModel')!
      : this.configService.get<string>('research.chatModel')!;

    const aiResponse = await this.aiService.generateChatWithHistory(messages, {
      model,
    });

    // 7. Persist assistant response
    const assistantMessage = await this.persistMessage(
      conversationId,
      'assistant',
      aiResponse,
      model,
    );

    // 8. Auto-title the conversation on the first turn (only 1 user message so far)
    if (recentMessages.filter((m) => m.role === 'user').length === 0) {
      this.autoTitleConversation(conversationId, dto.query).catch((err) =>
        this.logger.warn(`Auto-title failed (non-fatal): ${err.message}`),
      );
    }

    // 9. Return
    return {
      reply: aiResponse,
      message: this.mapMessage(assistantMessage),
      modelUsed: model,
      retrievedChunks,
    };
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Private helpers
  // ────────────────────────────────────────────────────────────────────────────

  /**
   * Assert that the given conversation exists and belongs to the user.
   * Throws NotFoundException or ForbiddenException accordingly.
   */
  private async assertOwnership(userId: string, conversationId: string) {
    const { data, error } = await this.supabase
      .from('conversations')
      .select('*')
      .eq('id', conversationId)
      .maybeSingle();

    if (error) {
      this.logger.error(`assertOwnership query failed: ${error.message}`);
      throw new Error(error.message);
    }

    if (!data) {
      throw new NotFoundException(
        `Conversation ${conversationId} not found`,
      );
    }

    if (data.user_id !== userId) {
      throw new ForbiddenException(
        'You do not have access to this conversation',
      );
    }

    return data;
  }

  /**
   * Fetch the most recent N messages from a conversation, oldest first.
   * Used to build the rolling history window for the AI prompt.
   */
  private async fetchRecentHistory(
    conversationId: string,
    limit: number,
  ): Promise<Array<{ role: 'user' | 'assistant' | 'system'; content: string }>> {
    const { data, error } = await this.supabase
      .from('messages')
      .select('role, content')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      this.logger.error(`fetchRecentHistory failed: ${error.message}`);
      return [];
    }

    // Reverse to restore chronological order
    return (data ?? []).reverse() as Array<{
      role: 'user' | 'assistant' | 'system';
      content: string;
    }>;
  }

  /**
   * Build the ordered ChatMessage array for the AI.
   *
   * Structure:
   *   [history messages] → [RAG context injection] → [latest user query]
   *
   * The system prompt is NOT included here — AiService.generateChatWithHistory
   * automatically prepends it when no system message is present.
   *
   * We inject the RAG context as a system-style message immediately before
   * the user's query so it is always "fresh" and not mixed with old history.
   */
  private buildPromptMessages(
    history: Array<{ role: 'user' | 'assistant' | 'system'; content: string }>,
    contextChunks: string[],
    latestQuery: string,
  ): ChatMessage[] {
    const messages: ChatMessage[] = [...history];

    // Inject RAG context only if there are non-trivial chunks
    const hasContext =
      contextChunks.length > 0 &&
      contextChunks.some((c) => !c.includes('placeholder'));

    if (hasContext) {
      const contextBlock = contextChunks
        .map((chunk, i) => `[Document Excerpt ${i + 1}]\n${chunk}`)
        .join('\n\n');

      messages.push({
        role: 'system',
        content: `The following excerpts from legal documents are relevant to the user's query. Use them to ground your response:\n\n${contextBlock}`,
      });
    }

    // Add the latest user message
    messages.push({ role: 'user', content: latestQuery });

    return messages;
  }

  /**
   * Persist a single message to the messages table.
   * Returns the inserted record.
   */
  private async persistMessage(
    conversationId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    modelUsed?: string,
  ) {
    const { data, error } = await this.supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        role,
        content,
        model_used: modelUsed ?? null,
      })
      .select()
      .single();

    if (error) {
      this.logger.error(
        `persistMessage failed (role: ${role}): ${error.message}`,
      );
      throw new Error(`Failed to persist message: ${error.message}`);
    }

    // Bump conversation updated_at so "newest first" ordering is accurate
    await this.supabase
      .from('conversations')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    return data;
  }

  /**
   * Auto-generate a short title for a new conversation based on the first query.
   * Runs asynchronously and is non-fatal.
   */
  private async autoTitleConversation(
    conversationId: string,
    firstQuery: string,
  ) {
    const summaryModel = this.configService.get<string>(
      'research.summaryModel',
    )!;
    const title = await this.aiService.generateSummary(
      firstQuery,
      summaryModel,
    );

    await this.supabase
      .from('conversations')
      .update({ title, updated_at: new Date().toISOString() })
      .eq('id', conversationId);

    this.logger.log(
      `Auto-titled conversation ${conversationId}: "${title}"`,
    );
  }

  // ────────────────────────────────────────────────────────────────────────────
  // Data mappers (snake_case DB → camelCase API)
  // ────────────────────────────────────────────────────────────────────────────

  private mapConversation(raw: any) {
    return {
      id: raw.id,
      userId: raw.user_id,
      title: raw.title,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
    };
  }

  private mapMessage(raw: any) {
    return {
      id: raw.id,
      conversationId: raw.conversation_id,
      role: raw.role,
      content: raw.content,
      tokenCount: raw.token_count ?? null,
      modelUsed: raw.model_used ?? null,
      createdAt: raw.created_at,
    };
  }
}
