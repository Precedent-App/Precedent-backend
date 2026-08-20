import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';

@ApiTags('Client - Chat')
@ApiBearerAuth()
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post(':id/message')
  @ApiOperation({ summary: 'Send a user prompt to a chat conversation' })
  @ApiResponse({ status: 200, description: 'Message processed successfully.' })
  async sendMessage(
    @Param('id') conversationId: string,
    @Body('message') message: string,
  ): Promise<string> {
    return this.chatService.sendMessage(conversationId, message);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Fetch message history for a chat conversation' })
  @ApiResponse({ status: 200, description: 'Chat history retrieved successfully.' })
  async getHistory(@Param('id') conversationId: string): Promise<string[]> {
    return this.chatService.getHistory(conversationId);
  }
}
