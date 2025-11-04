import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';
import jwksClient from 'jwks-rsa';
import { AppConfigService } from '../config/config.service';

export interface TokenPayload {
  sub: string;
  email?: string;
  preferred_username?: string;
  azp?: string; // authorized party (clientId)
  aud?: string | string[];
  iss?: string;
  nbf?: number;
  exp?: number;
  iat?: number;
  resource_access?: {
    [clientId: string]: {
      roles: string[];
    };
  };
  realm_access?: {
    roles: string[];
  };
}

@Injectable()
export class KeycloakService {
  private jwksClient: jwksClient.JwksClient;
  private expectedIssuer: string;

  constructor(private config: AppConfigService) {
    this.jwksClient = jwksClient({
      jwksUri: this.config.keycloakJwksUri,
      cache: true,
      cacheMaxAge: 10 * 60 * 1000, // 10 minutes
      rateLimit: true,
      jwksRequestsPerMinute: 30,
    });

    // Derive expected issuer from Keycloak URL + realm
    // e.g., http://localhost:8080/auth/realms/saas
    const base = this.config.keycloakUrl.replace(/\/$/, '');
    this.expectedIssuer = `${base}/realms/${this.config.keycloakRealm}`;
  }

  private async getSigningKey(kid: string): Promise<string> {
    const key = await this.jwksClient.getSigningKey(kid);
    return key.getPublicKey();
  }

  async verifyToken(token: string): Promise<TokenPayload> {
    try {
      // Decode header to get KID
      const decoded = jwt.decode(token, { complete: true }) as jwt.Jwt | null;
      if (!decoded || typeof decoded === 'string' || !decoded.header?.kid) {
        throw new UnauthorizedException('Invalid token format');
      }

      const signingKey = await this.getSigningKey(decoded.header.kid);

      // Verify signature and basic claims
      const verified = jwt.verify(token, signingKey, {
        algorithms: ['RS256'],
        issuer: this.expectedIssuer,
        // audience: optional strict check if you want to enforce clientId match:
        // audience: [req.tenant?.clientId], // don't use env allowlist
      }) as TokenPayload;

      // Basic time checks (nbf/exp handled by jwt.verify)
      if (!verified.sub) {
        throw new UnauthorizedException('Token missing subject (sub)');
      }

      return verified;
    } catch (err: any) {
      // Improve debuggability during integration
      const msg =
        err?.message?.includes('jwt expired') ? 'Token expired' :
        err?.message?.includes('jwt not active') ? 'Token not active (nbf)' :
        err?.message?.includes('invalid signature') ? 'Invalid signature' :
        err?.message?.includes('issuer invalid') ? 'Invalid issuer' :
        err?.message || 'Token verification failed';

      throw new UnauthorizedException(msg);
    }
  }

  extractRoles(payload: TokenPayload, clientId?: string): string[] {
    const roles: string[] = [];

    // Realm roles
    if (payload.realm_access?.roles) {
      roles.push(...payload.realm_access.roles);
    }

    // Client-specific roles
    if (clientId && payload.resource_access?.[clientId]?.roles) {
      roles.push(...payload.resource_access[clientId].roles);
    }

    return roles;
  }
}
