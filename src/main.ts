import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { configureApi } from './common/bootstrap';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  configureApi(app);

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Day 10 Auth & RBAC API')
    .setDescription(
      'Educational API for JWT authentication, sessions, and role-based access control.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('docs', app, SwaggerModule.createDocument(app, swaggerConfig), {
    useGlobalPrefix: true,
  });

  await app.listen(config.get<number>('PORT') ?? 3000);
}

void bootstrap();
