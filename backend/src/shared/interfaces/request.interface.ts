import { Request } from 'express';
import { Tenant } from '@prisma/client';
import { TokenPayload } from '../../auth/keycloak.service';

export interface AuthenticatedRequest extends Request {
  tenant?: Tenant;
  tenantId?: string;
  user?: TokenPayload;
  roles?: string[];
}
