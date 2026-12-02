import { Component, computed, input } from '@angular/core';
import { DinarPipe } from '../pipes/pipes';

interface Point {
  date: string;
  prixMoyen: number;
}

/**
 * Petite courbe SVG de l'évolution d'un prix (sans bibliothèque externe).
 * Les coordonnées sont recalculées automatiquement (computed) quand les points changent.
 */
@Component({
  selector: 'app-courbe-prix',
  imports: [DinarPipe],
  template: `
    @if (trace(); as t) {
      <figure>
        <svg [attr.viewBox]="'0 0 ' + LARGEUR + ' ' + HAUTEUR" preserveAspectRatio="none" role="img"
             [attr.aria-label]="'Évolution du prix du ' + t.debut + ' au ' + t.fin">
          <polygon [attr.points]="t.aire" class="aire" />
          <polyline [attr.points]="t.ligne" class="ligne-prix" />
          <circle [attr.cx]="t.dernierX" [attr.cy]="t.dernierY" r="4" class="point" />
        </svg>
        <figcaption class="ligne entre petit doux">
          <span>{{ t.debut }}</span>
          <span>min {{ t.min | dinar }} · max {{ t.max | dinar }}</span>
          <span>{{ t.fin }}</span>
        </figcaption>
      </figure>
    } @else {
      <p class="vide petit">Pas assez de relevés pour tracer une courbe.</p>
    }
  `,
  styles: `
    figure { margin: 0; }
    svg { width: 100%; height: 140px; display: block; overflow: visible; }
    .ligne-prix { fill: none; stroke: var(--primaire); stroke-width: 2.5; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .aire { fill: color-mix(in srgb, var(--primaire) 14%, transparent); }
    .point { fill: var(--accent); }
  `,
})
export class CourbePrixComponent {
  readonly points = input.required<Point[]>();
  protected readonly LARGEUR = 300;
  protected readonly HAUTEUR = 100;

  protected readonly trace = computed(() => {
    const pts = this.points();
    if (pts.length < 2) return null;
    const valeurs = pts.map((p) => p.prixMoyen);
    const min = Math.min(...valeurs);
    const max = Math.max(...valeurs);
    const amplitude = max - min || 1;
    const coords = pts.map((p, i) => ({
      x: (i / (pts.length - 1)) * this.LARGEUR,
      y: this.HAUTEUR - 8 - ((p.prixMoyen - min) / amplitude) * (this.HAUTEUR - 16),
    }));
    const ligne = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(' ');
    const dernier = coords[coords.length - 1];
    return {
      ligne,
      aire: `0,${this.HAUTEUR} ${ligne} ${this.LARGEUR},${this.HAUTEUR}`,
      dernierX: dernier.x,
      dernierY: dernier.y,
      min,
      max,
      debut: formaterDate(pts[0].date),
      fin: formaterDate(pts[pts.length - 1].date),
    };
  });
}

const formaterDate = (date: string) => new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
