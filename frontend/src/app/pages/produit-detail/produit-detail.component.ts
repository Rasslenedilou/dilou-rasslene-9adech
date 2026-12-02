import { Component, computed, inject, Input, numberAttribute, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ReleveService, StatistiquesService } from '../../core/services/api.services';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { PrixStore } from '../../core/store/prix.store';
import { RelevePrix } from '../../models/models';
import { CourbePrixComponent } from '../../shared/components/courbe-prix.component';
import { RelevesTableComponent } from '../../shared/components/releves-table.component';
import { CategoriePipe, DinarPipe, TendancePipe, UnitePipe } from '../../shared/pipes/pipes';

/**
 * Détail d'un produit : route /produits/:id.
 * Le paramètre de route `id` (et le paramètre de requête `ville`) arrivent directement
 * dans les @Input grâce à withComponentInputBinding().
 */
@Component({
  selector: 'app-produit-detail',
  imports: [RouterLink, FormsModule, DinarPipe, TendancePipe, CategoriePipe, UnitePipe, CourbePrixComponent, RelevesTableComponent],
  templateUrl: './produit-detail.component.html',
  styleUrl: './produit-detail.component.css',
})
export class ProduitDetailComponent {
  private readonly statistiquesService = inject(StatistiquesService);
  private readonly releveService = inject(ReleveService);
  private readonly notifications = inject(NotificationService);
  protected readonly auth = inject(AuthService);
  protected readonly store = inject(PrixStore);

  protected readonly produitId = signal(0);
  protected readonly ville = signal('');

  @Input({ transform: numberAttribute }) set id(valeur: number) {
    this.produitId.set(valeur);
  }

  /** Paramètre de requête ?ville= (alias car le signal interne s'appelle déjà `ville`). */
  @Input({ alias: 'ville' }) set villeParam(valeur: string | undefined) {
    this.ville.set(valeur ?? '');
  }

  /** Statistiques rechargées automatiquement quand le produit ou la ville changent. */
  protected readonly stats = rxResource({
    params: () => ({ id: this.produitId(), ville: this.ville() }),
    stream: ({ params }) => this.statistiquesService.produit(params.id, params.ville || undefined),
  });

  protected readonly releves = rxResource({
    params: () => ({ produitId: this.produitId(), ville: this.ville() }),
    stream: ({ params }) =>
      this.releveService.lister({ produitId: params.produitId, ville: params.ville || undefined, limite: 15 }),
  });

  /** Écart entre le marché le plus cher et le moins cher, en %. */
  protected readonly ecart = computed(() => {
    const marches = this.stats.value()?.parMarche ?? [];
    if (marches.length < 2) return null;
    const min = marches[0].prixMoyen;
    const max = marches[marches.length - 1].prixMoyen;
    return Math.round(((max - min) / min) * 100);
  });

  constructor() {
    if (this.store.villes().length === 0) this.store.chargerMarches();
  }

  protected signaler(releve: RelevePrix): void {
    if (!confirm(`Signaler le prix de ${releve.prixMillimes / 1000} DT comme suspect ?`)) return;
    this.releveService.signaler(releve.id).subscribe(() => {
      this.notifications.succes('Merci ! Le relevé a été signalé aux modérateurs.');
      this.releves.reload();
      this.stats.reload();
    });
  }
}
