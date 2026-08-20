import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import cookieParser from 'cookie-parser';
import { AllExceptionsFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global API prefix
  app.setGlobalPrefix('api/v1');
  app.use(cookieParser());
  app.useGlobalFilters(new AllExceptionsFilter());

  // Client API Swagger Config (for Frontend / Mobile consumption)
  const clientConfig = new DocumentBuilder()
    .setTitle('Precedent Client API')
    .setDescription('Client-facing API endpoints for the Precedent mobile and web applications.')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Client - Auth', 'Authentication, OTP verification, password change & reset')
    .addTag('Client - User Profile', 'User profile management, academic & personal details')
    .addTag('Client - Dashboard', 'Unified study snapshot & dashboard metrics')
    .addTag('Client - Notifications', 'User notification feed, read-all, and single mark-as-read')
    .addTag('Client - Study Planner', 'Courses, exams, and daily study task prep')
    .addTag('Client - Case Summaries', 'Direct legal judgment text summarization & saved briefs library')
    .addTag('Client - Conversations', 'Chat thread management and message history')
    .addTag('Client - Chat', 'Prompt submission and legal assistant chat streaming')
    .addTag('Client - Documents', 'Legal PDF file upload and signed download URLs')
    .build();

  const clientDocument = SwaggerModule.createDocument(app, clientConfig);
  SwaggerModule.setup('api/docs', app, clientDocument);

  // Full / Internal API Swagger Config (including system health, AI provider diagnostics, and vector retrieval)
  const internalConfig = new DocumentBuilder()
    .setTitle('Precedent Internal & Infrastructure API')
    .setDescription('Complete API documentation including internal vector search, AI provider diagnostics, and health probes.')
    .setVersion('1.0')
    .addBearerAuth()
    .addTag('Internal - Vector Retrieval', 'Vector similarity search and document chunk retrieval')
    .addTag('Internal - AI Provider', 'OpenRouter provider completions and liveness checks')
    .addTag('System - Health', 'Liveness and readiness probes')
    .build();

  const internalDocument = SwaggerModule.createDocument(app, internalConfig);
  SwaggerModule.setup('api/docs/internal', app, internalDocument);

  const port = process.env.PORT ?? 3000;
  await app.listen(port, '0.0.0.0');
  console.log(`Application is running on: http://localhost:${port}/api/v1`);
  console.log(`Client Swagger docs: http://localhost:${port}/api/docs`);
  console.log(`Internal/Full Swagger docs: http://localhost:${port}/api/docs/internal`);
}
bootstrap();
