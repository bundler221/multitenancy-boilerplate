import { Module, Global } from '@nestjs/common';
import { KeycloakService } from './keycloak.service';
import { KeycloakGuard } from './keycloak.guard';
import { RolesGuard } from './roles.guard';
import { AppConfigService } from '../config/config.service';
import { AuthController } from './auth.controller';
import { TenantModule } from '../tenant/tenant.module';

@Global()
@Module({
  imports: [TenantModule],
  providers: [KeycloakService, KeycloakGuard, RolesGuard, AppConfigService],
  controllers: [AuthController],
  exports: [KeycloakService, KeycloakGuard, RolesGuard]
})
export class AuthModule {}
