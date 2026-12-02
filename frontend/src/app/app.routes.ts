import { Routes } from '@angular/router';

/**
 * Routes de l'application. Chaque page est chargée à la demande (loadComponent)
 * pour alléger le chargement initial.
 */
export const routes: Routes = [
  {
    path: '',
    title: '9adech ? — Les prix des marchés',
    loadComponent: () => import('./pages/accueil/accueil.component').then((m) => m.AccueilComponent),
  },
  {
    path: 'produits/:id',
    title: 'Prix du produit — 9adech ?',
    loadComponent: () => import('./pages/produit-detail/produit-detail.component').then((m) => m.ProduitDetailComponent),
  },
  {
    path: 'marches',
    title: 'Les marchés — 9adech ?',
    loadComponent: () => import('./pages/marches/marches.component').then((m) => m.MarchesComponent),
  },
  {
    path: 'marches/:id',
    title: 'Marché — 9adech ?',
    loadComponent: () => import('./pages/marche-detail/marche-detail.component').then((m) => m.MarcheDetailComponent),
  },
  {
    path: '**',
    title: 'Page introuvable — 9adech ?',
    loadComponent: () => import('./pages/introuvable/introuvable.component').then((m) => m.IntrouvableComponent),
  },
];
