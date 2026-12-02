import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, FindOptionsWhere, ILike, Not, Repository } from 'typeorm';
import { JwtPayload } from '../auth/decorators/auth.decorators.js';
import { MarchesService } from '../marches/marches.service.js';
import { ProduitsService } from '../produits/produits.service.js';
import { Role, Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { calculerCarte, DonneesCarte } from './carte.js';
import { CreateReleveDto, QueryCarteDto, QueryReleveDto, QueryStatistiquesDto, UpdateReleveDto } from './dto/releve.dto.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import {
  ApercuProduit,
  aujourdHui,
  calculerStatistiques,
  calculerTendance,
  decalerDate,
  estPlausible,
  moyenne,
  StatistiquesProduit,
} from './statistiques.js';

/** Fenêtre (en jours) utilisée pour les statistiques et la règle de plausibilité. */
const FENETRE_STATS = 30;

@Injectable()
export class RelevesService {
  constructor(
    @InjectRepository(RelevePrix)
    private readonly releves: Repository<RelevePrix>,
    private readonly produitsService: ProduitsService,
    private readonly marchesService: MarchesService,
  ) {}

  findAll(query: QueryReleveDto, utilisateur?: JwtPayload): Promise<RelevePrix[]> {
    if (query.mesReleves && !utilisateur) {
      throw new UnauthorizedException('Connectez-vous pour voir vos relevés');
    }
    const where: FindOptionsWhere<RelevePrix> = {};
    if (query.produitId) where.produit = { id: query.produitId };
    if (query.marcheId || query.ville) {
      where.marche = {
        ...(query.marcheId ? { id: query.marcheId } : {}),
        ...(query.ville ? { ville: ILike(query.ville.trim()) } : {}),
      };
    }
    if (query.signale !== undefined) where.signale = query.signale;
    if (query.mesReleves) where.auteur = { id: utilisateur!.sub };

    return this.releves.find({
      where,
      order: { dateReleve: 'DESC', id: 'DESC' },
      take: query.limite ?? 100,
    });
  }

  async findOne(id: number): Promise<RelevePrix> {
    const releve = await this.releves.findOneBy({ id });
    if (!releve) throw new NotFoundException(`Relevé ${id} introuvable`);
    return releve;
  }

  async create(dto: CreateReleveDto, utilisateur: JwtPayload): Promise<RelevePrix> {
    const produit = await this.produitsService.findOne(dto.produitId);
    const marche = await this.marchesService.findOne(dto.marcheId);
    const dateReleve = this.verifierDate(dto.dateReleve ?? aujourdHui());
    await this.verifierPlausibilite(produit.id, dto.prixMillimes);

    return this.releves.save(
      this.releves.create({
        produit,
        marche,
        dateReleve,
        prixMillimes: dto.prixMillimes,
        auteur: { id: utilisateur.sub } as Utilisateur,
      }),
    );
  }

  async update(id: number, dto: UpdateReleveDto, utilisateur: JwtPayload): Promise<RelevePrix> {
    const releve = await this.findOne(id);
    this.verifierDroits(releve, utilisateur);

    if (dto.produitId) releve.produit = await this.produitsService.findOne(dto.produitId);
    if (dto.marcheId) releve.marche = await this.marchesService.findOne(dto.marcheId);
    if (dto.dateReleve) releve.dateReleve = this.verifierDate(dto.dateReleve);
    if (dto.prixMillimes !== undefined || dto.produitId) {
      releve.prixMillimes = dto.prixMillimes ?? releve.prixMillimes;
      await this.verifierPlausibilite(releve.produit.id, releve.prixMillimes, releve.id);
    }
    return this.releves.save(releve);
  }

  async remove(id: number, utilisateur: JwtPayload): Promise<void> {
    const releve = await this.findOne(id);
    this.verifierDroits(releve, utilisateur);
    await this.releves.remove(releve);
  }

  /** Un membre signale un relevé suspect ; il sera exclu des statistiques jusqu'à modération. */
  async signaler(id: number): Promise<void> {
    const releve = await this.findOne(id);
    releve.signale = true;
    await this.releves.save(releve);
  }

  /** L'administrateur valide un relevé signalé (il redevient visible dans les statistiques). */
  async retirerSignalement(id: number): Promise<void> {
    const releve = await this.findOne(id);
    releve.signale = false;
    await this.releves.save(releve);
  }

  async statistiquesProduit(produitId: number, query: QueryStatistiquesDto): Promise<StatistiquesProduit> {
    const produit = await this.produitsService.findOne(produitId);
    const releves = await this.relevesRecents(query.ville, produitId);
    return calculerStatistiques(produit, releves);
  }

  /** Prix moyen et tendance de chaque produit (page d'accueil). */
  async apercu(query: QueryStatistiquesDto): Promise<ApercuProduit[]> {
    const [produits, releves] = await Promise.all([
      this.produitsService.findAll(),
      this.relevesRecents(query.ville),
    ]);
    return produits.map((produit) => {
      const siens = releves.filter((r) => r.produit.id === produit.id);
      return {
        produit,
        prixMoyen: moyenne(siens.filter((r) => r.dateReleve >= decalerDate(aujourdHui(), -6)).map((r) => r.prixMillimes))
          ?? moyenne(siens.map((r) => r.prixMillimes)),
        tendance: calculerTendance(siens),
        nombreReleves: siens.length,
      };
    });
  }

  /** Données de la carte : prix moyen par ville et par marché (ou indice tous produits). */
  async carte(query: QueryCarteDto): Promise<DonneesCarte> {
    const produit = query.produitId ? await this.produitsService.findOne(query.produitId) : null;
    const releves = await this.relevesRecents(undefined, produit?.id);
    return calculerCarte(releves, produit);
  }

  private relevesRecents(ville?: string, produitId?: number): Promise<RelevePrix[]> {
    return this.releves.find({
      where: {
        signale: false,
        dateReleve: Between(decalerDate(aujourdHui(), -FENETRE_STATS), aujourdHui()),
        ...(produitId ? { produit: { id: produitId } } : {}),
        ...(ville ? { marche: { ville: ILike(ville.trim()) } } : {}),
      },
    });
  }

  /** Règle RM4 : pas de date dans le futur. */
  private verifierDate(date: string): string {
    const jour = date.slice(0, 10);
    if (jour > aujourdHui()) {
      throw new BadRequestException('La date du relevé ne peut pas être dans le futur');
    }
    return jour;
  }

  /** Règle RM3 : refuse un prix trop éloigné de la moyenne récente du produit. */
  private async verifierPlausibilite(produitId: number, prix: number, ignorerId?: number): Promise<void> {
    const existants = await this.releves.find({
      where: {
        produit: { id: produitId },
        signale: false,
        dateReleve: Between(decalerDate(aujourdHui(), -FENETRE_STATS), aujourdHui()),
        ...(ignorerId ? { id: Not(ignorerId) } : {}),
      },
    });
    const prixExistants = existants.map((r) => r.prixMillimes);
    if (!estPlausible(prix, prixExistants)) {
      const m = moyenne(prixExistants)!;
      throw new BadRequestException(
        `Prix non plausible : la moyenne récente de ce produit est de ${(m / 1000).toFixed(3)} DT`,
      );
    }
  }

  /** Règle RM5 : seul l'auteur (ou un administrateur) peut modifier ou supprimer un relevé. */
  private verifierDroits(releve: RelevePrix, utilisateur: JwtPayload): void {
    if (utilisateur.role !== Role.ADMIN && releve.auteur?.id !== utilisateur.sub) {
      throw new ForbiddenException('Vous ne pouvez modifier que vos propres relevés');
    }
  }
}
