import { Marche } from '../marches/entities/marche.entity.js';
import { coordonneesVille, normaliserVille } from '../marches/villes-tunisie.js';
import { CategorieProduit, Produit, UniteProduit } from '../produits/entities/produit.entity.js';
import { calculerCarte } from './carte.js';
import { RelevePrix } from './entities/releve-prix.entity.js';

const produit = (id: number) =>
  ({ id, nom: `P${id}`, categorie: CategorieProduit.LEGUME, unite: UniteProduit.KG }) as Produit;
const marche = (id: number, ville: string) => ({ id, nom: `M${id}`, ville, gouvernorat: ville }) as Marche;
let n = 0;
const releve = (p: Produit, m: Marche, prix: number) =>
  ({ id: ++n, produit: p, marche: m, prixMillimes: prix, dateReleve: '2026-12-01', signale: false }) as RelevePrix;

const tomate = produit(1);
const huile = produit(2);
const tunis1 = marche(1, 'Tunis');
const tunis2 = marche(2, 'Tunis');
const sfax = marche(3, 'Sfax');
const inconnu = marche(4, 'Atlantis');

describe('villes de Tunisie', () => {
  it('normalise les noms de ville (accents, casse, espaces)', () => {
    expect(normaliserVille('  Gabès ')).toBe('gabes');
    expect(coordonneesVille('GABES')).toEqual(coordonneesVille('Gabès'));
    expect(coordonneesVille('Atlantis')).toBeNull();
  });
});

describe('calculerCarte', () => {
  it('mode PRIX : prix moyen par ville et par marché, du moins cher au plus cher', () => {
    const carte = calculerCarte(
      [releve(tomate, tunis1, 2400), releve(tomate, tunis2, 2200), releve(tomate, sfax, 1900), releve(tomate, sfax, 1900)],
      tomate,
    );
    expect(carte.mode).toBe('PRIX');
    expect(carte.moyenneNationale).toBe(2100);
    expect(carte.villes.map((v) => [v.ville, v.valeur])).toEqual([
      ['Sfax', 1900],
      ['Tunis', 2300],
    ]);
    expect(carte.villes[0].ecart).toBe(-9.5);
    expect(carte.villes[1].marches.map((m) => m.valeur)).toEqual([2200, 2400]);
    expect(carte.marchesMoinsChers[0].marche.id).toBe(3);
  });

  it('mode INDICE : compare les marchés tous produits confondus (100 = moyenne nationale)', () => {
    // Sfax est 10 % moins cher que Tunis sur chaque produit, même si les prix des produits diffèrent beaucoup.
    const carte = calculerCarte(
      [
        releve(tomate, tunis1, 2000),
        releve(tomate, sfax, 1800),
        releve(huile, tunis1, 20000),
        releve(huile, sfax, 18000),
      ],
      null,
    );
    expect(carte.mode).toBe('INDICE');
    expect(carte.moyenneNationale).toBe(100);
    expect(carte.villes.map((v) => [v.ville, v.valeur])).toEqual([
      ['Sfax', 95],
      ['Tunis', 105],
    ]);
    expect(carte.marchesMoinsChers.map((m) => m.marche.ville)).toEqual(['Sfax', 'Tunis']);
  });

  it('ignore les marchés dont la ville est inconnue', () => {
    const carte = calculerCarte([releve(tomate, inconnu, 2000), releve(tomate, sfax, 1900)], tomate);
    expect(carte.villes.map((v) => v.ville)).toEqual(['Sfax']);
  });

  it('place les marchés d’une même ville à des positions différentes', () => {
    const carte = calculerCarte([releve(tomate, tunis1, 2000), releve(tomate, tunis2, 2000)], tomate);
    const [a, b] = carte.villes[0].marches;
    expect([a.latitude, a.longitude]).not.toEqual([b.latitude, b.longitude]);
  });

  it('renvoie une carte vide sans relevé', () => {
    expect(calculerCarte([], tomate)).toMatchObject({ villes: [], marchesMoinsChers: [], moyenneNationale: null });
  });
});
