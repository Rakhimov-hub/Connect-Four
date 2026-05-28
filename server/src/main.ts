import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { WsAdapter } from '@nestjs/platform-ws';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Включаем CORS для всех запросов
  app.enableCors();
  
  // Устанавливаем префикс /api для соответствия роутам
  app.setGlobalPrefix('api');
  
  // Регистрируем адаптер для поддержки нативных WebSockets в браузере
  app.useWebSocketAdapter(new WsAdapter(app));
  
  const port = process.env.PORT || 3001;
  await app.listen(port);
  console.log(`NestJS Server listening on port ${port}`);
}

bootstrap();
