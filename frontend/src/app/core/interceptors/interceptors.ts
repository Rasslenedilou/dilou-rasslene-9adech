import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { ErreurApi } from '../../models/models';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Interceptor 1 : ajoute le jeton JWT à chaque requête vers l'API.
 * Les composants et services n'ont jamais à s'occuper de l'en-tête Authorization.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const jeton = inject(AuthService).jeton();
  if (!jeton || !req.url.startsWith('/api')) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } }));
};

/**
 * Interceptor 2 : gestion centralisée des erreurs HTTP.
 * Affiche un message clair et, si le jeton a expiré (401), déconnecte l'utilisateur
 * et le renvoie vers la page de connexion. L'erreur est ensuite relancée pour que
 * l'appelant puisse aussi réagir (par exemple réactiver un bouton).
 */
export const erreurInterceptor: HttpInterceptorFn = (req, next) => {
  const notifications = inject(NotificationService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((erreur: HttpErrorResponse) => {
      const estConnexion = req.url.endsWith('/auth/connexion');

      if (erreur.status === 401 && !estConnexion && auth.estConnecte()) {
        auth.deconnexion(false);
        notifications.erreur('Votre session a expiré, reconnectez-vous.');
        void router.navigate(['/connexion'], { queryParams: { retour: router.url } });
      } else if (erreur.status === 0) {
        notifications.erreur("Impossible de joindre l'API. Vérifiez qu'elle est démarrée.");
      } else {
        notifications.erreur(messageErreur(erreur));
      }
      return throwError(() => erreur);
    }),
  );
};

/** Transforme une erreur de l'API NestJS en message lisible. */
export function messageErreur(erreur: HttpErrorResponse): string {
  const corps = erreur.error as ErreurApi | null;
  const message = Array.isArray(corps?.message) ? corps.message.join(' · ') : corps?.message;
  if (message) return message;
  switch (erreur.status) {
    case 403:
      return "Vous n'avez pas les droits pour cette action.";
    case 404:
      return 'Élément introuvable.';
    default:
      return 'Une erreur est survenue, réessayez.';
  }
}
