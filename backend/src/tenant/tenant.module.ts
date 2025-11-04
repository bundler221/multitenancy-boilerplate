import { Module } from '@nestjs/common';
import { TenantController } from './tenant.controller';
import { TenantService } from './tenant.service';
import { KeycloakAdminService } from './keycloak-admin.service';
import { AppConfigService } from '../config/config.service';

@Module({
  controllers: [TenantController],
  providers: [TenantService, KeycloakAdminService, AppConfigService],
  exports: [TenantService, KeycloakAdminService]
})
export class TenantModule {}