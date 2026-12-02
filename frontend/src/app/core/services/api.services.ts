import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApercuProduit,
  CategorieProduit,
  DonneesCarte,
  FiltresReleves,
  Marche,
  Produit,
  RelevePrix,
  ReleveSaisie,
  StatistiquesProduit,
} from '../../models/models';

/** Préfixe des appels : en développement le proxy Angular, en production Nginx, redirigent /api vers l'API. */
export const API = '/api';

/** Construit des paramètres de requête en ignorant les valeurs vides. */
export function parametres(filtres: object = {}): HttpParams {
  let params = new HttpParams();
  for (const [cle, valeur] of Object.entries(filtres)) {
    if (valeur !== undefined && valeur !== null && valeur !== '') {
      params = params.set(cle, String(valeur));
    }
  }
  return params;
}

/** Accès HTTP aux produits (CRUD complet). */
@Injectable({ providedIn: 'root' })
export class ProduitService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API}/produits`;

  lister(categorie?: CategorieProduit): Observable<Produit[]> {
    return this.http.get<Produit[]>(this.url, { params: parametres({ categorie }) });
  }

  obtenir(id: number): Observable<Produit> {
    return this.http.get<Produit>(`${this.url}/${id}`);
  }

  creer(produit: Omit<Produit, 'id' | 'creeLe'>): Observable<Produit> {
    return this.http.post<Produit>(this.url, produit);
  }

  modifier(id: number, produit: Partial<Omit<Produit, 'id' | 'creeLe'>>): Observable<Produit> {
    return this.http.patch<Produit>(`${this.url}/${id}`, produit);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

/** Accès HTTP aux marchés (CRUD complet). */
@Injectable({ providedIn: 'root' })
export class MarcheService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API}/marches`;

  lister(ville?: string): Observable<Marche[]> {
    return this.http.get<Marche[]>(this.url, { params: parametres({ ville }) });
  }

  villes(): Observable<string[]> {
    return this.http.get<string[]>(`${this.url}/villes`);
  }

  obtenir(id: number): Observable<Marche> {
    return this.http.get<Marche>(`${this.url}/${id}`);
  }

  creer(marche: Omit<Marche, 'id' | 'creeLe'>): Observable<Marche> {
    return this.http.post<Marche>(this.url, marche);
  }

  modifier(id: number, marche: Partial<Omit<Marche, 'id' | 'creeLe'>>): Observable<Marche> {
    return this.http.patch<Marche>(`${this.url}/${id}`, marche);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}

/** Accès HTTP aux relevés de prix (CRUD complet + modération). */
@Injectable({ providedIn: 'root' })
export class ReleveService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API}/releves`;

  lister(filtres: FiltresReleves = {}): Observable<RelevePrix[]> {
    return this.http.get<RelevePrix[]>(this.url, { params: parametres(filtres) });
  }

  obtenir(id: number): Observable<RelevePrix> {
    return this.http.get<RelevePrix>(`${this.url}/${id}`);
  }

  creer(saisie: ReleveSaisie): Observable<RelevePrix> {
    return this.http.post<RelevePrix>(this.url, saisie);
  }

  modifier(id: number, saisie: Partial<ReleveSaisie>): Observable<RelevePrix> {
    return this.http.patch<RelevePrix>(`${this.url}/${id}`, saisie);
  }

  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }

  signaler(id: number): Observable<void> {
    return this.http.post<void>(`${this.url}/${id}/signalement`, {});
  }

  validerSignalement(id: number): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}/signalement`);
  }
}

/** Accès HTTP aux statistiques. */
@Injectable({ providedIn: 'root' })
export class StatistiquesService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API}/statistiques`;

  apercu(ville?: string): Observable<ApercuProduit[]> {
    return this.http.get<ApercuProduit[]>(`${this.url}/apercu`, { params: parametres({ ville }) });
  }

  produit(id: number, ville?: string): Observable<StatistiquesProduit> {
    return this.http.get<StatistiquesProduit>(`${this.url}/produits/${id}`, { params: parametres({ ville }) });
  }

  /** Données de la carte : prix par ville et par marché d'un produit, ou indice tous produits. */
  carte(produitId?: number): Observable<DonneesCarte> {
    return this.http.get<DonneesCarte>(`${this.url}/carte`, { params: parametres({ produitId }) });
  }
}
