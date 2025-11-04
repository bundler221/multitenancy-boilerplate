import { Injectable } from '@nestjs/common';
import { ConfigService as NestConfigService } from '@nestjs/config';

@Injectable()
export class AppConfigService {
  constructor(private configService: NestConfigService) {}

  get keycloakRealm(): string {
    return this.configService.get<string>('KEYCLOAK_REALM', 'saas');
  }

  get keycloakUrl(): string {
    return this.configService.get<string>('KEYCLOAK_URL', 'http://localhost:8080/auth');
  }

  get keycloakJwksUri(): string {
    return this.configService.get<string>(
      'KEYCLOAK_JWKS_URI',
      `${this.keycloakUrl}/realms/${this.keycloakRealm}/protocol/openid-connect/certs`
    );
  }

  get allowedAudiences(): string[] {
    const audiences = this.configService.get<string>('JWT_AUDIENCE_ALLOWLIST', '');
    return audiences.split(',').filter(Boolean);
  }

  get redisHost(): string {
    return this.configService.get<string>('REDIS_HOST', 'localhost');
  }

  get redisPort(): number {
    return this.configService.get<number>('REDIS_PORT', 6379);
  }
}
