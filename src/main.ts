import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create(AppModule);

  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());

  const swaggerConfig = new DocumentBuilder()
    .setTitle(configService.get<string>('APP_NAME') ?? 'Redemption City Transit API')
    .setVersion(configService.get<string>('APP_VERSION') ?? '1.0')
    .setDescription('Redemption City Transit Backend API')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  app.enableCors();
  app.enableShutdownHooks();

  const port = parseInt(configService.get<string>('PORT') ?? '3000', 10);
  const shutdownTimeout = parseInt(
    configService.get<string>('GRACEFUL_SHUTDOWN_TIMEOUT_MS') ?? '10000',
    10,
  );

  const shutdownTimer = setTimeout(() => {
    logger.error('Graceful shutdown timed out. Force exiting.');
    process.exit(1);
  }, shutdownTimeout);

  process.on('SIGTERM', async () => {
    logger.log('SIGTERM received. Shutting down gracefully...');
    clearTimeout(shutdownTimer);
    await app.close();
    process.exit(0);
  });

  process.on('SIGINT', async () => {
    logger.log('SIGINT received. Shutting down gracefully...');
    clearTimeout(shutdownTimer);
    await app.close();
    process.exit(0);
  });

  await app.listen(port);
  logger.log(`Application started on http://localhost:${port}`);
  logger.log(`Swagger docs available at http://localhost:${port}/api/docs`);
}

void bootstrap();
