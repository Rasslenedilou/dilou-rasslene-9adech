import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** Corps de requête pour créer un marché. */
export class CreateMarcheDto {
  @ApiProperty({ description: 'Nom du marché', example: 'Marché central', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nom: string;

  @ApiProperty({ description: 'Ville', example: 'Tunis', maxLength: 60 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  ville: string;

  @ApiProperty({ description: 'Gouvernorat', example: 'Tunis', maxLength: 60 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  gouvernorat: string;
}

/** Corps de requête pour modifier un marché : tous les champs sont optionnels. */
export class UpdateMarcheDto extends PartialType(CreateMarcheDto) {}

/** Paramètres de recherche de la liste des marchés. */
export class QueryMarcheDto {
  @ApiPropertyOptional({ description: 'Filtrer par ville (insensible à la casse)', example: 'Sfax' })
  @IsOptional()
  @IsString()
  ville?: string;
}
