import { Module, forwardRef } from '@nestjs/common';
import { SummariesController } from './summaries.controller';
import { SummariesService } from './summaries.service';
import { SupabaseModule } from '../supabase/supabase.module';
import { QueueModule } from '../queue/queue.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    SupabaseModule,
    forwardRef(() => QueueModule),
    forwardRef(() => AiModule),
  ],
  controllers: [SummariesController],
  providers: [SummariesService],
  exports: [SummariesService],
})
export class SummariesModule {}