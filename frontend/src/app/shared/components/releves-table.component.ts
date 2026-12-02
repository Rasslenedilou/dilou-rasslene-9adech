import { DatePipe } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RelevePrix } from '../../models/models';
import { DinarPipe } from '../pipes/pipes';

/**
 * Tableau réutilisable de relevés de prix (page produit, page marché, mes relevés, admin).
 * Les colonnes et les boutons affichés dépendent des @Input ;
 * les actions sont remontées au parent par des @Output.
 */
@Component({
  selector: 'app-releves-table',
  imports: [DinarPipe, DatePipe, RouterLink],
  template: `
    @if (releves.length === 0) {
      <p class="vide">{{ messageVide }}</p>
    } @else {
      <div class="tableau-conteneur">
        <table>
          <thead>
            <tr>
              <th>Date</th>
              @if (afficherProduit) { <th>Produit</th> }
              @if (afficherMarche) { <th>Marché</th> }
              <th class="nombre">Prix</th>
              <th>Par</th>
              @if (peutModifier || peutSignaler || peutModerer) { <th><span class="visuellement-cache">Actions</span></th> }
            </tr>
          </thead>
          <tbody>
            @for (releve of releves; track releve.id) {
              <tr [class.signale]="releve.signale">
                <td>{{ releve.dateReleve | date: 'd MMM' }}</td>
                @if (afficherProduit) {
                  <td><a [routerLink]="['/produits', releve.produit.id]">{{ releve.produit.nom }}</a></td>
                }
                @if (afficherMarche) {
                  <td>
                    <a [routerLink]="['/marches', releve.marche.id]">{{ releve.marche.nom }}</a>
                    <span class="petit doux"> · {{ releve.marche.ville }}</span>
                  </td>
                }
                <td class="nombre"><strong>{{ releve.prixMillimes | dinar }}</strong></td>
                <td class="petit doux">
                  {{ releve.auteur?.nomAffiche ?? 'Anonyme' }}
                  @if (releve.signale) { <span class="badge hausse">signalé</span> }
                </td>
                @if (peutModifier || peutSignaler || peutModerer) {
                  <td class="actions">
                    @if (peutModifier) {
                      <button type="button" class="bouton secondaire petit" (click)="modifier.emit(releve)">Modifier</button>
                      <button type="button" class="bouton danger petit" (click)="supprimer.emit(releve)">Supprimer</button>
                    }
                    @if (peutSignaler && !releve.signale) {
                      <button type="button" class="bouton secondaire petit" title="Ce prix semble faux"
                              (click)="signaler.emit(releve)">⚑ Signaler</button>
                    }
                    @if (peutModerer) {
                      <button type="button" class="bouton petit" (click)="valider.emit(releve)">Valider</button>
                      <button type="button" class="bouton danger petit" (click)="supprimer.emit(releve)">Supprimer</button>
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    }
  `,
  styles: `
    .actions { display: flex; gap: 0.4rem; justify-content: flex-end; flex-wrap: wrap; }
    tr.signale td { opacity: 0.7; }
  `,
})
export class RelevesTableComponent {
  @Input({ required: true }) releves: RelevePrix[] = [];
  @Input() afficherProduit = true;
  @Input() afficherMarche = true;
  @Input() peutModifier = false;
  @Input() peutSignaler = false;
  @Input() peutModerer = false;
  @Input() messageVide = 'Aucun relevé pour le moment.';

  @Output() modifier = new EventEmitter<RelevePrix>();
  @Output() supprimer = new EventEmitter<RelevePrix>();
  @Output() signaler = new EventEmitter<RelevePrix>();
  @Output() valider = new EventEmitter<RelevePrix>();
}
