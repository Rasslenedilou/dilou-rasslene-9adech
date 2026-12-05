import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrixStore } from '../../core/store/prix.store';

/** Liste des marchés regroupés par ville (computed du store). */
@Component({
  selector: 'app-marches',
  imports: [RouterLink],
  template: `
    <div class="conteneur page pile">
      <header>
        <h1>Les marchés</h1>
        <p class="doux">{{ store.marches().length }} marchés suivis dans {{ store.villes().length }} villes.</p>
      </header>

      @for (groupe of store.marchesParVille(); track groupe.ville) {
        <section>
          <h2>📍 {{ groupe.ville }}</h2>
          <div class="grille">
            @for (marche of groupe.marches; track marche.id) {
              <a class="carte lien-marche" [routerLink]="['/marches', marche.id]">
                <strong>{{ marche.nom }}</strong>
                <span class="petit doux">Gouvernorat de {{ marche.gouvernorat }}</span>
              </a>
            }
          </div>
        </section>
      } @empty {
        <p class="chargement">Chargement des marchés…</p>
      }
    </div>
  `,
  styles: `
    h2 { font-size: 1.15rem; margin-top: 0.5rem; }
    .lien-marche { display: flex; flex-direction: column; gap: 0.25rem; text-decoration: none; color: inherit; }
    .lien-marche:hover { transform: translateY(-3px); box-shadow: var(--ombre-haute); border-color: color-mix(in srgb, var(--primaire) 35%, transparent); }
  `,
})
export class MarchesComponent implements OnInit {
  protected readonly store = inject(PrixStore);

  ngOnInit(): void {
    this.store.chargerMarches();
  }
}
