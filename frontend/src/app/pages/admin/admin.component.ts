import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MarcheService, ProduitService, ReleveService } from '../../core/services/api.services';
import { NotificationService } from '../../core/services/notification.service';
import { PrixStore } from '../../core/store/prix.store';
import { CATEGORIES, CategorieProduit, Marche, Produit, RelevePrix, UNITES, UniteProduit } from '../../models/models';
import { RelevesTableComponent } from '../../shared/components/releves-table.component';
import { CategoriePipe, UnitePipe } from '../../shared/pipes/pipes';

type Onglet = 'produits' | 'marches' | 'signales';

/**
 * Administration (route protégée par adminGuard) :
 * CRUD complet des produits et des marchés, et modération des relevés signalés.
 */
@Component({
  selector: 'app-admin',
  imports: [ReactiveFormsModule, RelevesTableComponent, CategoriePipe, UnitePipe],
  templateUrl: './admin.component.html',
  styles: `
    .onglets { display: flex; gap: 0.5rem; border-bottom: 1px solid var(--bordure); }
    .onglets button { background: none; border: 0; border-bottom: 3px solid transparent; padding: 0.6rem 0.9rem; font: inherit; font-weight: 600; color: var(--texte-doux); cursor: pointer; }
    .onglets button.actif { color: var(--primaire); border-color: var(--primaire); }
    .form-admin { display: grid; gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); align-items: end; }
    .actions { display: flex; gap: 0.4rem; justify-content: flex-end; }
  `,
})
export class AdminComponent implements OnInit {
  private readonly produitService = inject(ProduitService);
  private readonly marcheService = inject(MarcheService);
  private readonly releveService = inject(ReleveService);
  private readonly notifications = inject(NotificationService);
  private readonly store = inject(PrixStore);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly categories = CATEGORIES;
  protected readonly unites = UNITES;
  protected readonly onglet = signal<Onglet>('produits');
  protected readonly produits = signal<Produit[]>([]);
  protected readonly marches = signal<Marche[]>([]);
  protected readonly signales = signal<RelevePrix[]>([]);
  protected readonly produitEnEdition = signal<Produit | null>(null);
  protected readonly marcheEnEdition = signal<Marche | null>(null);

  protected readonly formProduit = this.fb.group({
    nom: ['', [Validators.required, Validators.maxLength(80)]],
    categorie: ['LEGUME' as CategorieProduit, Validators.required],
    unite: ['KG' as UniteProduit, Validators.required],
  });

  protected readonly formMarche = this.fb.group({
    nom: ['', [Validators.required, Validators.maxLength(100)]],
    ville: ['', [Validators.required, Validators.maxLength(60)]],
    gouvernorat: ['', [Validators.required, Validators.maxLength(60)]],
  });

  ngOnInit(): void {
    this.chargerProduits();
    this.chargerMarches();
    this.chargerSignales();
  }

  // ----- Produits -----
  protected enregistrerProduit(): void {
    if (this.formProduit.invalid) {
      this.formProduit.markAllAsTouched();
      return;
    }
    const valeurs = { ...this.formProduit.getRawValue(), nom: this.formProduit.getRawValue().nom.trim() };
    const enEdition = this.produitEnEdition();
    const requete = enEdition ? this.produitService.modifier(enEdition.id, valeurs) : this.produitService.creer(valeurs);
    requete.subscribe(() => {
      this.notifications.succes(enEdition ? 'Produit modifié.' : 'Produit ajouté.');
      this.annulerProduit();
      this.chargerProduits();
    });
  }

  protected editerProduit(produit: Produit): void {
    this.produitEnEdition.set(produit);
    this.formProduit.setValue({ nom: produit.nom, categorie: produit.categorie, unite: produit.unite });
  }

  protected annulerProduit(): void {
    this.produitEnEdition.set(null);
    this.formProduit.reset();
  }

  protected supprimerProduit(produit: Produit): void {
    if (!confirm(`Supprimer « ${produit.nom} » et tous ses relevés ?`)) return;
    this.produitService.supprimer(produit.id).subscribe(() => {
      this.notifications.succes('Produit supprimé.');
      this.chargerProduits();
    });
  }

  // ----- Marchés -----
  protected enregistrerMarche(): void {
    if (this.formMarche.invalid) {
      this.formMarche.markAllAsTouched();
      return;
    }
    const brut = this.formMarche.getRawValue();
    const valeurs = { nom: brut.nom.trim(), ville: brut.ville.trim(), gouvernorat: brut.gouvernorat.trim() };
    const enEdition = this.marcheEnEdition();
    const requete = enEdition ? this.marcheService.modifier(enEdition.id, valeurs) : this.marcheService.creer(valeurs);
    requete.subscribe(() => {
      this.notifications.succes(enEdition ? 'Marché modifié.' : 'Marché ajouté.');
      this.annulerMarche();
      this.chargerMarches();
    });
  }

  protected editerMarche(marche: Marche): void {
    this.marcheEnEdition.set(marche);
    this.formMarche.setValue({ nom: marche.nom, ville: marche.ville, gouvernorat: marche.gouvernorat });
  }

  protected annulerMarche(): void {
    this.marcheEnEdition.set(null);
    this.formMarche.reset();
  }

  protected supprimerMarche(marche: Marche): void {
    if (!confirm(`Supprimer « ${marche.nom} » et tous ses relevés ?`)) return;
    this.marcheService.supprimer(marche.id).subscribe(() => {
      this.notifications.succes('Marché supprimé.');
      this.chargerMarches();
    });
  }

  // ----- Modération -----
  protected validerReleve(releve: RelevePrix): void {
    this.releveService.validerSignalement(releve.id).subscribe(() => {
      this.notifications.succes('Relevé validé.');
      this.chargerSignales();
    });
  }

  protected supprimerReleve(releve: RelevePrix): void {
    if (!confirm('Supprimer définitivement ce relevé ?')) return;
    this.releveService.supprimer(releve.id).subscribe(() => {
      this.notifications.succes('Relevé supprimé.');
      this.chargerSignales();
    });
  }

  private chargerProduits(): void {
    this.produitService.lister().subscribe((p) => this.produits.set(p));
    this.store.chargerApercu();
  }

  private chargerMarches(): void {
    this.marcheService.lister().subscribe((m) => this.marches.set(m));
    this.store.chargerMarches();
  }

  private chargerSignales(): void {
    this.releveService.lister({ signale: true, limite: 200 }).subscribe((r) => this.signales.set(r));
  }
}
