import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Marche } from '../marches/entities/marche.entity.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { RelevePrix } from './entities/releve-prix.entity.js';

/*
 * Calculs statistiques sur les relevés de prix.
 * Ce sont des fonctions pures (sans base de données) : faciles à tester.
 */

/** Un prix est jugé non plausible s'il s'écarte de plus de ce facteur de la moyenne (règle RM3). */
export const FACTEUR_PLAUSIBILITE = 3;
/** Nombre minimum de relevés pour appliquer la règle de plausibilité. */
export const MIN_RELEVES_PLAUSIBILITE = 3;

export class PrixParMarche {
  @ApiProperty({ type: () => Marche }) marche: Marche;
  @ApiProperty({ example: 2650 }) prixMoyen: number;
  @ApiProperty({ example: 2600 }) dernierPrix: number;
  @ApiProperty({ example: '2026-12-01' }) dateDernierReleve: string;
  @ApiProperty({ example: 4 }) nombreReleves: number;
}

export class PointHistorique {
  @ApiProperty({ example: '2026-11-28' }) date: string;
  @ApiProperty({ example: 2720 }) prixMoyen: number;
}

export class StatistiquesProduit {
  @ApiProperty({ type: () => Produit }) produit: Produit;
  @ApiProperty({ example: 24 }) nombreReleves: number;
  @ApiPropertyOptional({ example: 2750, nullable: true }) prixMoyen: number | null;
  @ApiPropertyOptional({ example: 2200, nullable: true }) prixMin: number | null;
  @ApiPropertyOptional({ example: 3400, nullable: true }) prixMax: number | null;
  @ApiPropertyOptional({ description: 'Évolution en % (7 derniers jours vs 7 jours précédents)', example: 4.2, nullable: true })
  tendance: number | null;
  @ApiPropertyOptional({ type: () => PrixParMarche, nullable: true }) moinsCher: PrixParMarche | null;
  @ApiProperty({ type: () => [PrixParMarche], description: 'Trié du moins cher au plus cher' }) parMarche: PrixParMarche[];
  @ApiProperty({ type: () => [PointHistorique] }) historique: PointHistorique[];
}

export class ApercuProduit {
  @ApiProperty({ type: () => Produit }) produit: Produit;
  @ApiPropertyOptional({ example: 2750, nullable: true }) prixMoyen: number | null;
  @ApiPropertyOptional({ example: -3.5, nullable: true }) tendance: number | null;
  @ApiProperty({ example: 24 }) nombreReleves: number;
}

export const moyenne = (valeurs: number[]): number | null =>
  valeurs.length ? Math.round(valeurs.reduce((a, b) => a + b, 0) / valeurs.length) : null;

/** Décale une date AAAA-MM-JJ de `jours` jours. */
export const decalerDate = (date: string, jours: number): string => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + jours);
  return d.toISOString().slice(0, 10);
};

export const aujourdHui = (): string => new Date().toISOString().slice(0, 10);

/** Variation en % entre la moyenne des 7 derniers jours et celle des 7 jours précédents. */
export function calculerTendance(releves: RelevePrix[], reference: string = aujourdHui()): number | null {
  const debutRecent = decalerDate(reference, -6);
  const debutAncien = decalerDate(reference, -13);
  const recents = releves.filter((r) => r.dateReleve >= debutRecent && r.dateReleve <= reference);
  const anciens = releves.filter((r) => r.dateReleve >= debutAncien && r.dateReleve < debutRecent);
  const mRecent = moyenne(recents.map((r) => r.prixMillimes));
  const mAncien = moyenne(anciens.map((r) => r.prixMillimes));
  if (mRecent === null || mAncien === null || mAncien === 0) return null;
  return Math.round(((mRecent - mAncien) / mAncien) * 1000) / 10;
}

/** Vrai si le prix reste dans l'intervalle [moyenne / 3 ; moyenne × 3]. */
export function estPlausible(prix: number, prixExistants: number[]): boolean {
  if (prixExistants.length < MIN_RELEVES_PLAUSIBILITE) return true;
  const m = moyenne(prixExistants)!;
  return prix <= m * FACTEUR_PLAUSIBILITE && prix >= m / FACTEUR_PLAUSIBILITE;
}

export function calculerStatistiques(
  produit: Produit,
  releves: RelevePrix[],
  reference: string = aujourdHui(),
): StatistiquesProduit {
  const prix = releves.map((r) => r.prixMillimes);

  const groupes = new Map<number, RelevePrix[]>();
  for (const r of releves) {
    groupes.set(r.marche.id, [...(groupes.get(r.marche.id) ?? []), r]);
  }
  const parMarche: PrixParMarche[] = [...groupes.values()]
    .map((liste) => {
      const dernier = [...liste].sort((a, b) => b.dateReleve.localeCompare(a.dateReleve) || b.id - a.id)[0];
      return {
        marche: dernier.marche,
        prixMoyen: moyenne(liste.map((r) => r.prixMillimes))!,
        dernierPrix: dernier.prixMillimes,
        dateDernierReleve: dernier.dateReleve,
        nombreReleves: liste.length,
      };
    })
    .sort((a, b) => a.prixMoyen - b.prixMoyen);

  const parJour = new Map<string, number[]>();
  for (const r of releves) {
    parJour.set(r.dateReleve, [...(parJour.get(r.dateReleve) ?? []), r.prixMillimes]);
  }
  const historique = [...parJour.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, valeurs]) => ({ date, prixMoyen: moyenne(valeurs)! }));

  return {
    produit,
    nombreReleves: releves.length,
    prixMoyen: moyenne(prix),
    prixMin: prix.length ? Math.min(...prix) : null,
    prixMax: prix.length ? Math.max(...prix) : null,
    tendance: calculerTendance(releves, reference),
    moinsCher: parMarche[0] ?? null,
    parMarche,
    historique,
  };
}
