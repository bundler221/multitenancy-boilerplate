import { TenantDashboard } from '@/components/TenantDashboard'

export default function TenantPage({ params }: { params: { tenant: string } }) {
  return <TenantDashboard tenantSlug={params.tenant} />
}
