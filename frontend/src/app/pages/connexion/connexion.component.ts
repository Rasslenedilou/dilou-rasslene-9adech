import { Component, inject, Input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

/** Page de connexion (formulaire réactif). */
@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="conteneur page">
      <form class="carte formulaire-auth pile" [formGroup]="form" (ngSubmit)="valider()" novalidate>
        <h1>Connexion</h1>
        <p class="doux">Connectez-vous pour signaler les prix que vous voyez au marché.</p>

        <div class="champ">
          <label for="email">E-mail</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="erreur-champ">Saisissez une adresse e-mail valide.</span>
          }
        </div>

        <div class="champ">
          <label for="motDePasse">Mot de passe</label>
          <input id="motDePasse" type="password" formControlName="motDePasse" autocomplete="current-password" />
          @if (form.controls.motDePasse.touched && form.controls.motDePasse.invalid) {
            <span class="erreur-champ">Le mot de passe est obligatoire.</span>
          }
        </div>

        <button class="bouton" type="submit" [disabled]="envoi()">{{ envoi() ? 'Connexion…' : 'Se connecter' }}</button>
        <p class="petit doux">Pas encore de compte ? <a routerLink="/inscription" [queryParams]="{ retour }">Inscrivez-vous</a></p>
        <p class="aide">Compte de démonstration : membre&#64;9adech.tn / Membre123!</p>
      </form>
    </div>
  `,
  styles: `.formulaire-auth { max-width: 26rem; margin-inline: auto; }`,
})
export class ConnexionComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  /** Page à rouvrir après connexion (paramètre ?retour= posé par le guard). */
  @Input() retour = '/';

  protected readonly envoi = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    motDePasse: ['', Validators.required],
  });

  protected valider(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoi.set(true);
    const { email, motDePasse } = this.form.getRawValue();
    this.auth.connexion(email, motDePasse).subscribe({
      next: ({ utilisateur }) => {
        this.notifications.succes(`Bienvenue ${utilisateur.nomAffiche} !`);
        void this.router.navigateByUrl(this.retour || '/');
      },
      error: () => this.envoi.set(false),
    });
  }
}
