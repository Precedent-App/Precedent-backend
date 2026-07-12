import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ChatService } from './chat.service';

/**
 * ChatController
 * 
 * Future responsibilities:
 * - Expose endpoints for starting conversations, sending messages, and listing chat histories.
 * - Format outgoing messages, including citations/sources and confidence scores.
 * - Support server-sent events (SSE) or WebSockets for streaming token responses.
 */
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post(':id/message')
  async sendMessage(
    @Param('id') conversationId: string,
    @Body('message') message: string,
  ): Promise<string> {
    return this.chatService.sendMessage(conversationId, message);
  }

  @Get(':id/history')
  async getHistory(@Param('id') conversationId: string): Promise<string[]> {
    return this.chatService.getHistory(conversationId);
  }
}
