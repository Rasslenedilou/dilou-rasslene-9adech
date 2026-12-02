import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Page 404 : route joker '**'. */
@Component({
  selector: 'app-introuvable',
  imports: [RouterLink],
  template: `
    <div class="conteneur page">
      <div class="carte vide">
        <p class="emoji">🧺</p>
        <h1>Page introuvable</h1>
        <p class="doux">Cette page n'existe pas… ou elle est partie faire ses courses.</p>
        <a class="bouton" routerLink="/">Retour aux prix</a>
      </div>
    </div>
  `,
  styles: `.emoji { font-size: 3rem; margin: 0; }`,
})
export class IntrouvableComponent {}
