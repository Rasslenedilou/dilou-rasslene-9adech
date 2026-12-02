import { AdminSeulement, Public } from '../auth/decorators/auth.decorators.js';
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
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateProduitDto } from './dto/create-produit.dto.js';
import { QueryProduitDto } from './dto/query-produit.dto.js';
import { UpdateProduitDto } from './dto/update-produit.dto.js';
import { Produit } from './entities/produit.entity.js';
import { ProduitsService } from './produits.service.js';

/**
 * Endpoints REST des produits (/api/produits).
 * Le contrôleur ne contient pas de logique : il délègue au service.
 */
@ApiTags('Produits')
@Controller('produits')
export class ProduitsController {
  constructor(private readonly produitsService: ProduitsService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Lister les produits',
    description: 'Renvoie tous les produits triés par nom, avec un filtre optionnel par catégorie.',
  })
  @ApiOkResponse({ description: 'Liste des produits', type: [Produit] })
  @ApiBadRequestResponse({ description: 'Catégorie invalide' })
  findAll(@Query() query: QueryProduitDto): Promise<Produit[]> {
    return this.produitsService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: "Consulter un produit", description: "Renvoie le détail d'un produit." })
  @ApiParam({ name: 'id', description: 'Identifiant du produit', example: 1 })
  @ApiOkResponse({ description: 'Produit trouvé', type: Produit })
  @ApiBadRequestResponse({ description: "L'identifiant n'est pas un nombre" })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Produit> {
    return this.produitsService.findOne(id);
  }

  @AdminSeulement()
  @Post()
  @ApiOperation({ summary: 'Créer un produit', description: 'Ajoute un produit au référentiel.' })
  @ApiCreatedResponse({ description: 'Produit créé', type: Produit })
  @ApiBadRequestResponse({ description: 'Données invalides (nom vide, catégorie ou unité inconnue…)' })
  @ApiConflictResponse({ description: 'Un produit porte déjà ce nom' })
  create(@Body() dto: CreateProduitDto): Promise<Produit> {
    return this.produitsService.create(dto);
  }

  @AdminSeulement()
  @Patch(':id')
  @ApiOperation({
    summary: 'Modifier un produit',
    description: 'Modifie un ou plusieurs champs du produit. Les champs absents restent inchangés.',
  })
  @ApiParam({ name: 'id', description: 'Identifiant du produit', example: 1 })
  @ApiOkResponse({ description: 'Produit modifié', type: Produit })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  @ApiConflictResponse({ description: 'Un autre produit porte déjà ce nom' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProduitDto): Promise<Produit> {
    return this.produitsService.update(id, dto);
  }

  @AdminSeulement()
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Supprimer un produit',
    description: 'Supprime le produit et tous ses relevés de prix.',
  })
  @ApiParam({ name: 'id', description: 'Identifiant du produit', example: 1 })
  @ApiNoContentResponse({ description: 'Produit supprimé' })
  @ApiNotFoundResponse({ description: 'Produit introuvable' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.produitsService.remove(id);
  }
}
