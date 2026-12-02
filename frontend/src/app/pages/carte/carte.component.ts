import { Component, computed, inject, Input, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ProduitService, StatistiquesService } from '../../core/services/api.services';
import { CATEGORIES } from '../../models/models';
import { CarteTunisieComponent } from '../../shared/components/carte-tunisie/carte-tunisie.component';
import { couleurEcart, libelleValeur, texteEcart } from '../../shared/components/carte-tunisie/carte.utils';
import { CategoriePipe, DinarPipe, UnitePipe } from '../../shared/pipes/pipes';

/**
 * Page /carte?produitId= : carte interactive des prix en Tunisie.
 * - sans produit : quelles villes et quels marchés sont les moins chers en général (indice) ;
 * - avec un produit : prix moyen par ville et prix de chaque marché.
 */
@Component({
  selector: 'app-carte',
  imports: [CarteTunisieComponent, RouterLink, DinarPipe, UnitePipe, CategoriePipe],
  templateUrl: './carte.component.html',
  styleUrl: './carte.component.css',
})
export class CarteComponent {
  private readonly statistiquesService = inject(StatistiquesService);
  private readonly produitService = inject(ProduitService);
  private readonly router = inject(Router);

  protected readonly couleurEcart = couleurEcart;
  protected readonly texteEcart = texteEcart;
  protected readonly categories = CATEGORIES;

  protected readonly produitId = signal<number | null>(null);
  protected readonly villeSelectionnee = signal<string | null>(null);

  /** Paramètre de requête ?produitId= (lien partageable vers la carte d'un produit). */
  @Input({ alias: 'produitId', transform: numberAttribute }) set produitIdParam(valeur: number) {
    this.produitId.set(Number.isNaN(valeur) ? null : valeur);
  }

  protected readonly produits = rxResource({ stream: () => this.produitService.lister() });

  /** Produits regroupés par catégorie pour le menu déroulant. */
  protected readonly produitsParCategorie = computed(() =>
    this.categories
      .map((categorie) => ({ categorie, produits: (this.produits.value() ?? []).filter((p) => p.categorie === categorie) }))
      .filter((g) => g.produits.length > 0),
  );

  /** Données de la carte, rechargées automatiquement quand le produit change. */
  protected readonly carte = rxResource({
    params: () => this.produitId() ?? 0,
    stream: ({ params }) => this.statistiquesService.carte(params || undefined),
  });

  protected readonly villeDetail = computed(
    () => this.carte.value()?.villes.find((v) => v.ville === this.villeSelectionnee()) ?? null,
  );

  protected readonly unite = computed(() => this.carte.value()?.produit?.unite);

  /** Écart entre la ville la moins chère et la plus chère, en %. */
  protected readonly ecartVilles = computed(() => {
    const villes = this.carte.value()?.villes ?? [];
    if (villes.length < 2) return null;
    return Math.round(((villes[villes.length - 1].valeur - villes[0].valeur) / villes[0].valeur) * 100);
  });

  protected choisirProduit(valeur: string): void {
    const id = Number(valeur) || null;
    this.produitId.set(id);
    this.villeSelectionnee.set(null);
    void this.router.navigate([], { queryParams: { produitId: id }, replaceUrl: true });
  }

  /** Réagit à l'@Output villeChoisie de la carte et aux clics dans le panneau. */
  protected choisirVille(ville: string | null): void {
    this.villeSelectionnee.set(ville);
  }

  protected libelle(valeur: number, ecart: number): string {
    return libelleValeur(valeur, ecart, this.carte.value()?.mode ?? 'PRIX', this.unite());
  }
}
