import { Injectable, Inject, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class SummariesService {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    @InjectQueue('summary') private readonly summaryQueue: Queue,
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
    // Check document exists and is processed
    const { data: doc, error } = await this.supabase
      .from('documents')
      .select('id, status')
      .eq('id', documentId)
      .single();

    if (error || !doc) {
      throw new NotFoundException(`Document not found: ${documentId}`);
    }

    // Create a pending summary record
    const { data: summary, error: insertError } = await this.supabase
      .from('summaries')
      .insert({
        document_id: documentId,
        content: '',
        status: 'PENDING',
      })
      .select()
      .single();

    if (insertError) {
      throw new Error(`Failed to create summary record: ${insertError.message}`);
    }

    // Add to queue
    await this.summaryQueue.add('generate-summary', {
      documentId,
      summaryId: summary.id,
    });

    return {
      message: 'Summary generation started',
      summaryId: summary.id,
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