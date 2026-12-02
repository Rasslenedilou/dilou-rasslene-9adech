import { ModeCarte, UniteProduit } from '../../../models/models';
import { DinarPipe } from '../../pipes/pipes';

/** Écart (en %) au-delà duquel la couleur est saturée (vert vif ou rouge vif). */
export const ECART_MAX = 15;

/**
 * Couleur d'un écart de prix par rapport à la moyenne nationale :
 * vert = moins cher, jaune = dans la moyenne, rouge = plus cher.
 * La teinte HSL passe de 130 (vert) à 0 (rouge).
 */
export function couleurEcart(ecart: number): string {
  const t = Math.min(Math.max((ecart + ECART_MAX) / (2 * ECART_MAX), 0), 1);
  const teinte = Math.round(130 * (1 - t));
  return `hsl(${teinte} 70% 42%)`;
}

/** Texte d'un écart : -4.5 → « −4,5 % », 3 → « +3 % », 0 → « moyenne ». */
export function texteEcart(ecart: number): string {
  if (ecart === 0) return 'moyenne';
  const valeur = Math.abs(ecart).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  return `${ecart < 0 ? '−' : '+'}${valeur} %`;
}

const dinar = new DinarPipe();

/** Libellé court d'une valeur de la carte : un prix (mode PRIX) ou un écart (mode INDICE). */
export function libelleValeur(valeur: number, ecart: number, mode: ModeCarte, unite?: UniteProduit): string {
  return mode === 'PRIX' ? dinar.transform(valeur, unite) : texteEcart(ecart);
}

/** Distance (en degrés) en dessous de laquelle deux villes sont jugées « proches » sur la carte. */
const DISTANCE_PROCHE = 0.8;

/**
 * Côté où placer l'étiquette d'une ville : au-dessus si elle est isolée,
 * sinon du côté opposé à sa voisine la plus proche (ex. Tunis à gauche, Ariana à droite).
 */
export function directionEtiquette(
  ville: { ville: string; latitude: number; longitude: number },
  villes: { ville: string; latitude: number; longitude: number }[],
): 'top' | 'left' | 'right' {
  let voisine: (typeof villes)[number] | null = null;
  let distanceMin = Infinity;
  for (const autre of villes) {
    if (autre.ville === ville.ville) continue;
    const d = Math.hypot(autre.latitude - ville.latitude, autre.longitude - ville.longitude);
    if (d < distanceMin) {
      distanceMin = d;
      voisine = autre;
    }
  }
  if (!voisine || distanceMin > DISTANCE_PROCHE) return 'top';
  return ville.longitude <= voisine.longitude ? 'left' : 'right';
}
