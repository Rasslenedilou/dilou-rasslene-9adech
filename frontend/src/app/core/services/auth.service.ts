import { HttpClient } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { AuthReponse, Utilisateur } from '../../models/models';
import { API } from './api.services';

const CLE_STOCKAGE = '9adech.session';

/**
 * Gère la session : connexion, inscription, déconnexion.
 * L'utilisateur connecté et son jeton sont des Signals : l'en-tête, les guards
 * et l'interceptor lisent toujours la valeur à jour.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly session = signal<AuthReponse | null>(lireSession());

  readonly utilisateur = computed<Utilisateur | null>(() => this.session()?.utilisateur ?? null);
  readonly jeton = computed<string | null>(() => this.session()?.accessToken ?? null);
  readonly estConnecte = computed(() => this.session() !== null);
  readonly estAdmin = computed(() => this.utilisateur()?.role === 'ADMIN');

  connexion(email: string, motDePasse: string): Observable<AuthReponse> {
    return this.http
      .post<AuthReponse>(`${API}/auth/connexion`, { email, motDePasse })
      .pipe(tap((reponse) => this.ouvrirSession(reponse)));
  }

  inscription(nomAffiche: string, email: string, motDePasse: string): Observable<AuthReponse> {
    return this.http
      .post<AuthReponse>(`${API}/auth/inscription`, { nomAffiche, email, motDePasse })
      .pipe(tap((reponse) => this.ouvrirSession(reponse)));
  }

  deconnexion(redirection = true): void {
    this.session.set(null);
    try {
      localStorage.removeItem(CLE_STOCKAGE);
    } catch {
      /* stockage indisponible : rien à faire */
    }
    if (redirection) void this.router.navigate(['/connexion']);
  }

  private ouvrirSession(reponse: AuthReponse): void {
    this.session.set(reponse);
    try {
      localStorage.setItem(CLE_STOCKAGE, JSON.stringify(reponse));
    } catch {
      /* navigation privée : la session reste en mémoire */
    }
  }
}

/** Relit la session sauvegardée, en ignorant un jeton expiré ou illisible. */
function lireSession(): AuthReponse | null {
  try {
    const brut = localStorage.getItem(CLE_STOCKAGE);
    if (!brut) return null;
    const session = JSON.parse(brut) as AuthReponse;
    const { exp } = JSON.parse(atob(session.accessToken.split('.')[1])) as { exp: number };
    return exp * 1000 > Date.now() ? session : null;
  } catch {
    return null;
  }
}
