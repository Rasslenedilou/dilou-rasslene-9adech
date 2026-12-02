import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module.js';
import { Marche } from '../marches/entities/marche.entity.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { RelevePrix } from '../releves/entities/releve-prix.entity.js';
import { Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { SeedService } from './seed.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Produit, Marche, RelevePrix, Utilisateur]), AuthModule],
  providers: [SeedService],
})
export class SeedModule {}
