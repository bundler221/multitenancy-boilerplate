"use client";

import { createContext, useContext, ReactNode } from 'react';

interface Tenant {
  id: string;
  slug: string;
  name: string;
  clientId: string;
}

interface TenantContextValue {
  tenant: Tenant | null;
  tenantSlug: string;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ 
  children, 
  tenantSlug 
}: { 
  children: ReactNode;
  tenantSlug: string;
}) {
  // In a real app, fetch tenant data here
  const tenant: Tenant = {
    id: '1',
    slug: tenantSlug,
    name: `Tenant ${tenantSlug.toUpperCase()}`,
    clientId: `${tenantSlug}-app`
  };

  return (
    <TenantContext.Provider value={{ tenant, tenantSlug }}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenantContext() {
  const context = useContext(TenantContext);
  if (!context) {
    throw new Error('useTenantContext must be used within TenantProvider');
  }
  return context;
}
