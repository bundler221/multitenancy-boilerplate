import { Injectable, NestMiddleware, NotFoundException } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { TenantService } from './tenant.service';

@Injectable()
export class TenantResolverMiddleware implements NestMiddleware {
  constructor(private tenantService: TenantService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    // Get tenant slug from X-Tenant-Id header
    const tenantSlug = req.headers['x-tenant-id'] as string;

    console.log('🔍 Tenant Middleware:', {
      path: req.path,
      method: req.method,
      tenantSlug,
      headers: req.headers
    });

    if (!tenantSlug) {
      console.error('❌ Missing X-Tenant-Id header');
      return res.status(400).json({
        statusCode: 400,
        message: 'X-Tenant-Id header is required',
        error: 'Bad Request'
      });
    }

    try {
      // Resolve tenant
      const tenant = await this.tenantService.getTenantBySlug(tenantSlug);

      // Inject into request
      req['tenant'] = tenant;
      req['tenantId'] = tenant.id;

      console.log('✅ Tenant resolved:', {
        id: tenant.id,
        slug: tenant.slug,
        name: tenant.name
      });

      next();
    } catch (error) {
      console.error('❌ Tenant resolution failed:', error.message);
      
      if (error instanceof NotFoundException) {
        return res.status(404).json({
          statusCode: 404,
          message: `Tenant '${tenantSlug}' not found`,
          error: 'Not Found'
        });
      }

      return res.status(500).json({
        statusCode: 500,
        message: 'Internal server error',
        error: 'Internal Server Error'
      });
    }
  }
}