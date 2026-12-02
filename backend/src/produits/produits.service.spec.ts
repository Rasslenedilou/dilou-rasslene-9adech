import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CategorieProduit, Produit, UniteProduit } from './entities/produit.entity.js';
import { ProduitsService } from './produits.service.js';

// Le repository TypeORM est remplacé par un faux objet : le test ne touche pas la base.
const creerRepositoryMock = () => ({
  find: vi.fn(),
  findOneBy: vi.fn(),
  existsBy: vi.fn(),
  create: vi.fn((dto) => dto),
  save: vi.fn(async (entite) => ({ id: 1, ...entite })),
  remove: vi.fn(),
});

describe('ProduitsService', () => {
  let service: ProduitsService;
  let repo: ReturnType<typeof creerRepositoryMock>;

  const tomate: Produit = {
    id: 1,
    nom: 'Tomate',
    categorie: CategorieProduit.LEGUME,
    unite: UniteProduit.KG,
    creeLe: new Date(),
  };

  beforeEach(async () => {
    repo = creerRepositoryMock();
    const module = await Test.createTestingModule({
      providers: [ProduitsService, { provide: getRepositoryToken(Produit), useValue: repo }],
    }).compile();
    service = module.get(ProduitsService);
  });

  it('liste les produits triés par nom', async () => {
    repo.find.mockResolvedValue([tomate]);
    await expect(service.findAll()).resolves.toEqual([tomate]);
    expect(repo.find).toHaveBeenCalledWith({ where: {}, order: { nom: 'ASC' } });
  });

  it('filtre la liste par catégorie', async () => {
    repo.find.mockResolvedValue([]);
    await service.findAll({ categorie: CategorieProduit.FRUIT });
    expect(repo.find).toHaveBeenCalledWith({
      where: { categorie: CategorieProduit.FRUIT },
      order: { nom: 'ASC' },
    });
  });

  it('renvoie un produit existant', async () => {
    repo.findOneBy.mockResolvedValue(tomate);
    await expect(service.findOne(1)).resolves.toEqual(tomate);
  });

  it('lève NotFoundException si le produit est introuvable', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.findOne(99)).rejects.toBeInstanceOf(NotFoundException);
  });

  it('crée un produit au nom disponible', async () => {
    repo.existsBy.mockResolvedValue(false);
    const cree = await service.create({
      nom: 'Piment',
      categorie: CategorieProduit.LEGUME,
      unite: UniteProduit.KG,
    });
    expect(cree).toMatchObject({ id: 1, nom: 'Piment' });
  });

  it('refuse un nom déjà utilisé (409)', async () => {
    repo.existsBy.mockResolvedValue(true);
    await expect(
      service.create({ nom: 'Tomate', categorie: CategorieProduit.LEGUME, unite: UniteProduit.KG }),
    ).rejects.toBeInstanceOf(ConflictException);
    expect(repo.save).not.toHaveBeenCalled();
  });

  it('modifie un produit', async () => {
    repo.findOneBy.mockResolvedValue({ ...tomate });
    const modifie = await service.update(1, { unite: UniteProduit.PIECE });
    expect(modifie.unite).toBe(UniteProduit.PIECE);
  });

  it('supprime un produit existant', async () => {
    repo.findOneBy.mockResolvedValue(tomate);
    await service.remove(1);
    expect(repo.remove).toHaveBeenCalledWith(tomate);
  });
});
