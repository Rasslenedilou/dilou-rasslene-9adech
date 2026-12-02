import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum Role {
  MEMBRE = 'MEMBRE',
  ADMIN = 'ADMIN',
}

/** Compte utilisateur. Le mot de passe n'est jamais stocké en clair ni renvoyé par l'API. */
@Entity('utilisateurs')
export class Utilisateur {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'amira@exemple.tn' })
  /** Exclu des requêtes par défaut pour ne pas exposer l'e-mail des auteurs de relevés. */
  @Column({ length: 120, unique: true, select: false })
  email: string;

  @ApiProperty({ example: 'Amira' })
  @Column({ length: 60 })
  nomAffiche: string;

  /** Haché avec bcrypt ; exclu des requêtes par défaut (select: false). */
  @Column({ select: false })
  motDePasseHash: string;

  @ApiProperty({ enum: Role, example: Role.MEMBRE })
  @Column({ type: 'enum', enum: Role, default: Role.MEMBRE })
  role: Role;

  @ApiProperty({ example: '2026-12-02T10:00:00.000Z' })
  @CreateDateColumn()
  creeLe: Date;
}
