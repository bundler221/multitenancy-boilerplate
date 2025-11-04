import { TenantProvider } from '@/contexts/TenantContext'

export default function TenantLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: { tenant: string }
}) {
  return (
    <TenantProvider tenantSlug={params.tenant}>
      {children}
    </TenantProvider>
  )
}
