import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Marché où les prix sont observés (ex. « Marché central », Tunis). */
@Entity('marches')
export class Marche {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Marché central' })
  @Column({ length: 100 })
  nom: string;

  @ApiProperty({ example: 'Tunis' })
  @Column({ length: 60 })
  ville: string;

  @ApiProperty({ example: 'Tunis' })
  @Column({ length: 60 })
  gouvernorat: string;

  @ApiProperty({ example: '2026-12-02T10:00:00.000Z' })
  @CreateDateColumn()
  creeLe: Date;
}
