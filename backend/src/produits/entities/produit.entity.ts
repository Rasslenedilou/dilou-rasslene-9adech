import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Grandes familles de produits vendus au marché. */
export enum CategorieProduit {
  LEGUME = 'LEGUME',
  FRUIT = 'FRUIT',
  VIANDE = 'VIANDE',
  POISSON = 'POISSON',
  LAITIER = 'LAITIER',
  EPICERIE = 'EPICERIE',
}

/** Unité dans laquelle le prix d'un produit est exprimé. */
export enum UniteProduit {
  KG = 'KG',
  PIECE = 'PIECE',
  LITRE = 'LITRE',
  BOTTE = 'BOTTE',
}

/**
 * Produit du référentiel (ex. « Tomate », vendue au kg).
 * Les prix observés sont stockés dans les relevés, pas ici.
 */
@Entity('produits')
export class Produit {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Tomate' })
  @Column({ length: 80, unique: true })
  nom: string;

  @ApiProperty({ enum: CategorieProduit, example: CategorieProduit.LEGUME })
  @Column({ type: 'enum', enum: CategorieProduit })
  categorie: CategorieProduit;

  @ApiProperty({ enum: UniteProduit, example: UniteProduit.KG })
  @Column({ type: 'enum', enum: UniteProduit })
  unite: UniteProduit;

  @ApiProperty({ example: '2026-12-02T10:00:00.000Z' })
  @CreateDateColumn()
  creeLe: Date;
}
