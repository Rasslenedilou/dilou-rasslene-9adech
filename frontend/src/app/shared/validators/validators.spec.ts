import { FormControl, FormGroup } from '@angular/forms';
import { dateNonFutureValidator, motsDePasseIdentiquesValidator, prixPlausibleValidator } from './validators';

describe('prixPlausibleValidator', () => {
  let moyenne: number | null = 2000; // 2,000 DT
  const controle = (dinars: number | string) => new FormControl(dinars, prixPlausibleValidator(() => moyenne));

  beforeEach(() => (moyenne = 2000));

  it('accepte un prix proche de la moyenne', () => {
    expect(controle(2.5).errors).toBeNull();
  });

  it('refuse un prix plus de 3 fois supérieur à la moyenne', () => {
    expect(controle(6.5).errors).toEqual({ prixPlausible: { min: 0.667, max: 6, moyenne: 2 } });
  });

  it('refuse un prix plus de 3 fois inférieur à la moyenne', () => {
    expect(controle(0.5).errors?.['prixPlausible']).toBeTruthy();
  });

  it("ne bloque pas si la moyenne n'est pas connue ou si le champ est vide", () => {
    moyenne = null;
    expect(controle(999).errors).toBeNull();
    moyenne = 2000;
    expect(controle('').errors).toBeNull();
  });
});

describe('dateNonFutureValidator', () => {
  const validateur = dateNonFutureValidator(() => '2026-12-02');

  it('accepte aujourd’hui et le passé, refuse le futur', () => {
    expect(validateur(new FormControl('2026-12-02'))).toBeNull();
    expect(validateur(new FormControl('2026-11-20'))).toBeNull();
    expect(validateur(new FormControl('2026-12-03'))).toEqual({ dateFuture: true });
  });
});

describe('motsDePasseIdentiquesValidator', () => {
  it('compare le mot de passe et sa confirmation', () => {
    const groupe = new FormGroup(
      { motDePasse: new FormControl('abcdefgh'), confirmation: new FormControl('abcdefgX') },
      { validators: motsDePasseIdentiquesValidator },
    );
    expect(groupe.errors).toEqual({ motsDePasseDifferents: true });
    groupe.get('confirmation')!.setValue('abcdefgh');
    expect(groupe.errors).toBeNull();
  });
});
