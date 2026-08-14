import { Body, Controller, Post, Req } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { ResearchAssistantService } from './research-assistant.service';
import {
  ResearchQueryDto,
  ResearchResponseDto,
} from './dto/research-query.dto';

@ApiTags('Research Assistant')
@ApiBearerAuth()
@Controller('research')
export class ResearchAssistantController {
  constructor(
    private readonly researchAssistantService: ResearchAssistantService,
  ) {}

  /**
   * One-shot legal research endpoint.
   *
   * No conversation thread needed — send a query and get a grounded, cited
   * legal answer powered by Nigerian legal document RAG + AI.
   */
  @Post()
  @ApiOperation({
    summary: 'One-shot legal research query',
    description:
      'Stateless research endpoint. Retrieves relevant legal document context, ' +
      'routes to the appropriate AI model (fast vs reasoning), and returns a ' +
      'grounded Nigerian legal answer. No conversation session required. ' +
      'For multi-turn conversation, use POST /conversations/:id/chat instead.',
  })
  @ApiResponse({
    status: 201,
    description: 'Grounded legal research answer',
    type: ResearchResponseDto,
  })
  conductResearch(@Req() _req: any, @Body() dto: ResearchQueryDto) {
    return this.researchAssistantService.conductResearch(dto);
  }
}
