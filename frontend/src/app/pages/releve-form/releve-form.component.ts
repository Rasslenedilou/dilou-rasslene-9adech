import { Component, DestroyRef, inject, Input, numberAttribute, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { filter, of, switchMap } from 'rxjs';
import { ProduitService, ReleveService, StatistiquesService } from '../../core/services/api.services';
import { NotificationService } from '../../core/services/notification.service';
import { PrixStore } from '../../core/store/prix.store';
import { Produit, ReleveSaisie } from '../../models/models';
import { DinarPipe, UnitePipe } from '../../shared/pipes/pipes';
import { dateDuJour, dateNonFutureValidator, prixPlausibleValidator } from '../../shared/validators/validators';

/**
 * Formulaire réactif pour signaler un prix (/releves/nouveau) ou modifier son relevé (/releves/:id/modifier).
 *
 * Validation :
 *  - validateurs standards : required, min, max ;
 *  - validateurs personnalisés : prixPlausibleValidator (prix cohérent avec la moyenne du produit)
 *    et dateNonFutureValidator.
 */
@Component({
  selector: 'app-releve-form',
  imports: [ReactiveFormsModule, RouterLink, DinarPipe, UnitePipe],
  templateUrl: './releve-form.component.html',
  styles: `
    .formulaire { max-width: 34rem; margin-inline: auto; }
    .deux { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); }
    .indice { background: var(--surface-2); border-radius: 10px; padding: 0.6rem 0.8rem; }
  `,
})
export class ReleveFormComponent implements OnInit {
  private readonly produitService = inject(ProduitService);
  private readonly releveService = inject(ReleveService);
  private readonly statistiquesService = inject(StatistiquesService);
  private readonly notifications = inject(NotificationService);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  protected readonly store = inject(PrixStore);

  /** Paramètre de route :id (mode modification). */
  @Input({ transform: numberAttribute }) id?: number;
  /** Paramètres de requête ?produitId= et ?marcheId= pour pré-remplir le formulaire. */
  @Input({ transform: numberAttribute }) produitId?: number;
  @Input({ transform: numberAttribute }) marcheId?: number;

  protected readonly produits = signal<Produit[]>([]);
  protected readonly produitChoisi = signal<Produit | null>(null);
  /** Prix moyen récent du produit choisi, en millimes : utilisé par le validateur personnalisé. */
  protected readonly moyenne = signal<number | null>(null);
  protected readonly envoi = signal(false);
  protected readonly aujourdHui = dateDuJour();

  protected readonly form = inject(FormBuilder).group({
    produitId: [null as number | null, Validators.required],
    marcheId: [null as number | null, Validators.required],
    prix: [
      null as number | null,
      [Validators.required, Validators.min(0.001), Validators.max(1000), prixPlausibleValidator(() => this.moyenne())],
    ],
    dateReleve: [dateDuJour(), [Validators.required, dateNonFutureValidator()]],
  });

  get modeModification(): boolean {
    return !!this.id;
  }

  ngOnInit(): void {
    if (this.store.marches().length === 0) this.store.chargerMarches();

    this.produitService.lister().subscribe((produits) => {
      this.produits.set(produits);
      this.mettreAJourProduitChoisi(this.form.controls.produitId.value);
    });

    // Quand le produit change, on récupère son prix moyen puis on revalide le prix saisi.
    this.form.controls.produitId.valueChanges
      .pipe(
        switchMap((id) => {
          this.mettreAJourProduitChoisi(id);
          this.moyenne.set(null);
          return id ? this.statistiquesService.produit(Number(id)) : of(null);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((stats) => {
        this.moyenne.set(stats?.prixMoyen ?? null);
        this.form.controls.prix.updateValueAndValidity();
      });

    if (this.modeModification) {
      this.releveService
        .obtenir(this.id!)
        .pipe(filter(Boolean))
        .subscribe((releve) =>
          this.form.setValue({
            produitId: releve.produit.id,
            marcheId: releve.marche.id,
            prix: releve.prixMillimes / 1000,
            dateReleve: releve.dateReleve,
          }),
        );
    } else {
      this.form.patchValue({ produitId: this.produitId || null, marcheId: this.marcheId || null });
    }
  }

  protected valider(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const valeurs = this.form.getRawValue();
    const saisie: ReleveSaisie = {
      produitId: Number(valeurs.produitId),
      marcheId: Number(valeurs.marcheId),
      prixMillimes: Math.round(Number(valeurs.prix) * 1000),
      dateReleve: valeurs.dateReleve!,
    };

    this.envoi.set(true);
    const requete = this.modeModification
      ? this.releveService.modifier(this.id!, saisie)
      : this.releveService.creer(saisie);

    requete.subscribe({
      next: (releve) => {
        this.notifications.succes(this.modeModification ? 'Relevé modifié.' : 'Merci ! Votre prix a été partagé.');
        this.store.chargerApercu();
        void this.router.navigate(this.modeModification ? ['/mes-releves'] : ['/produits', releve.produit.id]);
      },
      error: () => this.envoi.set(false),
    });
  }

  private mettreAJourProduitChoisi(id: number | null): void {
    this.produitChoisi.set(this.produits().find((p) => p.id === Number(id)) ?? null);
  }
}
