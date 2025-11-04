import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TenantService } from './tenant.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@ApiTags('tenants')
@Controller('tenants')
export class TenantController {
  constructor(private tenantService: TenantService) {}

  @Get()
  @ApiOperation({ summary: 'Get all active tenants' })
  async getAllTenants() {
    return this.tenantService.getAllTenants();
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get tenant by slug' })
  async getTenant(@Param('slug') slug: string) {
    return this.tenantService.getTenantBySlug(slug);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register new tenant with owner' })
  async register(@Body() dto: CreateTenantDto) {
    return this.tenantService.registerTenant(dto);
  }
}