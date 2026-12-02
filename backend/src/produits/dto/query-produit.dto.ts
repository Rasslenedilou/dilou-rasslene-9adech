import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { CategorieProduit } from '../entities/produit.entity.js';

/** Paramètres de recherche de la liste des produits. */
export class QueryProduitDto {
  @ApiPropertyOptional({ description: 'Filtrer par catégorie', enum: CategorieProduit })
  @IsOptional()
  @IsEnum(CategorieProduit)
  categorie?: CategorieProduit;
}
