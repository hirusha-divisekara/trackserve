import 'reflect-metadata';

import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api/v1');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.enableCors({
    origin: ['http://127.0.0.1:5173'],
    credentials: true,
  });

  const port = Number(process.env.PORT ?? 4000);

  await app.listen(port);

  console.log(
    `TrackServe API listening on http://localhost:${port}/api/v1`,
  );
}

bootstrap();