import { Marche } from '../marches/entities/marche.entity.js';
import { CategorieProduit, Produit, UniteProduit } from '../produits/entities/produit.entity.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import { calculerStatistiques, calculerTendance, decalerDate, estPlausible } from './statistiques.js';

const produit = { id: 1, nom: 'Tomate', categorie: CategorieProduit.LEGUME, unite: UniteProduit.KG } as Produit;
const marche = (id: number) => ({ id, nom: `M${id}`, ville: 'Tunis', gouvernorat: 'Tunis' }) as Marche;
let compteur = 0;
const releve = (prix: number, date: string, marcheId = 1) =>
  ({ id: ++compteur, prixMillimes: prix, dateReleve: date, marche: marche(marcheId), produit, signale: false }) as RelevePrix;

describe('statistiques', () => {
  it('décale une date', () => {
    expect(decalerDate('2026-12-01', -1)).toBe('2026-11-30');
    expect(decalerDate('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('accepte tout prix tant qu’il y a moins de 3 relevés', () => {
    expect(estPlausible(99999, [1000, 1000])).toBe(true);
  });

  it('refuse un prix plus de 3 fois supérieur ou inférieur à la moyenne', () => {
    const existants = [2000, 2200, 1800];
    expect(estPlausible(2500, existants)).toBe(true);
    expect(estPlausible(6001, existants)).toBe(false);
    expect(estPlausible(600, existants)).toBe(false);
  });

  it('calcule la tendance en % entre deux semaines', () => {
    const ref = '2026-12-14';
    const releves = [releve(2000, '2026-12-02'), releve(2000, '2026-12-05'), releve(2200, '2026-12-10'), releve(2200, '2026-12-14')];
    expect(calculerTendance(releves, ref)).toBe(10);
  });

  it('renvoie une tendance nulle sans données sur la semaine précédente', () => {
    expect(calculerTendance([releve(2000, '2026-12-14')], '2026-12-14')).toBeNull();
  });

  it('trie les marchés du moins cher au plus cher et donne le moins cher', () => {
    const stats = calculerStatistiques(
      produit,
      [releve(3000, '2026-12-10', 1), releve(3200, '2026-12-11', 1), releve(2500, '2026-12-11', 2)],
      '2026-12-14',
    );
    expect(stats.nombreReleves).toBe(3);
    expect(stats.prixMin).toBe(2500);
    expect(stats.prixMax).toBe(3200);
    expect(stats.prixMoyen).toBe(2900);
    expect(stats.moinsCher?.marche.id).toBe(2);
    expect(stats.parMarche.map((p) => p.prixMoyen)).toEqual([2500, 3100]);
    expect(stats.parMarche[1].dernierPrix).toBe(3200);
    expect(stats.historique).toEqual([
      { date: '2026-12-10', prixMoyen: 3000 },
      { date: '2026-12-11', prixMoyen: 2850 },
    ]);
  });

  it('gère un produit sans relevé', () => {
    const stats = calculerStatistiques(produit, []);
    expect(stats.prixMoyen).toBeNull();
    expect(stats.moinsCher).toBeNull();
  });
});
