import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { KeycloakService } from './keycloak.service';

@Injectable()
export class KeycloakGuard implements CanActivate {
  constructor(private keycloakService: KeycloakService) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    const req = ctx.switchToHttp().getRequest();

    // Token from Authorization header (preferred)
    const h = req.headers?.authorization as string | undefined;
    let token = h?.startsWith('Bearer ') ? h.slice(7) : undefined;

    // Fallback: HTTP-only cookie set by the callback
    if (!token) {
      const c = req.cookies || {};
      token = c.access_token || c.accesstoken || c['access-token'];
    }

    if (!token) {
      throw new UnauthorizedException('No authorization header and no access token cookie');
    }

    // Verify signature, issuer, nbf, exp via JWKS
    const payload = await this.keycloakService.verifyToken(token);

    // Optional strict binding without env:
    // if (req.tenant?.clientId && payload?.azp && payload.azp !== req.tenant.clientId) {
    //   throw new UnauthorizedException('Token client does not match requested tenant');
    // }

    // Strict tenant-token pairing (DB-driven, no env needed)
        if (req.tenant?.clientId && payload?.azp) {
          if (payload.azp !== req.tenant.clientId) {
              throw new UnauthorizedException('Token client does not match requested tenant');
          }
        }

    req.user = payload;
    req.roles = this.keycloakService.extractRoles(payload, req.tenant?.clientId);
    return true;
    }
}
