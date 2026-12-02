import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Role, Utilisateur } from '../utilisateurs/entities/utilisateur.entity.js';
import { JwtPayload } from './decorators/auth.decorators.js';
import { AuthReponseDto, ConnexionDto, InscriptionDto } from './dto/auth.dto.js';

@Injectable()
export class AuthService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectRepository(Utilisateur)
    private readonly utilisateurs: Repository<Utilisateur>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  /** Au démarrage, crée le compte administrateur défini dans les variables d'environnement. */
  async onApplicationBootstrap(): Promise<void> {
    const email = this.config.get<string>('ADMIN_EMAIL');
    const motDePasse = this.config.get<string>('ADMIN_PASSWORD');
    if (!email || !motDePasse) return;
    if (await this.utilisateurs.existsBy({ email: email.toLowerCase() })) return;
    await this.creerCompte({ email, motDePasse, nomAffiche: 'Administrateur' }, Role.ADMIN);
    this.logger.log(`Compte administrateur créé : ${email}`);
  }

  async inscription(dto: InscriptionDto): Promise<AuthReponseDto> {
    if (await this.utilisateurs.existsBy({ email: dto.email.toLowerCase() })) {
      throw new ConflictException('Un compte existe déjà avec cet e-mail');
    }
    return this.reponse(await this.creerCompte(dto, Role.MEMBRE));
  }

  async connexion(dto: ConnexionDto): Promise<AuthReponseDto> {
    const utilisateur = await this.utilisateurs
      .createQueryBuilder('u')
      .addSelect(['u.motDePasseHash', 'u.email'])
      .where('u.email = :email', { email: dto.email.toLowerCase() })
      .getOne();
    // Même message dans les deux cas pour ne pas révéler si l'e-mail existe.
    if (!utilisateur || !(await bcrypt.compare(dto.motDePasse, utilisateur.motDePasseHash))) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect');
    }
    return this.reponse(utilisateur);
  }

  async profil(id: number): Promise<Utilisateur> {
    const utilisateur = await this.utilisateurs
      .createQueryBuilder('u')
      .addSelect('u.email')
      .where('u.id = :id', { id })
      .getOne();
    if (!utilisateur) throw new NotFoundException('Utilisateur introuvable');
    return utilisateur;
  }

  async creerCompte(
    dto: InscriptionDto | (ConnexionDto & { nomAffiche: string }),
    role: Role,
  ): Promise<Utilisateur> {
    const sauve = await this.utilisateurs.save(
      this.utilisateurs.create({
        email: dto.email.toLowerCase(),
        nomAffiche: dto.nomAffiche,
        motDePasseHash: await bcrypt.hash(dto.motDePasse, 10),
        role,
      }),
    );
    const { motDePasseHash: _, ...sansHash } = sauve;
    return sansHash as Utilisateur;
  }

  private async reponse(utilisateur: Utilisateur): Promise<AuthReponseDto> {
    const payload: JwtPayload = {
      sub: utilisateur.id,
      email: utilisateur.email,
      nomAffiche: utilisateur.nomAffiche,
      role: utilisateur.role,
    };
    const { motDePasseHash: _, ...sansHash } = utilisateur;
    return { accessToken: await this.jwt.signAsync(payload), utilisateur: sansHash as Utilisateur };
  }
}
