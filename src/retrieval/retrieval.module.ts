import { Module } from '@nestjs/common';
import { RetrievalService } from './retrieval.service';
import { RetrievalController } from './retrieval.controller';
import { EmbeddingsModule } from '../embeddings/embeddings.module';
import { SupabaseModule } from '../supabase/supabase.module';
import { VectorSearchRepository } from './repositories/vector-search.repository';

@Module({
  imports: [EmbeddingsModule, SupabaseModule],
  controllers: [RetrievalController],
  providers: [RetrievalService, VectorSearchRepository],
  exports: [RetrievalService, VectorSearchRepository],
})
export class RetrievalModule {}
