import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  Req,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
} from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';
import {
  CreateConversationDto,
  RenameConversationDto,
  CreateMessageDto,
} from './conversations.dto';

@ApiTags('Client - Conversations')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new conversation' })
  @ApiResponse({ status: 201, description: 'Conversation created' })
  create(@Req() req: any, @Body() dto: CreateConversationDto) {
    const userId = req.user.id;
    return this.conversationsService.create(userId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List all conversations for the current user' })
  findAll(@Req() req: any) {
    const userId = req.user.id;
    return this.conversationsService.findAll(userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single conversation' })
  @ApiResponse({ status: 404, description: 'Not found' })
  findOne(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    return this.conversationsService.findOne(userId, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Rename a conversation' })
  rename(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: RenameConversationDto,
  ) {
    const userId = req.user.id;
    return this.conversationsService.rename(userId, id, dto.title);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a conversation' })
  remove(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    return this.conversationsService.remove(userId, id);
  }

  @Get(':id/messages')
  @ApiOperation({ summary: 'Get message history for a conversation' })
  getMessages(@Req() req: any, @Param('id') id: string) {
    const userId = req.user.id;
    return this.conversationsService.getMessages(userId, id);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Store a message in a conversation' })
  addMessage(
    @Req() req: any,
    @Param('id') id: string,
    @Body() dto: CreateMessageDto,
  ) {
    const userId = req.user.id;
    if (dto.role !== 'user') {
      throw new BadRequestException('Assistant messages are created by the chat service.');
    }
    return this.conversationsService.addMessage(userId, id, dto);
  }
}
