import { Component, computed, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { ReleveService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PrixStore } from '../../core/store/prix.store';
import { RelevePrix } from '../../models/models';
import { RelevesTableComponent } from '../../shared/components/releves-table.component';

/** Relevés de l'utilisateur connecté, avec modification et suppression (route protégée par authGuard). */
@Component({
  selector: 'app-mes-releves',
  imports: [RouterLink, RelevesTableComponent],
  template: `
    <div class="conteneur page pile">
      <header class="ligne entre">
        <div>
          <h1>Mes relevés</h1>
          <p class="doux">{{ nombre() }} prix partagés par {{ auth.utilisateur()?.nomAffiche }}. Merci !</p>
        </div>
        <a class="bouton" routerLink="/releves/nouveau">+ Signaler un prix</a>
      </header>

      <section class="carte">
        @if (releves.isLoading() && !releves.hasValue()) {
          <p class="chargement">Chargement…</p>
        } @else {
          <app-releves-table
            [releves]="releves.value() ?? []"
            [peutModifier]="true"
            messageVide="Vous n'avez encore partagé aucun prix."
            (modifier)="modifier($event)"
            (supprimer)="supprimer($event)"
          />
        }
      </section>
    </div>
  `,
})
export class MesRelevesComponent {
  private readonly releveService = inject(ReleveService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly store = inject(PrixStore);
  protected readonly auth = inject(AuthService);

  protected readonly releves = rxResource({
    stream: () => this.releveService.lister({ mesReleves: true, limite: 200 }),
  });

  protected readonly nombre = computed(() => this.releves.value()?.length ?? 0);

  protected modifier(releve: RelevePrix): void {
    void this.router.navigate(['/releves', releve.id, 'modifier']);
  }

  protected supprimer(releve: RelevePrix): void {
    if (!confirm(`Supprimer votre relevé « ${releve.produit.nom} » du ${releve.dateReleve} ?`)) return;
    this.releveService.supprimer(releve.id).subscribe(() => {
      this.notifications.succes('Relevé supprimé.');
      this.releves.reload();
      this.store.chargerApercu();
    });
  }
}
