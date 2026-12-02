/**
 * Coordonnées (latitude, longitude) des principales villes tunisiennes :
 * les 24 chefs-lieux de gouvernorat et quelques grandes villes.
 * Elles servent à placer les marchés sur la carte.
 */
const VILLES: Record<string, [number, number]> = {
  tunis: [36.8065, 10.1815],
  ariana: [36.8625, 10.1956],
  'ben arous': [36.7531, 10.2189],
  manouba: [36.8101, 10.0956],
  nabeul: [36.4561, 10.7376],
  hammamet: [36.4, 10.6167],
  zaghouan: [36.4029, 10.1429],
  bizerte: [37.2744, 9.8739],
  beja: [36.7256, 9.1817],
  jendouba: [36.5011, 8.7802],
  'le kef': [36.1826, 8.7149],
  kef: [36.1826, 8.7149],
  siliana: [36.0849, 9.3708],
  sousse: [35.8256, 10.6084],
  monastir: [35.7643, 10.8113],
  mahdia: [35.5047, 11.0622],
  sfax: [34.7406, 10.7603],
  kairouan: [35.6781, 10.0963],
  kasserine: [35.1676, 8.8365],
  'sidi bouzid': [35.0382, 9.4849],
  gabes: [33.8815, 10.0982],
  medenine: [33.3549, 10.5055],
  djerba: [33.8756, 10.8575],
  zarzis: [33.5039, 11.1122],
  tataouine: [32.9297, 10.4518],
  gafsa: [34.425, 8.7842],
  tozeur: [33.9197, 8.1335],
  kebili: [33.7044, 8.969],
  'la marsa': [36.8782, 10.3247],
};

/** « Gabès », « GABES » et « gabes » donnent la même clé. */
export const normaliserVille = (ville: string): string =>
  ville
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .toLowerCase();

/** Coordonnées d'une ville, ou null si elle est inconnue. */
export function coordonneesVille(ville: string): [number, number] | null {
  return VILLES[normaliserVille(ville)] ?? null;
}

/**
 * Position d'un marché : le centre de sa ville, légèrement décalé selon son identifiant
 * pour que plusieurs marchés d'une même ville ne se superposent pas sur la carte.
 */
export function coordonneesMarche(ville: string, marcheId: number): [number, number] | null {
  const centre = coordonneesVille(ville);
  if (!centre) return null;
  const angle = (marcheId * 137.5 * Math.PI) / 180; // angle d'or : répartition régulière
  const rayon = 0.025;
  return [centre[0] + rayon * Math.sin(angle), centre[1] + rayon * Math.cos(angle)];
}
