import { Controller, Get, Post, Param, Body, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { ChatService } from './chat.service';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Chat')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('chat')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post(':id/message')
  @ApiOperation({ summary: 'Send a user prompt to a chat conversation' })
  @ApiResponse({ status: 200, description: 'Message processed successfully.' })
  async sendMessage(
    @Req() req: any,
    @Param('id') conversationId: string,
    @Body('message') message: string,
  ): Promise<string> {
    return this.chatService.sendMessage(req.user.id, conversationId, message);
  }

  @Get(':id/history')
  @ApiOperation({ summary: 'Fetch message history for a chat conversation' })
  @ApiResponse({ status: 200, description: 'Chat history retrieved successfully.' })
  async getHistory(@Req() req: any, @Param('id') conversationId: string): Promise<any[]> {
    return this.chatService.getHistory(req.user.id, conversationId);
  }
}
