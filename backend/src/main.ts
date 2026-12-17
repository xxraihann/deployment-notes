import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Keamanan dasar: security header (X-Content-Type-Options, X-Frame-Options, dll.)
  app.use(helmet());

  // Hanya izinkan frontend kita (dev: Vite di :5173)
  app.enableCors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  // Validasi input: field di luar DTO dibuang, tipe dipaksa sesuai DTO
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  await app.listen(process.env.PORT || 3000);
}
bootstrap();
