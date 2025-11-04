    import 'express';

declare global {
  namespace Express {
    interface Request {
      tenant?: {
        id: string;
        slug: string;
        name: string;
        clientId: string;
        isActive: boolean;
        createdAt?: Date;
      };
      tenantId?: string;
      user?: any;
      roles?: string[];
    }
  }
}
