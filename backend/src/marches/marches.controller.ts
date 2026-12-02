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
  ApiNoContentResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { CreateMarcheDto, QueryMarcheDto, UpdateMarcheDto } from './dto/create-marche.dto.js';
import { Marche } from './entities/marche.entity.js';
import { MarchesService } from './marches.service.js';

@ApiTags('Marchés')
@Controller('marches')
export class MarchesController {
  constructor(private readonly marchesService: MarchesService) {}

  @Get()
  @ApiOperation({
    summary: 'Lister les marchés',
    description: 'Renvoie les marchés triés par ville puis par nom, avec un filtre optionnel par ville.',
  })
  @ApiOkResponse({ description: 'Liste des marchés', type: [Marche] })
  findAll(@Query() query: QueryMarcheDto): Promise<Marche[]> {
    return this.marchesService.findAll(query);
  }

  @Get('villes')
  @ApiOperation({ summary: 'Lister les villes', description: 'Renvoie les villes qui ont au moins un marché.' })
  @ApiOkResponse({ description: 'Liste des villes', schema: { example: ['Sfax', 'Sousse', 'Tunis'] } })
  villes(): Promise<string[]> {
    return this.marchesService.villes();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulter un marché', description: "Renvoie le détail d'un marché." })
  @ApiParam({ name: 'id', description: 'Identifiant du marché', example: 1 })
  @ApiOkResponse({ description: 'Marché trouvé', type: Marche })
  @ApiBadRequestResponse({ description: "L'identifiant n'est pas un nombre" })
  @ApiNotFoundResponse({ description: 'Marché introuvable' })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Marche> {
    return this.marchesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: 'Créer un marché', description: 'Ajoute un marché.' })
  @ApiCreatedResponse({ description: 'Marché créé', type: Marche })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  create(@Body() dto: CreateMarcheDto): Promise<Marche> {
    return this.marchesService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Modifier un marché', description: 'Modifie un ou plusieurs champs du marché.' })
  @ApiParam({ name: 'id', description: 'Identifiant du marché', example: 1 })
  @ApiOkResponse({ description: 'Marché modifié', type: Marche })
  @ApiBadRequestResponse({ description: 'Données invalides' })
  @ApiNotFoundResponse({ description: 'Marché introuvable' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateMarcheDto): Promise<Marche> {
    return this.marchesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Supprimer un marché', description: 'Supprime le marché et tous ses relevés de prix.' })
  @ApiParam({ name: 'id', description: 'Identifiant du marché', example: 1 })
  @ApiNoContentResponse({ description: 'Marché supprimé' })
  @ApiNotFoundResponse({ description: 'Marché introuvable' })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.marchesService.remove(id);
  }
}
