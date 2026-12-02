import { NotFoundException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ILike } from 'typeorm';
import { Marche } from './entities/marche.entity.js';
import { MarchesService } from './marches.service.js';

describe('MarchesService', () => {
  let service: MarchesService;
  const repo = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((dto) => dto),
    save: vi.fn(async (e) => ({ id: 1, ...e })),
    remove: vi.fn(),
  };

  beforeEach(async () => {
    vi.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [MarchesService, { provide: getRepositoryToken(Marche), useValue: repo }],
    }).compile();
    service = module.get(MarchesService);
  });

  it('filtre par ville sans tenir compte de la casse', async () => {
    repo.find.mockResolvedValue([]);
    await service.findAll({ ville: ' sfax ' });
    expect(repo.find).toHaveBeenCalledWith({
      where: { ville: ILike('sfax') },
      order: { ville: 'ASC', nom: 'ASC' },
    });
  });

  it('crée un marché', async () => {
    const cree = await service.create({ nom: 'Marché central', ville: 'Sfax', gouvernorat: 'Sfax' });
    expect(cree).toMatchObject({ id: 1, ville: 'Sfax' });
  });

  it('lève NotFoundException pour un marché inexistant', async () => {
    repo.findOneBy.mockResolvedValue(null);
    await expect(service.update(42, { nom: 'X' })).rejects.toBeInstanceOf(NotFoundException);
    expect(repo.save).not.toHaveBeenCalled();
  });
});
