import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Marche } from '../marches/entities/marche.entity.js';
import { coordonneesMarche, coordonneesVille, normaliserVille } from '../marches/villes-tunisie.js';
import { Produit } from '../produits/entities/produit.entity.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import { moyenne } from './statistiques.js';

/*
 * Données de la carte interactive (fonctions pures, testées sans base de données).
 *
 * Deux modes :
 *  - PRIX   : un produit est choisi → valeur = prix moyen en millimes ;
 *  - INDICE : aucun produit → valeur = indice de prix (100 = moyenne nationale).
 *    Pour chaque relevé on calcule prix / prix moyen national du produit, puis on
 *    fait la moyenne par marché : un indice de 92 signifie « 8 % moins cher que la moyenne »,
 *    tous produits confondus. Cela permet de comparer des marchés qui ne vendent pas
 *    exactement les mêmes produits.
 */

export type ModeCarte = 'PRIX' | 'INDICE';

export class MarcheCarte {
  @ApiProperty({ type: () => Marche }) marche: Marche;
  @ApiProperty({ example: 36.81 }) latitude: number;
  @ApiProperty({ example: 10.18 }) longitude: number;
  @ApiProperty({ description: 'Prix moyen en millimes (mode PRIX) ou indice (mode INDICE)', example: 2150 })
  valeur: number;
  @ApiProperty({ description: 'Écart en % avec la moyenne nationale', example: -4.5 }) ecart: number;
  @ApiProperty({ example: 9 }) nombreReleves: number;
}

export class VilleCarte {
  @ApiProperty({ example: 'Sfax' }) ville: string;
  @ApiProperty({ example: 34.74 }) latitude: number;
  @ApiProperty({ example: 10.76 }) longitude: number;
  @ApiProperty({ description: 'Prix moyen en millimes (mode PRIX) ou indice (mode INDICE)', example: 1979 })
  valeur: number;
  @ApiProperty({ description: 'Écart en % avec la moyenne nationale', example: -8 }) ecart: number;
  @ApiProperty({ example: 10 }) nombreReleves: number;
  @ApiProperty({ type: () => [MarcheCarte], description: 'Du moins cher au plus cher' }) marches: MarcheCarte[];
}

export class DonneesCarte {
  @ApiProperty({ enum: ['PRIX', 'INDICE'], example: 'PRIX' }) mode: ModeCarte;
  @ApiPropertyOptional({ type: () => Produit, nullable: true }) produit: Produit | null;
  @ApiProperty({ description: 'Moyenne nationale (millimes en mode PRIX, 100 en mode INDICE)', example: 2151 })
  moyenneNationale: number | null;
  @ApiProperty({ type: () => [VilleCarte], description: 'Villes de la moins chère à la plus chère' }) villes: VilleCarte[];
  @ApiProperty({ type: () => [MarcheCarte], description: 'Les 5 marchés les moins chers' }) marchesMoinsChers: MarcheCarte[];
}

const ecartEnPourcent = (valeur: number, reference: number) =>
  Math.round(((valeur - reference) / reference) * 1000) / 10;

/**
 * Calcule les données de la carte.
 * @param releves relevés récents et non signalés (tous produits, ou du seul produit choisi)
 * @param produit produit choisi, ou null pour le mode INDICE
 */
export function calculerCarte(releves: RelevePrix[], produit: Produit | null): DonneesCarte {
  const mode: ModeCarte = produit ? 'PRIX' : 'INDICE';

  // Valeur de chaque relevé : son prix (mode PRIX) ou son indice par rapport à la moyenne du produit (mode INDICE).
  let valeurs: { releve: RelevePrix; valeur: number }[];
  if (produit) {
    valeurs = releves.map((releve) => ({ releve, valeur: releve.prixMillimes }));
  } else {
    const moyenneParProduit = new Map<number, number>();
    const prixParProduit = new Map<number, number[]>();
    for (const r of releves) {
      prixParProduit.set(r.produit.id, [...(prixParProduit.get(r.produit.id) ?? []), r.prixMillimes]);
    }
    for (const [id, prix] of prixParProduit) moyenneParProduit.set(id, moyenne(prix)!);
    valeurs = releves.map((releve) => ({
      releve,
      valeur: (releve.prixMillimes / moyenneParProduit.get(releve.produit.id)!) * 100,
    }));
  }

  const reference = mode === 'PRIX' ? moyenne(valeurs.map((v) => v.valeur)) : 100;
  if (reference === null || valeurs.length === 0) {
    return { mode, produit, moyenneNationale: null, villes: [], marchesMoinsChers: [] };
  }

  // Regroupement par marché.
  const parMarche = new Map<number, { marche: Marche; valeurs: number[] }>();
  for (const { releve, valeur } of valeurs) {
    const groupe = parMarche.get(releve.marche.id) ?? { marche: releve.marche, valeurs: [] };
    groupe.valeurs.push(valeur);
    parMarche.set(releve.marche.id, groupe);
  }

  const marches: (MarcheCarte & { cleVille: string })[] = [];
  for (const { marche, valeurs: vs } of parMarche.values()) {
    const position = coordonneesMarche(marche.ville, marche.id);
    if (!position) continue; // ville inconnue : le marché ne peut pas être placé sur la carte
    const valeur = Math.round(moyenne(vs)!);
    marches.push({
      marche,
      cleVille: normaliserVille(marche.ville),
      latitude: position[0],
      longitude: position[1],
      valeur,
      ecart: ecartEnPourcent(valeur, reference),
      nombreReleves: vs.length,
    });
  }
  marches.sort((a, b) => a.valeur - b.valeur);

  // Regroupement par ville (moyenne de tous les relevés de la ville).
  const parVille = new Map<string, VilleCarte & { toutesValeurs: number[] }>();
  for (const { releve, valeur } of valeurs) {
    const cle = normaliserVille(releve.marche.ville);
    const centre = coordonneesVille(releve.marche.ville);
    if (!centre) continue;
    const ville = parVille.get(cle) ?? {
      ville: releve.marche.ville,
      latitude: centre[0],
      longitude: centre[1],
      valeur: 0,
      ecart: 0,
      nombreReleves: 0,
      marches: [],
      toutesValeurs: [],
    };
    ville.toutesValeurs.push(valeur);
    parVille.set(cle, ville);
  }

  const villes: VilleCarte[] = [...parVille.entries()]
    .map(([cle, { toutesValeurs, ...ville }]) => {
      const valeur = Math.round(moyenne(toutesValeurs)!);
      return {
        ...ville,
        valeur,
        ecart: ecartEnPourcent(valeur, reference),
        nombreReleves: toutesValeurs.length,
        marches: marches.filter((m) => m.cleVille === cle).map(({ cleVille: _, ...m }) => m),
      };
    })
    .sort((a, b) => a.valeur - b.valeur);

  return {
    mode,
    produit,
    moyenneNationale: Math.round(reference),
    villes,
    marchesMoinsChers: marches.slice(0, 5).map(({ cleVille: _, ...m }) => m),
  };
}
