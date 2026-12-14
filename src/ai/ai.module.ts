import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { OpenRouterProvider } from './providers/openrouter.provider';
import { SupabaseModule } from '../supabase/supabase.module';

@Module({
  imports: [ConfigModule, SupabaseModule],
  controllers: [AiController],
  providers: [
    OpenRouterProvider,
    {
      provide: 'AI_PROVIDER',
      useClass: OpenRouterProvider,
    },
    AiService,
  ],
  exports: [AiService],
})
export class AiModule {}
