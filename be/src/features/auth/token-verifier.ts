import { Injectable } from '@nestjs/common';
import { jwtVerify, type JWTPayload } from 'jose';
import { Config } from '../../shared/config/config.js';
import { ApiError } from '../../shared/http/errors.filter.js';
import type { Identity } from './identity.js';
import { SigningKeys } from './signing-keys.js';

export const appRoles = ['portfolio-user', 'portfolio-admin'];

interface KeycloakClaims extends JWTPayload {
  email?: string;
  email_verified?: boolean;
  name?: string;
  preferred_username?: string;
  realm_access?: { roles?: string[] };
}

const signedOut = () => new ApiError(401, 'Sign in to continue.');

@Injectable()
export class TokenVerifier {
  constructor(
    private readonly config: Config,
    private readonly keys: SigningKeys,
  ) {}

  async verify(token: string): Promise<Identity> {
    let claims: KeycloakClaims;
    try {
      const { payload } = await jwtVerify<KeycloakClaims>(token, this.keys.resolve, {
        issuer: this.config.keycloakIssuer,
        audience: this.config.keycloakAudience,
        algorithms: ['RS256'],
        requiredClaims: ['sub', 'exp'],
      });
      claims = payload;
    } catch {
      throw signedOut();
    }
    const email = claims.email?.trim().toLowerCase();
    if (!claims.sub || !claims.exp || !email) throw signedOut();
    if (!claims.realm_access?.roles?.some((role) => appRoles.includes(role))) {
      throw new ApiError(403, 'Your account has no access to this application.');
    }
    return {
      id: claims.sub,
      email,
      emailVerified: claims.email_verified === true,
      name: claims.name?.trim() || claims.preferred_username || email,
      expiresAt: claims.exp * 1000,
    };
  }
}
