import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { StatistiquesService } from '../../../core/services/api.services';
import { couleurEcart, libelleValeur, texteEcart } from './carte.utils';

describe('Carte : utilitaires', () => {
  it('colore en vert ce qui est moins cher, en rouge ce qui est plus cher', () => {
    expect(couleurEcart(-15)).toBe('hsl(130 70% 42%)');
    expect(couleurEcart(0)).toBe('hsl(65 70% 42%)');
    expect(couleurEcart(15)).toBe('hsl(0 70% 42%)');
  });

  it('sature la couleur au-delà de ±15 %', () => {
    expect(couleurEcart(-40)).toBe(couleurEcart(-15));
    expect(couleurEcart(60)).toBe(couleurEcart(15));
  });

  it('affiche un écart lisible', () => {
    expect(texteEcart(-4.5)).toBe('−4,5 %');
    expect(texteEcart(3)).toBe('+3 %');
    expect(texteEcart(0)).toBe('moyenne');
  });

  it('affiche un prix en mode PRIX et un écart en mode INDICE', () => {
    expect(libelleValeur(2150, -2, 'PRIX', 'KG')).toBe('2,150 DT/kg');
    expect(libelleValeur(92, -8, 'INDICE')).toBe('−8 %');
  });
});

describe('StatistiquesService.carte', () => {
  it('appelle /api/statistiques/carte avec ou sans produit', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(StatistiquesService);
    const http = TestBed.inject(HttpTestingController);

    service.carte().subscribe();
    const tous = http.expectOne((r) => r.url === '/api/statistiques/carte');
    expect(tous.request.params.has('produitId')).toBe(false);
    tous.flush({ mode: 'INDICE', produit: null, moyenneNationale: 100, villes: [], marchesMoinsChers: [] });

    service.carte(3).subscribe();
    const unProduit = http.expectOne((r) => r.url === '/api/statistiques/carte');
    expect(unProduit.request.params.get('produitId')).toBe('3');
    unProduit.flush({ mode: 'PRIX', produit: null, moyenneNationale: 2100, villes: [], marchesMoinsChers: [] });
    http.verify();
  });
});
