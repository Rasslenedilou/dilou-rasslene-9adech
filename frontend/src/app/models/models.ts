/*
 * Modèles TypeScript : ils reflètent exactement les objets JSON renvoyés par l'API.
 */

export type CategorieProduit = 'LEGUME' | 'FRUIT' | 'VIANDE' | 'POISSON' | 'LAITIER' | 'EPICERIE';
export type UniteProduit = 'KG' | 'PIECE' | 'LITRE' | 'BOTTE';
export type Role = 'MEMBRE' | 'ADMIN';

export const CATEGORIES: CategorieProduit[] = ['LEGUME', 'FRUIT', 'VIANDE', 'POISSON', 'LAITIER', 'EPICERIE'];
export const UNITES: UniteProduit[] = ['KG', 'PIECE', 'LITRE', 'BOTTE'];

export interface Produit {
  id: number;
  nom: string;
  categorie: CategorieProduit;
  unite: UniteProduit;
  creeLe: string;
}

export interface Marche {
  id: number;
  nom: string;
  ville: string;
  gouvernorat: string;
  creeLe: string;
}

export interface Utilisateur {
  id: number;
  email?: string;
  nomAffiche: string;
  role: Role;
  creeLe: string;
}

export interface RelevePrix {
  id: number;
  /** Prix en millimes : 2800 = 2,800 DT. */
  prixMillimes: number;
  /** Date AAAA-MM-JJ. */
  dateReleve: string;
  signale: boolean;
  produit: Produit;
  marche: Marche;
  auteur: Utilisateur | null;
  creeLe: string;
}

/** Corps envoyé pour créer ou modifier un relevé. */
export interface ReleveSaisie {
  produitId: number;
  marcheId: number;
  prixMillimes: number;
  dateReleve?: string;
}

export interface FiltresReleves {
  produitId?: number;
  marcheId?: number;
  ville?: string;
  signale?: boolean;
  mesReleves?: boolean;
  limite?: number;
}

export interface ApercuProduit {
  produit: Produit;
  prixMoyen: number | null;
  tendance: number | null;
  nombreReleves: number;
}

export interface PrixParMarche {
  marche: Marche;
  prixMoyen: number;
  dernierPrix: number;
  dateDernierReleve: string;
  nombreReleves: number;
}

export interface StatistiquesProduit {
  produit: Produit;
  nombreReleves: number;
  prixMoyen: number | null;
  prixMin: number | null;
  prixMax: number | null;
  tendance: number | null;
  moinsCher: PrixParMarche | null;
  parMarche: PrixParMarche[];
  historique: { date: string; prixMoyen: number }[];
}

export interface AuthReponse {
  accessToken: string;
  utilisateur: Utilisateur;
}

/** Format des erreurs renvoyées par l'API NestJS. */
export interface ErreurApi {
  statusCode: number;
  message: string | string[];
  error?: string;
}

/** Carte : PRIX = un produit choisi (valeurs en millimes) ; INDICE = tous produits (100 = moyenne nationale). */
export type ModeCarte = 'PRIX' | 'INDICE';

export interface MarcheCarte {
  marche: Marche;
  latitude: number;
  longitude: number;
  valeur: number;
  /** Écart en % avec la moyenne nationale (négatif = moins cher). */
  ecart: number;
  nombreReleves: number;
}

export interface VilleCarte {
  ville: string;
  latitude: number;
  longitude: number;
  valeur: number;
  ecart: number;
  nombreReleves: number;
  marches: MarcheCarte[];
}

export interface DonneesCarte {
  mode: ModeCarte;
  produit: Produit | null;
  moyenneNationale: number | null;
  villes: VilleCarte[];
  marchesMoinsChers: MarcheCarte[];
}
