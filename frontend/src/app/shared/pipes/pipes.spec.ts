import { CategoriePipe, DinarPipe, TendancePipe } from './pipes';

describe('DinarPipe', () => {
  const pipe = new DinarPipe();

  it('affiche les millimes avec 3 décimales', () => {
    expect(pipe.transform(2800)).toBe('2,800 DT');
    expect(pipe.transform(500)).toBe('0,500 DT');
    expect(pipe.transform(7)).toBe('0,007 DT');
  });

  it('sépare les milliers', () => {
    expect(pipe.transform(42_000_000)).toBe('42 000,000 DT');
  });

  it("ajoute l'unité si elle est fournie", () => {
    expect(pipe.transform(2800, 'KG')).toBe('2,800 DT/kg');
    expect(pipe.transform(13500, 'PIECE')).toBe('13,500 DT/pièce');
  });

  it('affiche un tiret pour une valeur absente', () => {
    expect(pipe.transform(null)).toBe('—');
    expect(pipe.transform(undefined)).toBe('—');
  });
});

describe('TendancePipe', () => {
  const pipe = new TendancePipe();

  it('affiche une hausse, une baisse ou une stabilité', () => {
    expect(pipe.transform(4.2)).toBe('↑ +4,2 %');
    expect(pipe.transform(-3)).toBe('↓ −3 %');
    expect(pipe.transform(0)).toBe('= 0 %');
    expect(pipe.transform(null)).toBe('—');
  });
});

describe('CategoriePipe', () => {
  it('traduit une catégorie', () => {
    expect(new CategoriePipe().transform('FRUIT')).toBe('🍊 Fruits');
  });
});
