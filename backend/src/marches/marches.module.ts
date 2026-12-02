import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Marche } from './entities/marche.entity.js';
import { MarchesController } from './marches.controller.js';
import { MarchesService } from './marches.service.js';

@Module({
  imports: [TypeOrmModule.forFeature([Marche])],
  controllers: [MarchesController],
  providers: [MarchesService],
  exports: [MarchesService],
})
export class MarchesModule {}
