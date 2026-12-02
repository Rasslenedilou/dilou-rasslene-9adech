import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MarchesModule } from '../marches/marches.module.js';
import { ProduitsModule } from '../produits/produits.module.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import { RelevesController, StatistiquesController } from './releves.controller.js';
import { RelevesService } from './releves.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([RelevePrix]), ProduitsModule, MarchesModule],
  controllers: [RelevesController, StatistiquesController],
  providers: [RelevesService],
})
export class RelevesModule {}
