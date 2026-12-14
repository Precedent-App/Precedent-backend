import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  InternalServerErrorException,
  UseGuards,
  Req,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiTags,
  ApiBearerAuth,
  ApiOperation,
  ApiConsumes,
  ApiBody,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
// Avoid using Express.Multer.File type which may not be available in some @types packages
// Use a loose any type for the uploaded file to prevent TS errors about Express.Multer
import { StorageException } from '../storage/exceptions/storage.exception';
import { SupabaseAuthGuard } from '../common/guards/supabase-auth.guard';

@ApiTags('Client - Documents')
@ApiBearerAuth()
@UseGuards(SupabaseAuthGuard)
@Controller('documents')
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('ingest')
  @ApiOperation({ summary: 'Metadata-only ingestion is unsupported; upload a PDF instead' })
  async ingest(@Body('filename') filename: string): Promise<string> {
    return this.documentsService.ingest(filename);
  }

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  @ApiOperation({ summary: 'Upload a legal document directly to storage' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'The file to upload',
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'The document has been uploaded and metadata registered.',
  })
  @ApiResponse({ status: 400, description: 'Invalid file upload or storage error.' })
  async uploadFile(
    @UploadedFile() file: any,
    @Req() req: any,
  ): Promise<{ id: string; path: string; name: string }> {
    if (!file) {
      throw new BadRequestException('File is required');
    }
    try {
      return await this.documentsService.uploadDocument(file, req.user.id);
    } catch (err) {
      if (err instanceof StorageException) {
        throw new BadRequestException(err.message);
      }
      throw new InternalServerErrorException(
        'An unexpected error occurred during document upload.',
      );
    }
  }

  @Get(':id')
  @ApiOperation({ summary: 'Fetch document metadata by ID' })
  @ApiParam({ name: 'id', description: 'The document ID' })
  async getMetadata(@Param('id') id: string, @Req() req: any): Promise<any> {
    return this.documentsService.getMetadata(id, req.user.id);
  }

  @Get(':id/download-url')
  @ApiOperation({ summary: 'Generate a temporary pre-signed download URL' })
  @ApiParam({ name: 'id', description: 'The document ID' })
  @ApiResponse({
    status: 200,
    description: 'Signed URL generated successfully.',
  })
  @ApiResponse({ status: 404, description: 'Document not found.' })
  @ApiResponse({ status: 400, description: 'Error generating signed URL.' })
  async getDownloadUrl(@Param('id') id: string, @Req() req: any): Promise<{ url: string }> {
    try {
      const url = await this.documentsService.getDocumentDownloadUrl(id, req.user.id);
      return { url };
    } catch (err) {
      if (err instanceof StorageException) {
        throw new BadRequestException(err.message);
      }
      throw err;
    }
  }
}
