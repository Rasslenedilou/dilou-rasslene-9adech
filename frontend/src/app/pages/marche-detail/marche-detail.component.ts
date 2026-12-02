import { Component, computed, inject, Input, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { MarcheService, ReleveService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { RelevePrix } from '../../models/models';
import { RelevesTableComponent } from '../../shared/components/releves-table.component';

/** Détail d'un marché (route /marches/:id) et ses derniers relevés. */
@Component({
  selector: 'app-marche-detail',
  imports: [RouterLink, RelevesTableComponent],
  template: `
    <div class="conteneur page pile">
      <a routerLink="/marches" class="petit">← Tous les marchés</a>

      @if (marche.error()) {
        <div class="carte vide"><p>Ce marché est introuvable.</p><a class="bouton" routerLink="/marches">Voir les marchés</a></div>
      } @else if (marche.value(); as m) {
        <header class="ligne entre">
          <div>
            <span class="petit doux">📍 {{ m.ville }} · gouvernorat de {{ m.gouvernorat }}</span>
            <h1>{{ m.nom }}</h1>
          </div>
          <a class="bouton" routerLink="/releves/nouveau" [queryParams]="{ marcheId: m.id }">+ Signaler un prix ici</a>
        </header>

        <section class="carte">
          <h2>Derniers prix relevés</h2>
          <p class="petit doux">{{ nombreProduits() }} produits différents relevés récemment dans ce marché.</p>
          <app-releves-table
            [releves]="releves.value() ?? []"
            [afficherMarche]="false"
            [peutSignaler]="auth.estConnecte()"
            (signaler)="signaler($event)"
          />
        </section>
      } @else {
        <p class="chargement">Chargement…</p>
      }
    </div>
  `,
  styles: `h2 { font-size: 1.15rem; }`,
})
export class MarcheDetailComponent {
  private readonly marcheService = inject(MarcheService);
  private readonly releveService = inject(ReleveService);
  private readonly notifications = inject(NotificationService);
  protected readonly auth = inject(AuthService);

  private readonly marcheId = signal(0);

  @Input({ transform: numberAttribute }) set id(valeur: number) {
    this.marcheId.set(valeur);
  }

  protected readonly marche = rxResource({
    params: () => this.marcheId(),
    stream: ({ params }) => this.marcheService.obtenir(params),
  });

  protected readonly releves = rxResource({
    params: () => this.marcheId(),
    stream: ({ params }) => this.releveService.lister({ marcheId: params, limite: 40 }),
  });

  protected readonly nombreProduits = computed(
    () => new Set((this.releves.value() ?? []).map((r) => r.produit.id)).size,
  );

  protected signaler(releve: RelevePrix): void {
    if (!confirm('Signaler ce prix comme suspect ?')) return;
    this.releveService.signaler(releve.id).subscribe(() => {
      this.notifications.succes('Merci ! Le relevé a été signalé.');
      this.releves.reload();
    });
  }
}
