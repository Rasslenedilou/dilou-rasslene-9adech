import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsInt, IsISO8601, IsOptional, IsString, Max, Min } from 'class-validator';

/** Corps de requête pour signaler un prix. */
export class CreateReleveDto {
  @ApiProperty({ description: 'Identifiant du produit', example: 1 })
  @IsInt()
  @Min(1)
  produitId: number;

  @ApiProperty({ description: 'Identifiant du marché', example: 1 })
  @IsInt()
  @Min(1)
  marcheId: number;

  @ApiProperty({ description: 'Prix en millimes (2800 = 2,800 DT)', example: 2800, minimum: 1, maximum: 1000000 })
  @IsInt()
  @Min(1)
  @Max(1_000_000)
  prixMillimes: number;

  @ApiPropertyOptional({ description: "Date de l'observation (AAAA-MM-JJ). Par défaut : aujourd'hui", example: '2026-12-02' })
  @IsOptional()
  @IsISO8601({ strict: true })
  dateReleve?: string;
}

/** Corps de requête pour modifier son relevé : tous les champs sont optionnels. */
export class UpdateReleveDto extends PartialType(CreateReleveDto) {}

/** Filtres de la liste des relevés. */
export class QueryReleveDto {
  @ApiPropertyOptional({ description: 'Filtrer par produit', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  produitId?: number;

  @ApiPropertyOptional({ description: 'Filtrer par marché', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  marcheId?: number;

  @ApiPropertyOptional({ description: 'Filtrer par ville du marché', example: 'Sfax' })
  @IsOptional()
  @IsString()
  ville?: string;

  @ApiPropertyOptional({ description: 'Uniquement les relevés signalés (true) ou non signalés (false)' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  signale?: boolean;

  @ApiPropertyOptional({ description: 'Uniquement mes relevés (nécessite un jeton)' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  mesReleves?: boolean;

  @ApiPropertyOptional({ description: 'Nombre maximum de résultats', default: 100, maximum: 500 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(500)
  limite?: number;
}

/** Filtre par ville des statistiques. */
export class QueryStatistiquesDto {
  @ApiPropertyOptional({ description: 'Limiter les statistiques à une ville', example: 'Tunis' })
  @IsOptional()
  @IsString()
  ville?: string;
}

/** Paramètre de la carte : produit choisi (sinon, indice tous produits confondus). */
export class QueryCarteDto {
  @ApiPropertyOptional({ description: 'Produit à afficher. Sans produit : indice de prix tous produits confondus', example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  produitId?: number;
}
