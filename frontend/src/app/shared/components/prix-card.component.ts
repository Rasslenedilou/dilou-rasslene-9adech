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
    :host { display: block; }
    .prix-card {
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
      width: 100%;
      height: 100%;
      text-align: left;
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    /* Reflet coloré qui apparaît doucement au survol. */
    .prix-card::before {
      content: '';
      position: absolute;
      inset: -40% -40% auto auto;
      width: 70%;
      aspect-ratio: 1;
      border-radius: 50%;
      background: radial-gradient(circle, color-mix(in srgb, var(--accent) 30%, transparent), transparent 70%);
      opacity: 0;
      transition: opacity 0.5s var(--lisse), transform 0.6s var(--lisse);
      pointer-events: none;
    }
    .prix-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--ombre-haute);
      border-color: color-mix(in srgb, var(--primaire) 35%, transparent);
    }
    .prix-card:hover::before {
      opacity: 1;
      transform: translate(-10%, 10%);
    }
    .categorie {
      letter-spacing: 0.02em;
    }
    .nom {
      font-size: 1.1rem;
      font-weight: 500;
    }
    .prix {
      font-size: 1.6rem;
      font-weight: 600;
      letter-spacing: -0.02em;
      font-variant-numeric: tabular-nums;
      color: var(--primaire);
    }
  `,
})
export class PrixCardComponent {
  @Input({ required: true }) apercu!: ApercuProduit;
  @Output() selectionner = new EventEmitter<Produit>();
}
