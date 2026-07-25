import { Injectable, Logger } from '@nestjs/common';
import { AiService } from '../ai/ai.service';

export interface EmbeddingOptions {
  model?: string;
}

export interface BatchEmbeddingOptions extends EmbeddingOptions {
  batchSize?: number;
}

/**
 * EmbeddingService
 *
 * Responsibilities:
 * - Pure text-to-vector embedding generation.
 * - Batch embedding generation for array of text inputs.
 * - Exponential backoff retry logic for transient API and network failures.
 * - Zero awareness of document formats, PDFs, or vector persistence.
 */
@Injectable()
export class EmbeddingService {
  private readonly logger = new Logger(EmbeddingService.name);
  private readonly defaultBatchSize = 20;
  private readonly maxRetries = 3;
  private readonly initialRetryDelayMs = 500;

  constructor(private readonly aiService: AiService) {}

  /**
   * Generate vector embedding for a single text string.
   * Retries automatically on transient API failures with exponential backoff.
   *
   * @param text Input text string (e.g. a document chunk)
   * @param options Configuration options (model)
   * @returns Array of float numbers representing the vector embedding
   */
  async generateEmbedding(
    text: string,
    options?: EmbeddingOptions,
  ): Promise<number[]> {
    if (!text || text.trim() === '') {
      throw new Error('EmbeddingService.generateEmbedding: input text cannot be empty.');
    }

    const startTime = Date.now();
    this.logger.log(
      `generateEmbedding called — text length: ${text.length} chars, model: "${options?.model ?? 'default'}"`,
    );

    const vectors = await this.retryWithBackoff(async () => {
      return await this.aiService.generateEmbeddings([text], options?.model);
    });

    if (!vectors || vectors.length === 0 || !vectors[0]) {
      throw new Error('EmbeddingService.generateEmbedding: received empty vector response from AI provider.');
    }

    const durationMs = Date.now() - startTime;
    this.logger.log(
      `generateEmbedding finished — dimensions: ${vectors[0].length}, duration: ${durationMs}ms`,
    );

    return vectors[0];
  }

  /**
   * Generate vector embeddings for a batch of text strings.
   * Automatically splits inputs into sub-batches and handles retries.
   *
   * @param texts Array of text strings
   * @param options Configuration options (model, batchSize)
   * @returns Array of vector arrays corresponding to input text order
   */
  async generateBatchEmbeddings(
    texts: string[],
    options?: BatchEmbeddingOptions,
  ): Promise<number[][]> {
    if (!texts || texts.length === 0) {
      return [];
    }

    const batchSize = options?.batchSize ?? this.defaultBatchSize;
    const startTime = Date.now();
    this.logger.log(
      `generateBatchEmbeddings called — total items: ${texts.length}, batch size: ${batchSize}`,
    );

    const results: number[][] = new Array(texts.length);
    const subBatches: Array<{ startIndex: number; items: string[] }> = [];

    for (let i = 0; i < texts.length; i += batchSize) {
      subBatches.push({
        startIndex: i,
        items: texts.slice(i, i + batchSize),
      });
    }

    for (const batch of subBatches) {
      const batchVectors = await this.retryWithBackoff(async () => {
        return await this.aiService.generateEmbeddings(batch.items, options?.model);
      });

      for (let j = 0; j < batchVectors.length; j++) {
        results[batch.startIndex + j] = batchVectors[j];
      }
    }

    const durationMs = Date.now() - startTime;
    this.logger.log(
      `generateBatchEmbeddings finished — processed ${texts.length} vectors in ${durationMs}ms`,
    );

    return results;
  }

  /**
   * Helper method to retry an async operation with exponential backoff and jitter.
   */
  private async retryWithBackoff<T>(
    operation: () => Promise<T>,
    retries = this.maxRetries,
    delayMs = this.initialRetryDelayMs,
  ): Promise<T> {
    let lastError: any;

    for (let attempt = 1; attempt <= retries + 1; attempt++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error;

        if (attempt > retries) {
          this.logger.error(
            `Operation failed after ${attempt} attempts: ${error.message}`,
            error.stack,
          );
          break;
        }

        const backoffDelay = delayMs * Math.pow(2, attempt - 1) + Math.random() * 100;
        this.logger.warn(
          `Attempt ${attempt} failed (${error.message}). Retrying in ${Math.round(backoffDelay)}ms...`,
        );

        await new Promise((resolve) => setTimeout(resolve, backoffDelay));
      }
    }

    throw lastError;
  }
}
