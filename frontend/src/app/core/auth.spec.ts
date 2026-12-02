import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, provideRouter, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { adminGuard, authGuard } from './guards/guards';
import { authInterceptor, erreurInterceptor } from './interceptors/interceptors';
import { AuthService } from './services/auth.service';
import { NotificationService } from './services/notification.service';

/** Crée un faux jeton JWT (non signé) valable 1 heure. */
function faux_jeton(role: 'MEMBRE' | 'ADMIN'): string {
  const contenu = btoa(JSON.stringify({ sub: 1, role, exp: Math.floor(Date.now() / 1000) + 3600 }));
  return `entete.${contenu}.signature`;
}

function connecter(role: 'MEMBRE' | 'ADMIN'): void {
  localStorage.setItem(
    '9adech.session',
    JSON.stringify({ accessToken: faux_jeton(role), utilisateur: { id: 1, nomAffiche: 'Test', role, creeLe: '' } }),
  );
}

function configurer(): void {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      provideHttpClient(withInterceptors([authInterceptor, erreurInterceptor])),
      provideHttpClientTesting(),
    ],
  });
}

const executerGuard = (guard: typeof authGuard, url = '/mes-releves') =>
  TestBed.runInInjectionContext(() => guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot));

describe('Guards', () => {
  beforeEach(() => localStorage.clear());

  it("authGuard redirige vers /connexion en mémorisant la page demandée si l'on n'est pas connecté", () => {
    configurer();
    const resultat = executerGuard(authGuard) as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultat)).toBe('/connexion?retour=%2Fmes-releves');
  });

  it('authGuard laisse passer un utilisateur connecté', () => {
    connecter('MEMBRE');
    configurer();
    expect(executerGuard(authGuard)).toBe(true);
  });

  it("adminGuard refuse un simple membre et le renvoie vers l'accueil", () => {
    connecter('MEMBRE');
    configurer();
    const resultat = executerGuard(adminGuard, '/admin') as UrlTree;
    expect(TestBed.inject(Router).serializeUrl(resultat)).toBe('/');
  });

  it('adminGuard laisse passer un administrateur', () => {
    connecter('ADMIN');
    configurer();
    expect(executerGuard(adminGuard, '/admin')).toBe(true);
  });
});

describe('Interceptors', () => {
  beforeEach(() => localStorage.clear());

  it("authInterceptor ajoute l'en-tête Authorization quand on est connecté", () => {
    connecter('MEMBRE');
    configurer();
    TestBed.inject(HttpClient).get('/api/auth/moi').subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne('/api/auth/moi');
    expect(req.request.headers.get('Authorization')).toBe(`Bearer ${TestBed.inject(AuthService).jeton()}`);
    req.flush({});
  });

  it("authInterceptor n'ajoute rien sans session", () => {
    configurer();
    TestBed.inject(HttpClient).get('/api/produits').subscribe();
    const req = TestBed.inject(HttpTestingController).expectOne('/api/produits');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it("erreurInterceptor affiche le message renvoyé par l'API", () => {
    configurer();
    const notifications = TestBed.inject(NotificationService);
    TestBed.inject(HttpClient).post('/api/produits', {}).subscribe({ error: () => undefined });
    TestBed.inject(HttpTestingController)
      .expectOne('/api/produits')
      .flush({ statusCode: 409, message: 'Le produit « Tomate » existe déjà' }, { status: 409, statusText: 'Conflict' });
    expect(notifications.notifications()[0]).toMatchObject({ type: 'erreur', message: 'Le produit « Tomate » existe déjà' });
  });

  it('erreurInterceptor déconnecte et redirige si le jeton est refusé (401)', () => {
    connecter('MEMBRE');
    configurer();
    const auth = TestBed.inject(AuthService);
    const navigation = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    TestBed.inject(HttpClient).get('/api/releves?mesReleves=true').subscribe({ error: () => undefined });
    TestBed.inject(HttpTestingController)
      .expectOne('/api/releves?mesReleves=true')
      .flush({ statusCode: 401, message: 'Jeton invalide ou expiré' }, { status: 401, statusText: 'Unauthorized' });
    expect(auth.estConnecte()).toBe(false);
    expect(navigation).toHaveBeenCalledWith(['/connexion'], expect.anything());
  });
});
