import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Toutes les routes de l'API sont préfixées par /api
  app.setGlobalPrefix('api');

  // Autorise le frontend Angular à appeler l'API
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? 'http://localhost:4200' });

  // Valide automatiquement les corps de requête grâce aux DTO (class-validator)
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  // Documentation OpenAPI, accessible sur /swagger
  const config = new DocumentBuilder()
    .setTitle('9adech ? API')
    .setDescription(
      "API REST de 9adech ? : suivi collaboratif des prix des produits dans les marchés tunisiens.",
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });

  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
