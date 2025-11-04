import { Controller, Post, Get, Req, UseGuards, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenantService } from '../tenant/tenant.service';
import { CreateTenantDto } from '../tenant/dto/create-tenant.dto';
import { KeycloakGuard } from './keycloak.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private tenantService: TenantService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new tenant with owner account' })
  async register(@Body() dto: CreateTenantDto) {
    return this.tenantService.registerTenant(dto);
  }

  // New: minimal auth check endpoint
  @Get('me')
  @UseGuards(KeycloakGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Return authenticated user and resolved tenant' })
  me(@Req() req: any) {
    const user = req.user;
    const tenant = req.tenant;

    return {
      userId: user?.sub,
      email: user?.email || user?.preferred_username,
      username: user?.preferred_username,
      tenant: tenant
        ? { id: tenant.id, slug: tenant.slug, name: tenant.name }
        : null,
      roles: req.roles || [],
    };
  }

  // Optional: keep for backward compatibility
  @Post('sync-user')
  @UseGuards(KeycloakGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sync authenticated user data (legacy)' })
  async syncUser(@Req() req: any) {
    const user = req.user;
    const tenant = req.tenant;

    return {
      userId: user.sub,
      email: user.email || user.preferred_username,
      username: user.preferred_username,
      tenant: tenant
        ? { id: tenant.id, slug: tenant.slug, name: tenant.name }
        : null,
      roles: req.roles || [],
    };
  }
}
  