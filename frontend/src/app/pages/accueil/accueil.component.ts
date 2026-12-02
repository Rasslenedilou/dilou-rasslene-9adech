import { Component, inject, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PrixStore } from '../../core/store/prix.store';
import { CATEGORIES, Produit } from '../../models/models';
import { PrixCardComponent } from '../../shared/components/prix-card.component';
import { CategoriePipe, TendancePipe } from '../../shared/pipes/pipes';

/** Page d'accueil : prix moyens de la semaine, filtres et plus fortes variations. */
@Component({
  selector: 'app-accueil',
  imports: [PrixCardComponent, CategoriePipe, TendancePipe, FormsModule, RouterLink],
  templateUrl: './accueil.component.html',
  styleUrl: './accueil.component.css',
})
export class AccueilComponent implements OnInit {
  protected readonly store = inject(PrixStore);
  private readonly router = inject(Router);
  protected readonly categories = CATEGORIES;

  ngOnInit(): void {
    if (this.store.apercu().length === 0) this.store.chargerApercu();
    if (this.store.villes().length === 0) this.store.chargerMarches();
  }

  /** Réagit à l'@Output `selectionner` de PrixCardComponent. */
  protected ouvrirProduit(produit: Produit): void {
    void this.router.navigate(['/produits', produit.id], {
      queryParams: this.store.ville() ? { ville: this.store.ville() } : {},
    });
  }
}
