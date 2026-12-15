import { NestFactory } from '@nestjs/core';
import { AppModule, ObserveInstrument } from '@/app.module.js';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));

  await app.listen(process.env.CORE_SERVICE_PORT || '');
}

try {
  await bootstrap();
} catch (error) {
  console.error('Application failed to start:', error);
  process.exit(1);
}
