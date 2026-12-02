import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { JwtPayload } from '../auth/decorators/auth.decorators.js';
import { MarchesService } from '../marches/marches.service.js';
import { ProduitsService } from '../produits/produits.service.js';
import { Role } from '../utilisateurs/entities/utilisateur.entity.js';
import { RelevePrix } from './entities/releve-prix.entity.js';
import { RelevesService } from './releves.service.js';
import { aujourdHui, decalerDate } from './statistiques.js';

describe('RelevesService', () => {
  let service: RelevesService;
  const membre: JwtPayload = { sub: 5, email: 'm@9adech.tn', nomAffiche: 'M', role: Role.MEMBRE };
  const repo = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((d) => d),
    save: vi.fn(async (r) => ({ id: 1, ...r })),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    repo.find.mockResolvedValue([]);
    const module = await Test.createTestingModule({
      providers: [
        RelevesService,
        { provide: getRepositoryToken(RelevePrix), useValue: repo },
        { provide: ProduitsService, useValue: { findOne: vi.fn(async (id) => ({ id, nom: 'Tomate' })) } },
        { provide: MarchesService, useValue: { findOne: vi.fn(async (id) => ({ id, nom: 'Central' })) } },
      ],
    }).compile();
    service = module.get(RelevesService);
  });

  it("crée un relevé daté d'aujourd'hui avec l'auteur connecté", async () => {
    const cree = await service.create({ produitId: 1, marcheId: 2, prixMillimes: 2800 }, membre);
    expect(cree).toMatchObject({ prixMillimes: 2800, dateReleve: aujourdHui(), auteur: { id: 5 } });
  });

  it('refuse une date dans le futur', async () => {
    await expect(
      service.create({ produitId: 1, marcheId: 1, prixMillimes: 2800, dateReleve: decalerDate(aujourdHui(), 2) }, membre),
    ).rejects.toBeInstanceOf(BadRequestException);
  });

  it('refuse un prix non plausible', async () => {
    repo.find.mockResolvedValue([{ prixMillimes: 2000 }, { prixMillimes: 2100 }, { prixMillimes: 1900 }]);
    await expect(service.create({ produitId: 1, marcheId: 1, prixMillimes: 9000 }, membre)).rejects.toThrow(
      /moyenne récente de ce produit est de 2\.000 DT/,
    );
  });

  it("interdit de modifier le relevé d'un autre membre", async () => {
    repo.findOneBy.mockResolvedValue({ id: 3, auteur: { id: 99 }, produit: { id: 1 }, prixMillimes: 2000 });
    await expect(service.update(3, { prixMillimes: 2100 }, membre)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it("autorise l'administrateur à supprimer n'importe quel relevé", async () => {
    const releve = { id: 3, auteur: { id: 99 } };
    repo.findOneBy.mockResolvedValue(releve);
    await service.remove(3, { ...membre, role: Role.ADMIN });
    expect(repo.remove).toHaveBeenCalledWith(releve);
  });
});
