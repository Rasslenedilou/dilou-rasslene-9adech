import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

/**
 * Validateur personnalisé : vérifie qu'un prix (saisi en dinars) est plausible
 * par rapport au prix moyen connu du produit.
 * Il reprend côté client la règle RM3 de l'API : le prix doit rester
 * entre moyenne / facteur et moyenne × facteur.
 *
 * `moyenneMillimes` est une fonction pour pouvoir lire une valeur qui change
 * (par exemple le prix moyen du produit choisi dans le formulaire).
 *
 * Erreur produite : { prixPlausible: { min, max, moyenne } } (en dinars).
 */
export function prixPlausibleValidator(moyenneMillimes: () => number | null, facteur = 3): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const dinars = Number(control.value);
    const moyenne = moyenneMillimes();
    if (control.value === null || control.value === '' || Number.isNaN(dinars) || !moyenne) return null;

    const millimes = Math.round(dinars * 1000);
    const min = Math.round(moyenne / facteur);
    const max = Math.round(moyenne * facteur);
    return millimes < min || millimes > max
      ? { prixPlausible: { min: min / 1000, max: max / 1000, moyenne: moyenne / 1000 } }
      : null;
  };
}

/** Validateur personnalisé : la date (AAAA-MM-JJ) ne doit pas être dans le futur. */
export function dateNonFutureValidator(aujourdHui: () => string = dateDuJour): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null =>
    control.value && control.value > aujourdHui() ? { dateFuture: true } : null;
}

/** Validateur personnalisé de groupe : les deux mots de passe doivent être identiques. */
export const motsDePasseIdentiquesValidator: ValidatorFn = (groupe: AbstractControl): ValidationErrors | null => {
  const motDePasse = groupe.get('motDePasse')?.value;
  const confirmation = groupe.get('confirmation')?.value;
  return motDePasse && confirmation && motDePasse !== confirmation ? { motsDePasseDifferents: true } : null;
};

/** Date du jour au format AAAA-MM-JJ (heure locale). */
export function dateDuJour(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
