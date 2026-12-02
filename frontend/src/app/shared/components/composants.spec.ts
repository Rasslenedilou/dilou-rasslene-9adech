import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApercuProduit, Produit, RelevePrix } from '../../models/models';
import { PrixCardComponent } from './prix-card.component';
import { RelevesTableComponent } from './releves-table.component';

const tomate: Produit = { id: 1, nom: 'Tomate', categorie: 'LEGUME', unite: 'KG', creeLe: '' };

/**
 * Tests de composant : on fournit les @Input, on vérifie le rendu HTML,
 * puis on simule un clic et on vérifie l'événement émis par l'@Output.
 */
describe('PrixCardComponent', () => {
  let fixture: ComponentFixture<PrixCardComponent>;
  const apercu: ApercuProduit = { produit: tomate, prixMoyen: 2150, tendance: 4.2, nombreReleves: 12 };

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [PrixCardComponent] }).compileComponents();
    fixture = TestBed.createComponent(PrixCardComponent);
    fixture.componentRef.setInput('apercu', apercu);
    await fixture.whenStable();
  });

  it("affiche le nom, le prix formaté avec l'unité et le nombre de relevés", () => {
    const texte = (fixture.nativeElement as HTMLElement).textContent!;
    expect(texte).toContain('Tomate');
    expect(texte).toContain('2,150 DT/kg');
    expect(texte).toContain('12 relevés');
  });

  it('colore la tendance en rouge quand le prix augmente', () => {
    const badge = (fixture.nativeElement as HTMLElement).querySelector('.badge')!;
    expect(badge.textContent).toContain('↑ +4,2 %');
    expect(badge.classList).toContain('hausse');
    expect(badge.classList).not.toContain('baisse');
  });

  it('émet le produit via @Output selectionner au clic', () => {
    const emis: Produit[] = [];
    fixture.componentInstance.selectionner.subscribe((p) => emis.push(p));
    (fixture.nativeElement as HTMLElement).querySelector('button')!.click();
    expect(emis).toEqual([tomate]);
  });
});

describe('RelevesTableComponent', () => {
  let fixture: ComponentFixture<RelevesTableComponent>;
  const releve: RelevePrix = {
    id: 7,
    prixMillimes: 2800,
    dateReleve: '2026-12-02',
    signale: false,
    produit: tomate,
    marche: { id: 3, nom: 'Marché central', ville: 'Tunis', gouvernorat: 'Tunis', creeLe: '' },
    auteur: { id: 1, nomAffiche: 'Amira', role: 'MEMBRE', creeLe: '' },
    creeLe: '',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RelevesTableComponent],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(RelevesTableComponent);
  });

  const boutons = () =>
    Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('button')).map((b) => b.textContent!.trim());

  it('affiche un message quand la liste est vide', async () => {
    fixture.componentRef.setInput('releves', []);
    fixture.componentRef.setInput('messageVide', 'Rien ici');
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Rien ici');
  });

  it("n'affiche aucun bouton d'action par défaut", async () => {
    fixture.componentRef.setInput('releves', [releve]);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('2,800 DT');
    expect(boutons()).toEqual([]);
  });

  it('affiche Modifier / Supprimer et émet les @Output correspondants', async () => {
    fixture.componentRef.setInput('releves', [releve]);
    fixture.componentRef.setInput('peutModifier', true);
    await fixture.whenStable();
    expect(boutons()).toEqual(['Modifier', 'Supprimer']);

    const supprimes: RelevePrix[] = [];
    fixture.componentInstance.supprimer.subscribe((r) => supprimes.push(r));
    (fixture.nativeElement as HTMLElement).querySelectorAll('button')[1].click();
    expect(supprimes).toEqual([releve]);
  });
});
