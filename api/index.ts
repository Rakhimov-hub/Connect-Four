import { NestFactory } from '@nestjs/core';
import { AppModule } from '../server/src/app.module';
import { ExpressAdapter } from '@nestjs/platform-express';
import express from 'express';

const server = express();
let isInitialized = false;

const bootstrap = async () => {
  const app = await NestFactory.create(AppModule, new ExpressAdapter(server));
  
  // Включаем CORS
  app.enableCors();
  
  // Устанавливаем префикс /api для соответствия роутингу Vercel
  app.setGlobalPrefix('api');
  
  // Инициализируем NestJS (без запуска прослушивания порта)
  await app.init();
  isInitialized = true;
};

// Экспортируем функцию-обработчик для Vercel Serverless
export default async (req: any, res: any) => {
  if (!isInitialized) {
    await bootstrap();
  }
  return server(req, res);
};
