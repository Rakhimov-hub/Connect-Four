import { NestFactory } from '@nestjs/core';
import { AppModule } from '../server/src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';

const server = express();

const createNestServer = async (expressInstance) => {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressInstance));
  
  // Включаем CORS
  app.enableCors();
  
  // Устанавливаем префикс /api для соответствия роутингу Vercel
  app.setGlobalPrefix('api');
  
  // Инициализируем приложение без запуска прослушивания порта (Vercel вызывает express напрямую)
  await app.init();
};

createNestServer(server);

export default server;
