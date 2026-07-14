import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Set global API prefix
  app.setGlobalPrefix('api/v1');

  /**
 * Future bootstrap configurations:
 * - Enable CORS: app.enableCors({...})
 * - Enable global validation pipes: app.useGlobalPipes(new ValidationPipe({...}))
 * - Enable global filters: app.useGlobalFilters(new HttpExceptionFilter())
 * - Setup Swagger / OpenAPIDocumentation.
 */

  const config = new DocumentBuilder()
    .setTitle('Preceden API')
    .setDescription('AI-Powered Nigerian Legal Research Platform')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document);



  const port = process.env.PORT ?? 3000;
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}/api/v1`);
  console.log(`Swagger docs: http://localhost:${port}/api/docs`);
}
bootstrap();
