import { Injectable, Inject, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.provider';
import { StorageBucket } from './enums/storage-bucket.enum';
import { StorageException } from './exceptions/storage.exception';
import { randomUUID } from 'crypto';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Upload a file buffer to the specified Supabase Storage bucket.
   */
  async upload(
    bucket: StorageBucket,
    path: string,
    file: Buffer,
    mimeType: string,
  ): Promise<string> {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .upload(path, file, {
          contentType: mimeType,
          upsert: true,
        });

      if (error) {
        this.logger.error(
          `Failed to upload file to path "${path}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to upload file to path "${path}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }

      if (!data) {
        throw new StorageException(
          `Failed to upload file to path "${path}" in bucket "${bucket}": No data returned`,
        );
      }

      return data.path;
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error uploading file to path "${path}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error uploading file to path "${path}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Download a file from the specified Supabase Storage bucket as a Buffer.
   */
  async download(bucket: StorageBucket, path: string): Promise<Buffer> {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .download(path);

      if (error) {
        this.logger.error(
          `Failed to download file from path "${path}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to download file from path "${path}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }

      if (!data) {
        throw new StorageException(
          `Failed to download file from path "${path}" in bucket "${bucket}": No data returned`,
        );
      }

      const arrayBuffer = await data.arrayBuffer();
      return Buffer.from(arrayBuffer);
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error downloading file from path "${path}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error downloading file from path "${path}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Delete a file from the specified Supabase Storage bucket.
   */
  async delete(bucket: StorageBucket, path: string): Promise<void> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .remove([path]);

      if (error) {
        this.logger.error(
          `Failed to delete file from path "${path}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to delete file from path "${path}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error deleting file from path "${path}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error deleting file from path "${path}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Check if a file exists at the specified path in the Supabase Storage bucket.
   */
  async exists(bucket: StorageBucket, path: string): Promise<boolean> {
    try {
      const parentDir = path.includes('/')
        ? path.substring(0, path.lastIndexOf('/'))
        : '';
      const fileName = path.includes('/')
        ? path.substring(path.lastIndexOf('/') + 1)
        : path;

      const { data, error } = await this.supabase.storage
        .from(bucket)
        .list(parentDir, { search: fileName });

      if (error) {
        this.logger.error(
          `Failed to list files in path "${parentDir}" for bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to list files in path "${parentDir}" for bucket "${bucket}": ${error.message}`,
          error,
        );
      }

      return data ? data.some((item) => item.name === fileName) : false;
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error checking file existence for path "${path}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error checking file existence for path "${path}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Move/rename a file in the specified Supabase Storage bucket.
   */
  async move(
    bucket: StorageBucket,
    srcPath: string,
    destPath: string,
  ): Promise<void> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .move(srcPath, destPath);

      if (error) {
        this.logger.error(
          `Failed to move file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to move file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error moving file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error moving file from "${srcPath}" to "${destPath}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Copy a file in the specified Supabase Storage bucket.
   */
  async copy(
    bucket: StorageBucket,
    srcPath: string,
    destPath: string,
  ): Promise<void> {
    try {
      const { error } = await this.supabase.storage
        .from(bucket)
        .copy(srcPath, destPath);

      if (error) {
        this.logger.error(
          `Failed to copy file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to copy file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error copying file from "${srcPath}" to "${destPath}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error copying file from "${srcPath}" to "${destPath}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Generate a secure pre-signed download URL for a file.
   */
  async getSignedDownloadUrl(
    bucket: StorageBucket,
    path: string,
    expiresInSeconds = 3600,
  ): Promise<string> {
    try {
      const { data, error } = await this.supabase.storage
        .from(bucket)
        .createSignedUrl(path, expiresInSeconds);

      if (error) {
        this.logger.error(
          `Failed to generate signed download URL for path "${path}" in bucket "${bucket}": ${error.message}`,
        );
        throw new StorageException(
          `Failed to generate signed download URL for path "${path}" in bucket "${bucket}": ${error.message}`,
          error,
        );
      }

      if (!data || !data.signedUrl) {
        throw new StorageException(
          `Failed to generate signed download URL for path "${path}" in bucket "${bucket}": No URL returned`,
        );
      }

      return data.signedUrl;
    } catch (err) {
      if (err instanceof StorageException) {
        throw err;
      }
      this.logger.error(
        `Unexpected error generating signed URL for path "${path}" in bucket "${bucket}": ${err.message || err}`,
        err.stack,
      );
      throw new StorageException(
        `Unexpected error generating signed URL for path "${path}" in bucket "${bucket}"`,
        err,
      );
    }
  }

  /**
   * Generate a secure, collision-free folder and filename path.
   * Path format: [users/user-id/]YYYY/MM/uuid-clean-filename.ext
   */
  generatePath(
    bucket: StorageBucket,
    originalFileName: string,
    userId?: string,
  ): string {
    const cleanFileName = originalFileName
      .replace(/[^a-zA-Z0-9.-]/g, '_')
      .replace(/_{2,}/g, '_');
    const uniqueId = randomUUID();
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const userPrefix = userId ? `users/${userId}/` : '';
    return `${userPrefix}${year}/${month}/${uniqueId}-${cleanFileName}`;
  }
}
