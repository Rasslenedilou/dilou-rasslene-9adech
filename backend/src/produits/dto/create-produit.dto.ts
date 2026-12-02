import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNotEmpty, IsString, MaxLength } from 'class-validator';
import { CategorieProduit, UniteProduit } from '../entities/produit.entity.js';

/** Corps de requête pour créer un produit. */
export class CreateProduitDto {
  @ApiProperty({ description: 'Nom du produit (unique)', example: 'Tomate', maxLength: 80 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  nom: string;

  @ApiProperty({ description: 'Catégorie du produit', enum: CategorieProduit, example: CategorieProduit.LEGUME })
  @IsEnum(CategorieProduit)
  categorie: CategorieProduit;

  @ApiProperty({ description: 'Unité de vente', enum: UniteProduit, example: UniteProduit.KG })
  @IsEnum(UniteProduit)
  unite: UniteProduit;
}
