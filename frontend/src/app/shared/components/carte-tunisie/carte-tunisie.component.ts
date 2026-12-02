import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnChanges,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import * as L from 'leaflet';
import { ModeCarte, UniteProduit, VilleCarte } from '../../../models/models';
import { couleurEcart, directionEtiquette, libelleValeur } from './carte.utils';

/** Vue d'ensemble de la Tunisie (du nord de Bizerte au sud de Tataouine). */
const LIMITES_TUNISIE = L.latLngBounds([30.2, 7.5], [37.6, 11.7]);

/**
 * Carte interactive de la Tunisie (Leaflet + fond OpenStreetMap / CARTO).
 * - @Input  villes            : prix moyen par ville et par marché
 * - @Input  villeSelectionnee : ville dont on affiche les marchés (zoom)
 * - @Output villeChoisie      : émis au clic sur une ville (null = retour à la vue d'ensemble)
 *
 * Chaque ville est une bulle colorée (vert = moins cher, rouge = plus cher que la moyenne)
 * avec son prix en étiquette. En sélectionnant une ville, la carte zoome et affiche ses marchés.
 */
@Component({
  selector: 'app-carte-tunisie',
  template: `<div #conteneur class="fond-carte" role="application" aria-label="Carte des prix en Tunisie"></div>`,
  styles: `
    :host { display: block; }
    .fond-carte { height: 100%; min-height: 420px; border-radius: var(--rayon); border: 1px solid var(--bordure); z-index: 0; }
  `,
})
export class CarteTunisieComponent implements AfterViewInit, OnChanges, OnDestroy {
  @Input({ required: true }) villes: VilleCarte[] = [];
  @Input() mode: ModeCarte = 'PRIX';
  @Input() unite?: UniteProduit;
  @Input() villeSelectionnee: string | null = null;
  @Output() villeChoisie = new EventEmitter<string | null>();

  @ViewChild('conteneur', { static: true }) private conteneur!: ElementRef<HTMLDivElement>;
  private carte?: L.Map;
  private readonly calqueVilles = L.layerGroup();
  private readonly calqueMarches = L.layerGroup();

  ngAfterViewInit(): void {
    // Vue initiale : toute la Tunisie, en attendant les données.
    const sombre = matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    this.carte = L.map(this.conteneur.nativeElement, {
      zoomSnap: 0.5,
      minZoom: 5.5,
      maxBounds: LIMITES_TUNISIE.pad(0.4),
    });
    // Fond OpenStreetMap (gratuit, sans clé) ; en thème sombre, ses couleurs sont inversées en CSS.
    this.conteneur.nativeElement.classList.toggle('sombre', sombre);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(this.carte);
    this.calqueVilles.addTo(this.carte);
    this.calqueMarches.addTo(this.carte);
    // Clic sur le fond de carte : retour à la vue d'ensemble.
    this.carte.fitBounds(LIMITES_TUNISIE);
    this.carte.on('click', () => this.villeSelectionnee && this.villeChoisie.emit(null));
    this.dessiner();
  }

  ngOnChanges(): void {
    this.dessiner();
  }

  ngOnDestroy(): void {
    this.carte?.remove();
  }

  private dessiner(): void {
    if (!this.carte) return;
    this.calqueVilles.clearLayers();
    this.calqueMarches.clearLayers();
    const maxReleves = Math.max(1, ...this.villes.map((v) => v.nombreReleves));

    for (const ville of this.villes) {
      const selectionnee = ville.ville === this.villeSelectionnee;
      const rayon = 12 + 14 * Math.sqrt(ville.nombreReleves / maxReleves);
      // Étiquette à gauche ou à droite si une autre ville est proche, pour éviter les chevauchements.
      const direction = directionEtiquette(ville, this.villes);
      const decalage: L.PointExpression =
        direction === 'left' ? [-rayon, 0] : direction === 'right' ? [rayon, 0] : [0, -rayon];
      const bulle = L.circleMarker([ville.latitude, ville.longitude], {
        radius: rayon,
        color: selectionnee ? '#1c1917' : '#ffffff',
        weight: selectionnee ? 3 : 2,
        fillColor: couleurEcart(ville.ecart),
        fillOpacity: this.villeSelectionnee && !selectionnee ? 0.35 : 0.85,
      })
        .bindTooltip(`<strong>${echapper(ville.ville)}</strong><br>${libelleValeur(ville.valeur, ville.ecart, this.mode)}`, {
          permanent: true,
          direction,
          offset: decalage,
          className: 'etiquette-ville',
        })
        .on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          this.villeChoisie.emit(selectionnee ? null : ville.ville);
        });
      this.calqueVilles.addLayer(bulle);

      if (selectionnee) {
        for (const m of ville.marches) {
          L.circleMarker([m.latitude, m.longitude], {
            radius: 9,
            color: '#ffffff',
            weight: 2,
            fillColor: couleurEcart(m.ecart),
            fillOpacity: 0.95,
          })
            .bindTooltip(
              `<strong>${echapper(m.marche.nom)}</strong><br>${libelleValeur(m.valeur, m.ecart, this.mode, this.unite)}` +
                `<br><small>${m.nombreReleves} relevés</small>`,
              { direction: 'top', offset: [0, -6] },
            )
            .addTo(this.calqueMarches);
        }
      }
    }
    this.cadrer();
  }

  /** Zoome sur la ville sélectionnée, sinon sur l'ensemble des villes qui ont des relevés. */
  private cadrer(): void {
    const ville = this.villes.find((v) => v.ville === this.villeSelectionnee);
    if (ville) {
      this.carte!.flyTo([ville.latitude, ville.longitude], 12, { duration: 0.8 });
    } else {
      // Pendant un chargement la liste est vide : on garde la vue actuelle.
      if (this.villes.length === 0) return;
      const limites = L.latLngBounds(this.villes.map((v) => [v.latitude, v.longitude] as L.LatLngTuple));
      this.carte!.fitBounds(limites, { padding: [60, 60], maxZoom: 9, animate: false });
    }
  }
}

/** Les noms viennent de la base : on les échappe avant de les insérer dans le HTML des infobulles. */
function echapper(texte: string): string {
  return texte.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);
}
