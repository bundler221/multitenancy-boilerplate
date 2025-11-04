"use client";

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/apiClient';

interface Tenant {
  id: string;
  slug: string;
  name: string;
  clientId: string;
  isActive: boolean;
}

export function useTenant(slug: string) {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTenant() {
      try {
        const data = await apiClient.getTenant(slug);
        setTenant(data);
      } catch (err) {
        setError('Failed to load tenant');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchTenant();
  }, [slug]);

  return { tenant, loading, error };
}
