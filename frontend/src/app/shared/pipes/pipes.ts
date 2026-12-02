import { Pipe, PipeTransform } from '@angular/core';
import { CategorieProduit, UniteProduit } from '../../models/models';

/**
 * Affiche un prix stocké en millimes au format tunisien.
 * Le dinar a 3 décimales : 2800 → « 2,800 DT », 13500 → « 13,500 DT ».
 * Usage : {{ releve.prixMillimes | dinar }}  ou  {{ prix | dinar: 'KG' }} → « 2,800 DT/kg »
 */
@Pipe({ name: 'dinar' })
export class DinarPipe implements PipeTransform {
  transform(millimes: number | null | undefined, unite?: UniteProduit): string {
    if (millimes === null || millimes === undefined || Number.isNaN(millimes)) return '—';
    const signe = millimes < 0 ? '-' : '';
    const absolu = Math.abs(Math.round(millimes));
    const dinars = Math.floor(absolu / 1000)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    const reste = (absolu % 1000).toString().padStart(3, '0');
    const suffixe = unite ? `/${UNITE_COURTE[unite]}` : '';
    return `${signe}${dinars},${reste} DT${suffixe}`;
  }
}

const UNITE_COURTE: Record<UniteProduit, string> = { KG: 'kg', PIECE: 'pièce', LITRE: 'L', BOTTE: 'botte' };

/**
 * Affiche une évolution de prix en pourcentage avec une flèche.
 * 4.2 → « ↑ +4,2 % » ; -3 → « ↓ −3 % » ; 0 → « = 0 % » ; null → « — »
 */
@Pipe({ name: 'tendance' })
export class TendancePipe implements PipeTransform {
  transform(pourcentage: number | null | undefined): string {
    if (pourcentage === null || pourcentage === undefined) return '—';
    const valeur = Math.abs(pourcentage).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
    if (pourcentage > 0) return `↑ +${valeur} %`;
    if (pourcentage < 0) return `↓ −${valeur} %`;
    return '= 0 %';
  }
}

const CATEGORIES: Record<CategorieProduit, string> = {
  LEGUME: '🥬 Légumes',
  FRUIT: '🍊 Fruits',
  VIANDE: '🥩 Viandes',
  POISSON: '🐟 Poissons',
  LAITIER: '🥛 Produits laitiers',
  EPICERIE: '🫒 Épicerie',
};

/** Libellé lisible d'une catégorie : 'LEGUME' → « 🥬 Légumes ». */
@Pipe({ name: 'categorie' })
export class CategoriePipe implements PipeTransform {
  transform(categorie: CategorieProduit | null | undefined): string {
    return categorie ? CATEGORIES[categorie] : '';
  }
}

const UNITES: Record<UniteProduit, string> = { KG: 'le kilo', PIECE: 'la pièce', LITRE: 'le litre', BOTTE: 'la botte' };

/** Libellé lisible d'une unité : 'KG' → « le kilo ». */
@Pipe({ name: 'unite' })
export class UnitePipe implements PipeTransform {
  transform(unite: UniteProduit | null | undefined): string {
    return unite ? UNITES[unite] : '';
  }
}
