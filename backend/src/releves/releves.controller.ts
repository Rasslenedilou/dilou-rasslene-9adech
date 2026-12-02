import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import {
  AdminSeulement,
  ConnecteSeulement,
  type JwtPayload,
  Public,
  UtilisateurCourant,
} from '../auth/decorators/auth.decorators.js';
import { CreateReleveDto, QueryReleveDto, QueryCarteDto, QueryStatistiquesDto, UpdateReleveDto } from './dto/releve.dto.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import { RelevesService } from './releves.service.js';
import { DonneesCarte } from './carte.js';
import { ApercuProduit, StatistiquesProduit } from './statistiques.js';

const PARAM_ID = { name: 'id', description: 'Identifiant du relevé', example: 1 };

@ApiTags('Relevés de prix')
@Controller('releves')
export class RelevesController {
  constructor(private readonly relevesService: RelevesService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Lister les relevés',
    description: 'Renvoie les relevés les plus récents, filtrables par produit, marché, ville ou statut de signalement.',
  })
  @ApiOkResponse({ description: 'Liste des relevés', type: [RelevePrix] })
  @ApiBadRequestResponse({ description: 'Filtre invalide' })
  findAll(@Query() query: QueryReleveDto, @UtilisateurCourant() utilisateur?: JwtPayload): Promise<RelevePrix[]> {
    return this.relevesService.findAll(query, utilisateur);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'Consulter un relevé', description: "Renvoie le détail d'un relevé." })
  @ApiParam(PARAM_ID)
  @ApiOkResponse({ description: 'Relevé trouvé', type: RelevePrix })
  @ApiNotFoundResponse({ description: 'Relevé introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<RelevePrix> {
    return this.relevesService.findOne(id);
  }

  @ConnecteSeulement()
  @Post()
  @ApiOperation({
    summary: 'Signaler un prix',
    description:
      "Enregistre un prix observé. Refusé si la date est dans le futur ou si le prix s'écarte de plus de ×3 de la moyenne des 30 derniers jours.",
  })
  @ApiCreatedResponse({ description: 'Relevé créé', type: RelevePrix })
  @ApiBadRequestResponse({ description: 'Données invalides, date future ou prix non plausible' })
  @ApiNotFoundResponse({ description: 'Produit ou marché introuvable' })
  create(@Body() dto: CreateReleveDto, @UtilisateurCourant() utilisateur: JwtPayload): Promise<RelevePrix> {
    return this.relevesService.create(dto, utilisateur);
  }

  @ConnecteSeulement()
  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un relevé', description: "Réservé à l'auteur du relevé ou à un administrateur." })
  @ApiParam(PARAM_ID)
  @ApiOkResponse({ description: 'Relevé modifié', type: RelevePrix })
  @ApiBadRequestResponse({ description: 'Données invalides, date future ou prix non plausible' })
  @ApiForbiddenResponse({ description: "Vous n'êtes pas l'auteur du relevé" })
  @ApiNotFoundResponse({ description: 'Relevé, produit ou marché introuvable' })
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReleveDto,
    @UtilisateurCourant() utilisateur: JwtPayload,
  ): Promise<RelevePrix> {
    return this.relevesService.update(id, dto, utilisateur);
  }

  @ConnecteSeulement()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un relevé', description: "Réservé à l'auteur du relevé ou à un administrateur." })
  @ApiParam(PARAM_ID)
  @ApiNoContentResponse({ description: 'Relevé supprimé' })
  @ApiForbiddenResponse({ description: "Vous n'êtes pas l'auteur du relevé" })
  @ApiNotFoundResponse({ description: 'Relevé introuvable' })
  remove(@Param('id', ParseIntPipe) id: number, @UtilisateurCourant() utilisateur: JwtPayload): Promise<void> {
    return this.relevesService.remove(id, utilisateur);
  }

  @ConnecteSeulement()
  @Post(':id/signalement')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Signaler un relevé suspect',
    description: "Le relevé est exclu des statistiques jusqu'à ce qu'un administrateur le valide ou le supprime.",
  })
  @ApiParam(PARAM_ID)
  @ApiNoContentResponse({ description: 'Relevé signalé' })
  @ApiNotFoundResponse({ description: 'Relevé introuvable' })
  signaler(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.relevesService.signaler(id);
  }

  @AdminSeulement()
  @Delete(':id/signalement')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Valider un relevé signalé', description: 'Retire le signalement (modération).' })
  @ApiParam(PARAM_ID)
  @ApiNoContentResponse({ description: 'Signalement retiré' })
  @ApiNotFoundResponse({ description: 'Relevé introuvable' })
  retirerSignalement(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.relevesService.retirerSignalement(id);
  }
}

@ApiTags('Statistiques')
@Controller('statistiques')
export class StatistiquesController {
  constructor(private readonly relevesService: RelevesService) {}

  @Public()
  @Get('apercu')
  @ApiOperation({
    summary: 'Aperçu des prix',
    description: 'Prix moyen (7 derniers jours) et tendance de chaque produit, éventuellement pour une ville.',
  })
  @ApiOkResponse({ description: 'Aperçu par produit', type: [ApercuProduit] })
  apercu(@Query() query: QueryStatistiquesDto): Promise<ApercuProduit[]> {
    return this.relevesService.apercu(query);
  }

  @Public()
  @Get('carte')
  @ApiOperation({
    summary: 'Données de la carte de Tunisie',
    description:
      'Avec produitId : prix moyen (30 jours) du produit dans chaque ville et chaque marché. ' +
      'Sans produitId : indice de prix de chaque ville et marché, tous produits confondus (100 = moyenne nationale, 90 = 10 % moins cher). ' +
      'Les villes et les marchés sont triés du moins cher au plus cher, avec leurs coordonnées GPS.',
  })
  @ApiOkResponse({ description: 'Données de la carte', type: DonneesCarte })
  @ApiBadRequestResponse({ description: 'produitId invalide' })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  carte(@Query() query: QueryCarteDto): Promise<DonneesCarte> {
    return this.relevesService.carte(query);
  }

  @Public()
  @Get('produits/:id')
  @ApiOperation({
    summary: "Statistiques d'un produit",
    description:
      'Sur les 30 derniers jours : prix moyen, min, max, tendance, prix par marché (du moins cher au plus cher) et historique journalier.',
  })
  @ApiParam({ name: 'id', description: 'Identifiant du produit', example: 1 })
  @ApiOkResponse({ description: 'Statistiques du produit', type: StatistiquesProduit })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  statistiquesProduit(
    @Param('id', ParseIntPipe) id: number,
    @Query() query: QueryStatistiquesDto,
  ): Promise<StatistiquesProduit> {
    return this.relevesService.statistiquesProduit(id, query);
  }
}
