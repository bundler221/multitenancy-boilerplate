'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { apiClient } from '@/lib/apiClient';

interface Tenant {
  id: string;
  slug: string;
  name: string;
  isActive: boolean;
  createdAt: string;
}

export default function Home() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTenants();
  }, []);

  const fetchTenants = async () => {
    try {
      console.log('📝 Fetching all tenants...');
      
      const data = await apiClient.getAllTenants();
      console.log('✅ Tenants:', data);
      
      setTenants(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err: any) {
      console.error('❌ Error fetching tenants:', err);
      setError(err.message);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl">Loading tenants...</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded max-w-lg">
          <h2 className="font-bold mb-2">Error Loading Tenants</h2>
          <p className="mb-4">{error}</p>
          <button
            onClick={fetchTenants}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-4 text-center">SaaS Multitenant Application</h1>
        <p className="text-xl mb-8 text-center text-gray-600">Select your tenant to continue:</p>

        {tenants.length === 0 ? (
          <div className="text-center bg-gray-50 rounded-lg p-8">
            <p className="text-gray-600 mb-4">No tenants available</p>
            <Link 
              href="/register"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
            >
              Create Your First Tenant
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {tenants.map((tenant) => (
                <Link
                  key={tenant.id}
                  href={`/t/${tenant.slug}/callback`}
                  className="group rounded-lg border border-gray-300 bg-white px-5 py-4 transition-all hover:border-blue-500 hover:shadow-lg"
                >
                  <h2 className="mb-3 text-2xl font-semibold">
                    {tenant.name}
                    <span className="inline-block transition-transform group-hover:translate-x-1 motion-reduce:transform-none ml-2">
                      →
                    </span>
                  </h2>
                  <p className="m-0 max-w-[30ch] text-sm text-gray-600">
                    Access {tenant.slug} workspace
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Created: {new Date(tenant.createdAt).toLocaleDateString()}
                  </p>
                </Link>
              ))}
            </div>

            <div className="mt-8 text-center">
              <Link 
                href="/register"
                className="text-blue-600 hover:text-blue-800 hover:underline"
              >
                + Create New Tenant
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
