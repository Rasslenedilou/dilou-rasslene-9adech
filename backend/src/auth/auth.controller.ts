import { Body, Controller, Get, HttpCode, HttpStatus, Post } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { AuthService } from './auth.service.js';
import { type JwtPayload, Public, UtilisateurCourant } from './decorators/auth.decorators.js';
import { AuthReponseDto, ConnexionDto, InscriptionDto } from './dto/auth.dto.js';

@ApiTags('Authentification')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('inscription')
  @ApiOperation({ summary: 'Créer un compte membre', description: 'Crée un compte et renvoie directement un jeton JWT.' })
  @ApiCreatedResponse({ description: 'Compte créé', type: AuthReponseDto })
  @ApiBadRequestResponse({ description: 'Données invalides (e-mail, mot de passe trop court…)' })
  @ApiConflictResponse({ description: 'E-mail déjà utilisé' })
  inscription(@Body() dto: InscriptionDto): Promise<AuthReponseDto> {
    return this.authService.inscription(dto);
  }

  @Public()
  @Post('connexion')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Se connecter', description: 'Vérifie les identifiants et renvoie un jeton JWT valable 7 jours.' })
  @ApiOkResponse({ description: 'Connexion réussie', type: AuthReponseDto })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiUnauthorizedResponse({ description: 'E-mail ou mot de passe incorrect' })
  connexion(@Body() dto: ConnexionDto): Promise<AuthReponseDto> {
    return this.authService.connexion(dto);
  }

  @Get('moi')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Profil connecté', description: "Renvoie le profil de l'utilisateur du jeton." })
  @ApiOkResponse({ description: 'Profil', type: Utilisateur })
  @ApiUnauthorizedResponse({ description: 'Jeton absent, invalide ou expiré' })
  moi(@UtilisateurCourant() utilisateur: JwtPayload): Promise<Utilisateur> {
    return this.authService.profil(utilisateur.sub);
  }
}
