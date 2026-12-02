import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Produit } from '../../models/models';
import { ProduitService, ReleveService } from './api.services';

/**
 * Test unitaire d'un service : HttpTestingController intercepte les requêtes,
 * on vérifie l'URL, la méthode et le corps, puis on simule la réponse de l'API.
 */
describe('ProduitService', () => {
  let service: ProduitService;
  let http: HttpTestingController;
  const tomate: Produit = { id: 1, nom: 'Tomate', categorie: 'LEGUME', unite: 'KG', creeLe: '2026-12-02' };

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    service = TestBed.inject(ProduitService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('liste les produits (GET /api/produits)', () => {
    let resultat: Produit[] = [];
    service.lister().subscribe((p) => (resultat = p));
    const req = http.expectOne('/api/produits');
    expect(req.request.method).toBe('GET');
    req.flush([tomate]);
    expect(resultat).toEqual([tomate]);
  });

  it('filtre par catégorie (paramètre de requête)', () => {
    service.lister('FRUIT').subscribe();
    const req = http.expectOne((r) => r.url === '/api/produits');
    expect(req.request.params.get('categorie')).toBe('FRUIT');
    req.flush([]);
  });

  it('crée un produit (POST)', () => {
    service.creer({ nom: 'Piment', categorie: 'LEGUME', unite: 'KG' }).subscribe();
    const req = http.expectOne('/api/produits');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ nom: 'Piment', categorie: 'LEGUME', unite: 'KG' });
    req.flush({ ...tomate, id: 2, nom: 'Piment' });
  });

  it('modifie un produit (PATCH)', () => {
    service.modifier(1, { unite: 'PIECE' }).subscribe();
    const req = http.expectOne('/api/produits/1');
    expect(req.request.method).toBe('PATCH');
    req.flush({ ...tomate, unite: 'PIECE' });
  });

  it('supprime un produit (DELETE)', () => {
    service.supprimer(1).subscribe();
    const req = http.expectOne('/api/produits/1');
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
  });
});

describe('ReleveService', () => {
  it("n'envoie pas les filtres vides", () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const http = TestBed.inject(HttpTestingController);
    TestBed.inject(ReleveService).lister({ produitId: 3, ville: '', marcheId: undefined }).subscribe();
    const req = http.expectOne((r) => r.url === '/api/releves');
    expect(req.request.params.keys()).toEqual(['produitId']);
    req.flush([]);
    http.verify();
  });
});
