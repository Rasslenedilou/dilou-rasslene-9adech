import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuthService } from '../auth/auth.service.js';
import { Marche } from '../marches/entities/marche.entity.js';
import { CategorieProduit as C, Produit, UniteProduit as U } from '../produits/entities/produit.entity.js';
import { RelevePrix } from '../releves/entities/releve-prix.entity.js';
import { aujourdHui, decalerDate } from '../releves/statistiques.js';
import { Role, Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';

/** Produits de démonstration et prix de référence approximatifs (en millimes). */
const PRODUITS: [string, C, U, number][] = [
  ['Tomate', C.LEGUME, U.KG, 2200],
  ['Pomme de terre', C.LEGUME, U.KG, 1600],
  ['Oignon', C.LEGUME, U.KG, 1400],
  ['Piment', C.LEGUME, U.KG, 3500],
  ['Poivron', C.LEGUME, U.KG, 3000],
  ['Courgette', C.LEGUME, U.KG, 2000],
  ['Persil', C.LEGUME, U.BOTTE, 500],
  ['Orange Maltaise', C.FRUIT, U.KG, 2800],
  ['Pomme', C.FRUIT, U.KG, 4500],
  ['Banane', C.FRUIT, U.KG, 6500],
  ['Dattes Deglet Nour', C.FRUIT, U.KG, 9000],
  ['Viande d’agneau', C.VIANDE, U.KG, 42000],
  ['Poulet', C.VIANDE, U.KG, 9500],
  ['Œufs (plateau de 30)', C.EPICERIE, U.PIECE, 13500],
  ['Sardines', C.POISSON, U.KG, 7000],
  ['Lait demi-écrémé', C.LAITIER, U.LITRE, 1350],
  ['Huile d’olive', C.EPICERIE, U.LITRE, 16000],
];

/** Marchés de démonstration et facteur de prix (certains marchés sont plus chers). */
const MARCHES: [string, string, string, number][] = [
  ['Marché central', 'Tunis', 'Tunis', 1.05],
  ['Marché de Bab El Fella', 'Tunis', 'Tunis', 0.95],
  ['Marché d’El Menzah 6', 'Ariana', 'Ariana', 1.12],
  ['Marché de l’Ariana', 'Ariana', 'Ariana', 1.0],
  ['Marché central de Sfax', 'Sfax', 'Sfax', 0.9],
  ['Marché de Sousse', 'Sousse', 'Sousse', 0.98],
  ['Marché de Nabeul', 'Nabeul', 'Nabeul', 0.92],
  ['Marché de Bizerte', 'Bizerte', 'Bizerte', 1.0],
];

/** Générateur pseudo-aléatoire déterministe : mêmes données à chaque démarrage. */
function generateur(graine: number) {
  let s = graine;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

/**
 * Remplit la base avec des données de démonstration au premier démarrage
 * (si SEED_DEMO=true et si la table des produits est vide).
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    private readonly config: ConfigService,
    private readonly authService: AuthService,
    @InjectRepository(Produit) private readonly produits: Repository<Produit>,
    @InjectRepository(Marche) private readonly marches: Repository<Marche>,
    @InjectRepository(RelevePrix) private readonly releves: Repository<RelevePrix>,
    @InjectRepository(Utilisateur) private readonly utilisateurs: Repository<Utilisateur>,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    if (this.config.get<string>('SEED_DEMO', 'false') !== 'true') return;
    if ((await this.produits.count()) > 0) return;

    const produits = await this.produits.save(
      PRODUITS.map(([nom, categorie, unite]) => this.produits.create({ nom, categorie, unite })),
    );
    const marches = await this.marches.save(
      MARCHES.map(([nom, ville, gouvernorat]) => this.marches.create({ nom, ville, gouvernorat })),
    );

    const email = 'membre@9adech.tn';
    const membre =
      (await this.utilisateurs.findOneBy({ email })) ??
      (await this.authService.creerCompte({ email, motDePasse: 'Membre123!', nomAffiche: 'Membre démo' }, Role.MEMBRE));

    const aleatoire = generateur(42);
    const aujourd = aujourdHui();
    const nouveaux: RelevePrix[] = [];
    produits.forEach((produit, i) => {
      const base = PRODUITS[i][3];
      // Chaque produit a une tendance propre sur le mois (entre -8 % et +12 %).
      const tendanceMois = -0.08 + aleatoire() * 0.2;
      marches.forEach((marche, j) => {
        for (let jour = 28; jour >= 0; jour -= 2 + Math.floor(aleatoire() * 3)) {
          const progression = 1 + tendanceMois * ((28 - jour) / 28);
          const bruit = 0.93 + aleatoire() * 0.14;
          const prix = Math.round((base * MARCHES[j][3] * progression * bruit) / 10) * 10;
          nouveaux.push(
            this.releves.create({ produit, marche, auteur: membre, prixMillimes: prix, dateReleve: decalerDate(aujourd, -jour) }),
          );
        }
      });
    });
    await this.releves.save(nouveaux, { chunk: 200 });

    this.logger.log(`Données de démonstration : ${produits.length} produits, ${marches.length} marchés, ${nouveaux.length} relevés`);
  }
}
