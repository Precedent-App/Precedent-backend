import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { OpenRouter } from '@openrouter/sdk';
import { AiProcessingException } from './exceptions/ai.exception';

@Injectable()
export class AiService {
  private readonly openrouter: OpenRouter;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('OPENROUTER_API_KEY');
    this.model = this.configService.get<string>('AI_MODEL') || '';
    if (!apiKey || !this.model) {
      throw new Error('OPENROUTER_API_KEY or AI_MODEL is not defined');
    }
    this.openrouter = new OpenRouter({ apiKey });
  }

  async generateText(prompt: string): Promise<string> {
    console.log(`[AiService] Generating text for prompt: "${prompt}"`);
    console.log(`[AiService] Using model: ${this.model}`);
    
    try {
      const stream = await this.openrouter.chat.send({
        chatRequest: {
          model: this.model || '',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          stream: true,
        },
      });

      console.log(`[AiService] Stream started successfully.`);

      let response = '';
      for await (const chunk of stream as any) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          response += content;
          console.log(`[AiService] Received chunk:`, content);
        }
      }

      console.log(`[AiService] Final constructed response:`, response);
      return response;
    } catch (error) {
      console.error(`[AiService] Error during AI generation:`, error);
      throw new AiProcessingException(`Failed to generate response: ${error.message}`);
    }
  }
}
