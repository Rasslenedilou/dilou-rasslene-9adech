import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { MarchesModule } from './marches/marches.module.js';
import { ProduitsModule } from './produits/produits.module.js';
import { RelevesModule } from './releves/releves.module.js';
import { SeedModule } from './seed/seed.module.js';

@Module({
  imports: [
    // Charge les variables d'environnement (.env en local, docker-compose en conteneur)
    ConfigModule.forRoot({ isGlobal: true }),
    // Connexion PostgreSQL : les paramètres viennent uniquement des variables d'environnement
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: Number(config.get<string>('DB_PORT', '5432')),
        username: config.get<string>('DB_USER'),
        password: config.get<string>('DB_PASSWORD'),
        database: config.get<string>('DB_NAME'),
        autoLoadEntities: true,
        // Pratique en développement ; à remplacer par des migrations en production
        synchronize: config.get<string>('DB_SYNCHRONIZE', 'true') === 'true',
      }),
    }),
    ProduitsModule,
    MarchesModule,
    AuthModule,
    RelevesModule,
    SeedModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
