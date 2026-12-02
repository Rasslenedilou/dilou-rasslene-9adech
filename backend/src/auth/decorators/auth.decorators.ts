import { applyDecorators, createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { ApiBearerAuth, ApiForbiddenResponse, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Role } from '../../utilisateurs/entities/utilisateur.entity.js';

/** Contenu du jeton JWT, attaché à la requête après vérification. */
export interface JwtPayload {
  sub: number;
  email: string;
  nomAffiche: string;
  role: Role;
}

export const PUBLIC_KEY = 'estPublic';
export const ROLES_KEY = 'roles';

/** Route accessible sans être connecté. */
export const Public = () => SetMetadata(PUBLIC_KEY, true);

/** Route réservée aux rôles indiqués. */
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

/** Injecte l'utilisateur connecté (contenu du jeton) dans un paramètre de méthode. */
export const UtilisateurCourant = createParamDecorator(
  (_: unknown, ctx: ExecutionContext): JwtPayload | undefined =>
    ctx.switchToHttp().getRequest<{ utilisateur?: JwtPayload }>().utilisateur,
);

/** Raccourci : route réservée à l'administrateur, documentée dans Swagger (401 / 403). */
export const AdminSeulement = () =>
  applyDecorators(
    Roles(Role.ADMIN),
    ApiBearerAuth(),
    ApiUnauthorizedResponse({ description: 'Non connecté ou jeton invalide' }),
    ApiForbiddenResponse({ description: 'Réservé aux administrateurs' }),
  );

/** Raccourci : route réservée aux utilisateurs connectés, documentée dans Swagger (401). */
export const ConnecteSeulement = () =>
  applyDecorators(ApiBearerAuth(), ApiUnauthorizedResponse({ description: 'Non connecté ou jeton invalide' }));
