import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { KeycloakAdminService } from './keycloak-admin.service';
import { CreateTenantDto } from './dto/create-tenant.dto';

@Injectable()
export class TenantService {
  constructor(
    private prisma: PrismaService,
    private keycloakAdmin: KeycloakAdminService
  ) {}

  async getAllTenants() {
    return this.prisma.tenant.findMany({
      where: { isActive: true },
      select: {
        id: true,
        slug: true,
        name: true,
        clientId: true,
        isActive: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });
  }

  async getTenantBySlug(slug: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { slug },
      select: {
        id: true,
        slug: true,
        name: true,
        clientId: true,
        isActive: true,
        createdAt: true,
        configJson: true
      }
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant ${slug} not found`);
    }

    return tenant;
  }

  async getTenantById(id: string) {
    const tenant = await this.prisma.tenant.findUnique({
      where: { id }
    });

    if (!tenant) {
      throw new NotFoundException(`Tenant with ID ${id} not found`);
    }

    return tenant;
  }

  async registerTenant(dto: CreateTenantDto) {
    // 1. Check if tenant slug already exists
    const existing = await this.prisma.tenant.findUnique({
      where: { slug: dto.tenantSlug }
    });

    if (existing) {
      throw new BadRequestException(`Tenant ${dto.tenantSlug} already exists`);
    }

    const clientId = `${dto.tenantSlug}-app`;
    const redirectUris = [
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/api/auth/callback`,
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/t/${dto.tenantSlug}/callback`
    ];

    try {
      // 2. Create Keycloak client
      console.log(`Creating Keycloak client: ${clientId}`);
      await this.keycloakAdmin.createClient(clientId, redirectUris);

      // 3. Create user in Keycloak
      console.log(`Creating Keycloak user: ${dto.ownerEmail}`);
      await this.keycloakAdmin.createUser({
        email: dto.ownerEmail,
        firstName: dto.ownerFirstName,
        lastName: dto.ownerLastName,
        password: dto.ownerPassword,
        clientId
      });

      // 4. Create tenant in database
      const tenant = await this.prisma.tenant.create({
        data: {
          slug: dto.tenantSlug,
          name: dto.tenantName,
          clientId,
          configJson: dto.configJson || {},
          isActive: true
        }
      });

      console.log(`✅ Tenant created successfully: ${tenant.slug}`);
      
      return {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name,
        clientId: tenant.clientId,
        isActive: tenant.isActive
      };

    } catch (error) {
      console.error('Failed to create tenant:', error);
      
      // Cleanup: try to delete created resources
      try {
        await this.keycloakAdmin.deleteClient(clientId);
      } catch (e) {
        console.error('Cleanup failed:', e);
      }

      throw new BadRequestException(
        `Failed to create tenant: ${error.message}`
      );
    }
  }

  async updateAudienceAllowlist() {
    const tenants = await this.getAllTenants();
    const clientIds = tenants.map(t => t.clientId).join(',');
    
    console.log(`📝 Update JWT_AUDIENCE_ALLOWLIST in .env to: ${clientIds}`);
    
    return { clientIds, count: tenants.length };
  }
}