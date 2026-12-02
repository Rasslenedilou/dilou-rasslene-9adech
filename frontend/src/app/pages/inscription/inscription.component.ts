import { Component, inject, Input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { motsDePasseIdentiquesValidator } from '../../shared/validators/validators';

/** Page d'inscription : formulaire réactif avec un validateur personnalisé de groupe. */
@Component({
  selector: 'app-inscription',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <div class="conteneur page">
      <form class="carte formulaire-auth pile" [formGroup]="form" (ngSubmit)="valider()" novalidate>
        <h1>Créer un compte</h1>
        <p class="doux">Rejoignez les citoyens qui partagent les prix du marché.</p>

        <div class="champ">
          <label for="nomAffiche">Nom affiché</label>
          <input id="nomAffiche" formControlName="nomAffiche" autocomplete="nickname" />
          @if (form.controls.nomAffiche.touched && form.controls.nomAffiche.invalid) {
            <span class="erreur-champ">Le nom est obligatoire (60 caractères maximum).</span>
          }
        </div>

        <div class="champ">
          <label for="email">E-mail</label>
          <input id="email" type="email" formControlName="email" autocomplete="email" />
          @if (form.controls.email.touched && form.controls.email.invalid) {
            <span class="erreur-champ">Saisissez une adresse e-mail valide.</span>
          }
        </div>

        <div class="champ">
          <label for="motDePasse">Mot de passe</label>
          <input id="motDePasse" type="password" formControlName="motDePasse" autocomplete="new-password" />
          @if (form.controls.motDePasse.touched && form.controls.motDePasse.hasError('minlength')) {
            <span class="erreur-champ">8 caractères minimum.</span>
          } @else if (form.controls.motDePasse.touched && form.controls.motDePasse.invalid) {
            <span class="erreur-champ">Le mot de passe est obligatoire.</span>
          }
        </div>

        <div class="champ">
          <label for="confirmation">Confirmez le mot de passe</label>
          <input id="confirmation" type="password" formControlName="confirmation" autocomplete="new-password" />
          @if (form.controls.confirmation.touched && form.hasError('motsDePasseDifferents')) {
            <span class="erreur-champ">Les deux mots de passe ne sont pas identiques.</span>
          }
        </div>

        <button class="bouton" type="submit" [disabled]="envoi()">{{ envoi() ? 'Création…' : 'Créer mon compte' }}</button>
        <p class="petit doux">Déjà inscrit ? <a routerLink="/connexion" [queryParams]="{ retour }">Connectez-vous</a></p>
      </form>
    </div>
  `,
  styles: `.formulaire-auth { max-width: 26rem; margin-inline: auto; }`,
})
export class InscriptionComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notifications = inject(NotificationService);

  @Input() retour = '/';

  protected readonly envoi = signal(false);
  protected readonly form = inject(FormBuilder).nonNullable.group(
    {
      nomAffiche: ['', [Validators.required, Validators.maxLength(60)]],
      email: ['', [Validators.required, Validators.email]],
      motDePasse: ['', [Validators.required, Validators.minLength(8)]],
      confirmation: ['', Validators.required],
    },
    { validators: motsDePasseIdentiquesValidator },
  );

  protected valider(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.envoi.set(true);
    const { nomAffiche, email, motDePasse } = this.form.getRawValue();
    this.auth.inscription(nomAffiche.trim(), email, motDePasse).subscribe({
      next: () => {
        this.notifications.succes('Compte créé, bienvenue !');
        void this.router.navigateByUrl(this.retour || '/');
      },
      error: () => this.envoi.set(false),
    });
  }
}
