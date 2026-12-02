import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { Role } from '../../utilisateurs/entities/utilisateur.entity.js';
import { JwtPayload, PUBLIC_KEY, ROLES_KEY } from '../decorators/auth.decorators.js';

type RequeteAuth = { headers: { authorization?: string }; utilisateur?: JwtPayload };

/**
 * Guard global : toute route exige un jeton JWT valide, sauf celles marquées @Public().
 * Sur une route publique, un jeton valide est quand même lu (pour savoir qui consulte).
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const estPublic = this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    const requete = context.switchToHttp().getRequest<RequeteAuth>();
    const [type, jeton] = requete.headers.authorization?.split(' ') ?? [];

    if (type === 'Bearer' && jeton) {
      try {
        requete.utilisateur = await this.jwt.verifyAsync<JwtPayload>(jeton);
        return true;
      } catch {
        if (!estPublic) throw new UnauthorizedException('Jeton invalide ou expiré');
      }
    }
    if (estPublic) return true;
    throw new UnauthorizedException('Authentification requise');
  }
}

/** Guard global : vérifie le rôle si la route porte @Roles(...). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;
    const { utilisateur } = context.switchToHttp().getRequest<RequeteAuth>();
    if (!utilisateur || !roles.includes(utilisateur.role)) {
      throw new ForbiddenException('Droits insuffisants');
    }
    return true;
  }
}
