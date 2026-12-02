import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';
import { Utilisateur } from '../../utilisateurs/entities/utilisateur.entity.js';

export class ConnexionDto {
  @ApiProperty({ example: 'membre@9adech.tn' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Membre123!' })
  @IsString()
  @IsNotEmpty()
  motDePasse: string;
}

export class InscriptionDto extends ConnexionDto {
  @ApiProperty({ example: 'Amira', maxLength: 60 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(60)
  nomAffiche: string;

  @ApiProperty({ example: 'MotDePasse1!', minLength: 8, description: 'Au moins 8 caractères' })
  @IsString()
  @MinLength(8)
  declare motDePasse: string;
}

export class AuthReponseDto {
  @ApiProperty({ description: 'Jeton JWT à envoyer dans l’en-tête Authorization: Bearer <jeton>' })
  accessToken: string;

  @ApiProperty({ type: Utilisateur })
  utilisateur: Utilisateur;
}
