import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ApercuProduit, Produit } from '../../models/models';
import { CategoriePipe, DinarPipe, TendancePipe } from '../pipes/pipes';

/**
 * Carte réutilisable affichant le prix moyen d'un produit et sa tendance.
 * - @Input  apercu      : les données à afficher (fournies par le parent)
 * - @Output selectionner : émis quand l'utilisateur clique, avec le produit choisi
 * Le composant ne sait pas ce qui se passe au clic : c'est le parent qui décide (navigation…).
 */
@Component({
  selector: 'app-prix-card',
  imports: [DinarPipe, TendancePipe, CategoriePipe],
  template: `
    <button type="button" class="carte prix-card" (click)="selectionner.emit(apercu.produit)">
      <span class="categorie petit doux">{{ apercu.produit.categorie | categorie }}</span>
      <strong class="nom">{{ apercu.produit.nom }}</strong>
      <span class="prix">{{ apercu.prixMoyen | dinar: apercu.produit.unite }}</span>
      <span class="ligne entre">
        <span
          class="badge"
          [class.hausse]="(apercu.tendance ?? 0) > 0"
          [class.baisse]="(apercu.tendance ?? 0) < 0"
          [attr.title]="'Évolution sur 7 jours'"
        >
          {{ apercu.tendance | tendance }}
        </span>
        <span class="petit doux">{{ apercu.nombreReleves }} relevés</span>
      </span>
    </button>
  `,
  styles: `
    .prix-card {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      width: 100%;
      text-align: left;
      font: inherit;
      color: inherit;
      cursor: pointer;
      transition: transform 0.15s, border-color 0.15s;
    }
    .prix-card:hover {
      transform: translateY(-2px);
      border-color: var(--primaire);
    }
    .nom {
      font-size: 1.1rem;
    }
    .prix {
      font-size: 1.5rem;
      font-weight: 800;
      font-variant-numeric: tabular-nums;
      color: var(--primaire);
    }
  `,
})
export class PrixCardComponent {
  @Input({ required: true }) apercu!: ApercuProduit;
  @Output() selectionner = new EventEmitter<Produit>();
}
