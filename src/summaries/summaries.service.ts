import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { SummaryJobData } from '../queue/types/queue-jobs.interface';

@Injectable()
export class SummariesService {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    @InjectQueue('summary') private readonly summaryQueue: Queue<SummaryJobData>,
  ) {}

  async getSummary(documentId: string) {
    const { data, error } = await this.supabase
      .from('summaries')
      .select('*')
      .eq('document_id', documentId)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error || !data) {
      throw new NotFoundException(
        `No summary found for document: ${documentId}`
      );
    }

    return data;
  }

  async requestSummaryGeneration(documentId: string) {
    await this.summaryQueue.add('generate-summary', { documentId });

    return {
      message: 'Summary generation started',
      documentId,
      status: 'PENDING',
    };
  }

  async saveSummary(summaryId: string, content: string) {
    const { error } = await this.supabase
      .from('summaries')
      .update({
        content,
        status: 'COMPLETED',
        updated_at: new Date().toISOString(),
      })
      .eq('id', summaryId);

    if (error) {
      throw new Error(`Failed to save summary: ${error.message}`);
    }
  }

  async saveSummaryForDocument(documentId: string, content: string) {
    const { data: existing } = await this.supabase
      .from('summaries')
      .select('id')
      .eq('document_id', documentId)
      .single();

    if (existing) {
      await this.saveSummary(existing.id, content);
    } else {
      const { error } = await this.supabase
        .from('summaries')
        .insert({
          document_id: documentId,
          content,
          status: 'COMPLETED',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        });

      if (error) {
        throw new Error(`Failed to save summary: ${error.message}`);
      }
    }
  }

  async getChunksForDocument(documentId: string): Promise<string[]> {
    const { data, error } = await this.supabase
      .from('document_chunks')
      .select('content')
      .eq('document_id', documentId)
      .order('chunk_index', { ascending: true });

    if (error || !data) {
      throw new NotFoundException(`No chunks found for document: ${documentId}`);
    }

    return data.map((chunk) => chunk.content);
  }
}