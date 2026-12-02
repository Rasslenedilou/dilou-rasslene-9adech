import { computed, inject, Injectable, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import { ApercuProduit, CategorieProduit, Marche } from '../../models/models';
import { MarcheService, StatistiquesService } from '../services/api.services';

/**
 * État partagé de l'application, géré avec les Signals.
 * - les `signal()` contiennent l'état (données chargées, filtres choisis) ;
 * - les `computed()` en dérivent automatiquement des valeurs (listes filtrées, plus fortes hausses…).
 * Tous les composants qui lisent ces signaux se mettent à jour seuls quand l'état change.
 */
@Injectable({ providedIn: 'root' })
export class PrixStore {
  private readonly statistiquesService = inject(StatistiquesService);
  private readonly marcheService = inject(MarcheService);

  // --- État ---
  readonly apercu = signal<ApercuProduit[]>([]);
  readonly marches = signal<Marche[]>([]);
  readonly villes = signal<string[]>([]);
  readonly chargement = signal(false);
  readonly erreur = signal<string | null>(null);

  // --- Filtres choisis par l'utilisateur ---
  readonly ville = signal<string>('');
  readonly categorie = signal<CategorieProduit | ''>('');
  readonly recherche = signal('');

  // --- Valeurs dérivées ---
  readonly apercuFiltre = computed(() => {
    const categorie = this.categorie();
    const recherche = this.recherche().trim().toLowerCase();
    return this.apercu().filter(
      (a) =>
        (!categorie || a.produit.categorie === categorie) &&
        (!recherche || a.produit.nom.toLowerCase().includes(recherche)),
    );
  });

  /** Les 3 produits dont le prix a le plus augmenté cette semaine. */
  readonly plusFortesHausses = computed(() =>
    this.apercu()
      .filter((a) => (a.tendance ?? 0) > 0)
      .sort((a, b) => b.tendance! - a.tendance!)
      .slice(0, 3),
  );

  /** Les 3 produits dont le prix a le plus baissé cette semaine. */
  readonly plusFortesBaisses = computed(() =>
    this.apercu()
      .filter((a) => (a.tendance ?? 0) < 0)
      .sort((a, b) => a.tendance! - b.tendance!)
      .slice(0, 3),
  );

  readonly nombreReleves = computed(() => this.apercu().reduce((total, a) => total + a.nombreReleves, 0));

  readonly marchesParVille = computed(() => {
    const groupes = new Map<string, Marche[]>();
    for (const m of this.marches()) {
      groupes.set(m.ville, [...(groupes.get(m.ville) ?? []), m]);
    }
    return [...groupes.entries()].map(([ville, marches]) => ({ ville, marches }));
  });

  /** Charge l'aperçu des prix pour la ville sélectionnée. */
  chargerApercu(): void {
    this.chargement.set(true);
    this.erreur.set(null);
    this.statistiquesService.apercu(this.ville() || undefined).subscribe({
      next: (apercu) => {
        this.apercu.set(apercu);
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set('Impossible de charger les prix.');
        this.chargement.set(false);
      },
    });
  }

  /** Charge les marchés et les villes (référentiel). */
  chargerMarches(): void {
    forkJoin([this.marcheService.lister(), this.marcheService.villes()]).subscribe(([marches, villes]) => {
      this.marches.set(marches);
      this.villes.set(villes);
    });
  }

  choisirVille(ville: string): void {
    this.ville.set(ville);
    this.chargerApercu();
  }
}
