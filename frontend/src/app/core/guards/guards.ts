import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Guard : la route n'est accessible qu'aux utilisateurs connectés.
 * Sinon, redirection vers /connexion en mémorisant la page demandée (?retour=).
 */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.estConnecte()) return true;
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

/** Guard : la route est réservée aux administrateurs. */
export const adminGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  if (!auth.estConnecte()) return authGuard(route, state);
  if (auth.estAdmin()) return true;
  inject(NotificationService).erreur('Cette page est réservée aux administrateurs.');
  return inject(Router).createUrlTree(['/']);
};

/** Guard : les pages connexion / inscription n'ont pas de sens si l'on est déjà connecté. */
export const inviteGuard: CanActivateFn = () =>
  inject(AuthService).estConnecte() ? inject(Router).createUrlTree(['/']) : true;
