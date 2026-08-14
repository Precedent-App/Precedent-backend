import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import {
  CreateConversationDto,
  RenameConversationDto,
  CreateMessageDto,
  ChatRequestDto,
  ConversationResponseDto,
  MessageResponseDto,
  ChatResponseDto,
} from './conversations.dto';

@ApiTags('Conversations')
@ApiBearerAuth()
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  // ─────────────────────────────────────────────────────────────────────────
  // Conversation CRUD
  // ─────────────────────────────────────────────────────────────────────────

  @Post()
  @ApiOperation({ summary: 'Create a new conversation session' })
  @ApiResponse({
    status: 201,
    description: 'Conversation created',
    type: ConversationResponseDto,
  })
  create(@Req() req: any, @Body() dto: CreateConversationDto) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List all conversations for the authenticated user',
  })
  @ApiResponse({
    status: 200,
    description: 'Conversations list',
    type: [ConversationResponseDto],
  })
  findAll(@Req() req: any) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single conversation by ID' })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({
    status: 200,
    type: ConversationResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a conversation' })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({ status: 200, type: ConversationResponseDto })
  rename(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: RenameConversationDto,
  ) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.rename(userId, id, dto.title);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Delete a conversation and all its messages' })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({ status: 200, description: 'Conversation deleted' })
  remove(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.remove(userId, id);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Message history
  // ─────────────────────────────────────────────────────────────────────────

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get full message history for a conversation' })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({
    status: 200,
    description: 'Ordered message history',
    type: [MessageResponseDto],
  })
  getMessages(@Req() req: any, @Param('id') id: string) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.getMessages(userId, id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Manually store a message in a conversation' })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({ status: 201, type: MessageResponseDto })
  addMessage(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: CreateMessageDto,
  ) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.addMessage(userId, id, dto);
  }

  // ─────────────────────────────────────────────────────────────────────────
  // Research Assistant — main chat endpoint
  // ─────────────────────────────────────────────────────────────────────────

  @Post(':id/chat')
  @ApiOperation({
    summary: 'Send a message to the AI research assistant',
    description:
      'Main back-and-forth chat endpoint. Retrieves relevant document context (RAG), ' +
      'builds conversation history, calls the AI, persists both turns, and returns the response. ' +
      'Set `useReasoningModel: true` for complex multi-part legal queries.',
  })
  @ApiParam({ name: 'id', description: 'Conversation UUID' })
  @ApiResponse({
    status: 201,
    description: 'AI response with metadata',
    type: ChatResponseDto,
  })
  @ApiResponse({ status: 404, description: 'Conversation not found' })
  @ApiResponse({ status: 403, description: 'Forbidden — not your conversation' })
  chat(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: ChatRequestDto,
  ) {
    const userId = req.user?.id ?? req.headers['x-user-id'];
    return this.conversationsService.chat(userId, id, dto);
  }
}
