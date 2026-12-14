import { Injectable } from '@nestjs/common';
import { AiService } from '../ai/ai.service';
import { ConversationsService } from '../conversations/conversations.service';
import { RetrievalService } from '../retrieval/retrieval.service';
import { PRECEDENT_LEGAL_PROMPT } from '../ai/prompts/precedent-legal.prompt';

@Injectable()
export class ChatService {
  constructor(
    private readonly aiService: AiService,
    private readonly conversationsService: ConversationsService,
    private readonly retrievalService: RetrievalService,
  ) {}

  async sendMessage(userId: string, conversationId: string, message: string): Promise<string> {
    await this.conversationsService.findOne(userId, conversationId);
    await this.conversationsService.addMessage(userId, conversationId, { role: 'user', content: message });
    const matches = await this.retrievalService.retrieveForUser(userId, message, { topK: 5 });
    const context = matches.map((match, index) => `[${index + 1}] ${match.content}`).join('\n\n');
    const prompt = [
      PRECEDENT_LEGAL_PROMPT,
      context ? `Relevant passages from the user's documents:\n${context}` : 'No relevant passages were found in the user\'s uploaded documents.',
      `Research question:\n${message}`,
      'When using a passage, cite it by its bracketed number. Do not claim a passage supports a point unless it says so.',
    ].join('\n\n');
    const answer = await this.aiService.generateText(prompt, 'You are a careful Nigerian legal research assistant.');
    await this.conversationsService.addMessage(userId, conversationId, { role: 'assistant', content: answer });
    return answer;
  }

  async getHistory(userId: string, conversationId: string): Promise<any[]> {
    return this.conversationsService.getMessages(userId, conversationId);
  }
}
