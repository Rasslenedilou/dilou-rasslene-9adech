import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Role, Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  let service: AuthService;
  let enBase: Utilisateur | null;
  const repo = {
    existsBy: vi.fn(),
    create: vi.fn((d) => d),
    save: vi.fn(async (u) => ({ id: 7, role: Role.MEMBRE, ...u })),
    findOneBy: vi.fn(),
    createQueryBuilder: vi.fn(() => ({
      addSelect: () => ({ where: () => ({ getOne: async () => enBase }) }),
    })),
  };
  const jwt = { signAsync: vi.fn(async () => 'jeton.jwt') };

  beforeEach(async () => {
    vi.clearAllMocks();
    enBase = null;
    const module = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: getRepositoryToken(Utilisateur), useValue: repo },
        { provide: JwtService, useValue: jwt },
        { provide: ConfigService, useValue: { get: () => undefined } },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  it('inscrit un membre avec un mot de passe haché et sans renvoyer le hash', async () => {
    repo.existsBy.mockResolvedValue(false);
    const rep = await service.inscription({ email: 'Amira@Ex.tn', motDePasse: 'motdepasse', nomAffiche: 'Amira' });
    const sauve = repo.save.mock.calls[0][0];
    expect(sauve.email).toBe('amira@ex.tn');
    expect(sauve.motDePasseHash).not.toBe('motdepasse');
    expect(await bcrypt.compare('motdepasse', sauve.motDePasseHash)).toBe(true);
    expect(rep.accessToken).toBe('jeton.jwt');
    expect(rep.utilisateur).not.toHaveProperty('motDePasseHash');
  });

  it('refuse un e-mail déjà utilisé (409)', async () => {
    repo.existsBy.mockResolvedValue(true);
    await expect(
      service.inscription({ email: 'a@b.tn', motDePasse: 'motdepasse', nomAffiche: 'A' }),
    ).rejects.toBeInstanceOf(ConflictException);
  });

  it('connecte avec le bon mot de passe', async () => {
    enBase = { id: 1, email: 'a@b.tn', nomAffiche: 'A', role: Role.ADMIN, motDePasseHash: await bcrypt.hash('secret123', 4), creeLe: new Date() };
    const rep = await service.connexion({ email: 'a@b.tn', motDePasse: 'secret123' });
    expect(jwt.signAsync).toHaveBeenCalledWith({ sub: 1, email: 'a@b.tn', nomAffiche: 'A', role: Role.ADMIN });
    expect(rep.utilisateur).not.toHaveProperty('motDePasseHash');
  });

  it('refuse un mauvais mot de passe (401)', async () => {
    enBase = { id: 1, email: 'a@b.tn', nomAffiche: 'A', role: Role.MEMBRE, motDePasseHash: await bcrypt.hash('secret123', 4), creeLe: new Date() };
    await expect(service.connexion({ email: 'a@b.tn', motDePasse: 'faux' })).rejects.toBeInstanceOf(UnauthorizedException);
  });
});
