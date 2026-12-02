import { Routes } from '@angular/router';
import { adminGuard, authGuard, inviteGuard } from './core/guards/guards';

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
    path: 'carte',
    title: 'Carte des prix — 9adech ?',
    loadComponent: () => import('./pages/carte/carte.component').then((m) => m.CarteComponent),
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
    path: 'releves/nouveau',
    title: 'Signaler un prix — 9adech ?',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/releve-form/releve-form.component').then((m) => m.ReleveFormComponent),
  },
  {
    path: 'releves/:id/modifier',
    title: 'Modifier un relevé — 9adech ?',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/releve-form/releve-form.component').then((m) => m.ReleveFormComponent),
  },
  {
    path: 'mes-releves',
    title: 'Mes relevés — 9adech ?',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/mes-releves/mes-releves.component').then((m) => m.MesRelevesComponent),
  },
  {
    path: 'admin',
    title: 'Administration — 9adech ?',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/admin/admin.component').then((m) => m.AdminComponent),
  },
  {
    path: 'connexion',
    title: 'Connexion — 9adech ?',
    canActivate: [inviteGuard],
    loadComponent: () => import('./pages/connexion/connexion.component').then((m) => m.ConnexionComponent),
  },
  {
    path: 'inscription',
    title: 'Inscription — 9adech ?',
    canActivate: [inviteGuard],
    loadComponent: () => import('./pages/inscription/inscription.component').then((m) => m.InscriptionComponent),
  },
  {
    path: '**',
    title: 'Page introuvable — 9adech ?',
    loadComponent: () => import('./pages/introuvable/introuvable.component').then((m) => m.IntrouvableComponent),
  },
];
