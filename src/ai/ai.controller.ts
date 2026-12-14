import {
  Controller,
  Post,
  Get,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { AiService } from './ai.service';
import { ChatRequestDto } from './dto/chat.dto';
import { ChatResponseDto } from './dto/chat-response.dto';
import { PRECEDENT_LEGAL_PROMPT } from './prompts/precedent-legal.prompt';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Internal - AI Provider')
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('chat')
  @UseGuards(SupabaseAuthGuard)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Generate an AI response based on a prompt' })
  @ApiBody({ type: ChatRequestDto })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'AI response successfully generated.',
    type: ChatResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.INTERNAL_SERVER_ERROR,
    description: 'Internal server error during AI processing.',
  })
  async chat(@Body() chatRequestDto: ChatRequestDto): Promise<ChatResponseDto> {
    const response = await this.aiService.generateText(
      chatRequestDto.prompt,
      PRECEDENT_LEGAL_PROMPT,
    );
    return { response };
  }

  @Get('health')
  @ApiOperation({
    summary: 'Check liveness of the AI provider',
    description:
      'Returns the name of the active AI provider and its current status. ' +
      'Use this for service-mesh liveness probes or monitoring dashboards.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'AI provider is reachable and configured.',
    schema: {
      example: {
        status: 'ok',
        provider: 'openrouter',
        timestamp: '2024-01-01T00:00:00.000Z',
      },
    },
  })
  async getHealth(): Promise<Record<string, string>> {
    return await this.aiService.checkHealth();
  }
}

