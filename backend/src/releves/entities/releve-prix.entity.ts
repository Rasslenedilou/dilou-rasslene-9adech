import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, Index, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Marche } from '../../marches/entities/marche.entity.js';
import { Produit } from '../../produits/entities/produit.entity.js';
import { Utilisateur } from '../../utilisateurs/entities/utilisateur.entity.js';

/**
 * Prix observé par un membre pour un produit, dans un marché, à une date donnée.
 * C'est l'entité centrale de l'application.
 */
@Entity('releves_prix')
@Index(['produit', 'dateReleve'])
export class RelevePrix {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ description: 'Prix en millimes (2800 = 2,800 DT)', example: 2800 })
  @Column({ type: 'int' })
  prixMillimes: number;

  @ApiProperty({ description: 'Date de l’observation (AAAA-MM-JJ)', example: '2026-12-02' })
  @Column({ type: 'date' })
  dateReleve: string;

  @ApiProperty({ description: 'Signalé comme suspect par un membre', example: false })
  @Column({ default: false })
  signale: boolean;

  @ApiProperty({ type: () => Produit })
  @ManyToOne(() => Produit, { eager: true, nullable: false, onDelete: 'CASCADE' })
  produit: Produit;

  @ApiProperty({ type: () => Marche })
  @ManyToOne(() => Marche, { eager: true, nullable: false, onDelete: 'CASCADE' })
  marche: Marche;

  @ApiPropertyOptional({ type: () => Utilisateur, nullable: true })
  @ManyToOne(() => Utilisateur, { eager: true, nullable: true, onDelete: 'SET NULL' })
  auteur: Utilisateur | null;

  @ApiProperty({ example: '2026-12-02T10:00:00.000Z' })
  @CreateDateColumn()
  creeLe: Date;
}
