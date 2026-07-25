import { Module } from '@nestjs/common';
import { EmbeddingService } from './embeddings.service';
import { AiModule } from '../ai/ai.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { VECTOR_REPOSITORY } from './storage/vector-repository.interface';
import { SupabaseVectorRepository } from './storage/supabase-vector.repository';

@Module({
  imports: [AiModule, SupabaseModule],
  providers: [
    EmbeddingService,
    {
      provide: VECTOR_REPOSITORY,
      useClass: SupabaseVectorRepository,
    },
  ],
  exports: [EmbeddingService, VECTOR_REPOSITORY],
})
export class EmbeddingsModule {}
