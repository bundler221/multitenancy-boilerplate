'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiClient } from '@/lib/apiClient';
import { log } from 'node:console';
import { getAccessToken } from '@/lib/auth';

interface UserData {
  userId: string;
  email: string;
  username: string;
  tenant: {
    id: string;
    slug: string;
    name: string;
  } | null;
  roles: string[];
}

export default function DashboardPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.tenant as string;
  
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
console.log(getAccessToken);

  useEffect(() => {
    syncUser();
  }, [slug]);

  const syncUser = async () => {
    try {
      console.log('📝 Syncing user for tenant:', slug);
      const response = await apiClient.syncUser(slug);
      console.log('✅ User synced:', response);
      setUser(response);
      setLoading(false);
    } catch (err: any) {
      console.error('❌ Sync failed:', err);
      setError(err.message);
      setLoading(false);
      
      // Redirect to login after 2 seconds
      setTimeout(() => {
        router.push(`/t/${slug}/callback`);
      }, 2000);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl">Loading...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded mb-4">
            <p className="font-bold">Error:</p>
            <p>{error}</p>
          </div>
          <p className="text-gray-600">Redirecting to login...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-xl">Unauthorized</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-600">
            Welcome, <span className="font-semibold">{user.email}</span>
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Tenant Information</h2>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-600">Name:</dt>
                <dd className="font-semibold">{user.tenant?.name}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Slug:</dt>
                <dd className="font-mono text-sm">{user.tenant?.slug}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">ID:</dt>
                <dd className="font-mono text-xs text-gray-500">{user.tenant?.id}</dd>
              </div>
            </dl>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold mb-4">Your Profile</h2>
            <dl className="space-y-2">
              <div>
                <dt className="text-sm text-gray-600">Email:</dt>
                <dd className="font-semibold">{user.email}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Username:</dt>
                <dd className="font-mono text-sm">{user.username}</dd>
              </div>
              <div>
                <dt className="text-sm text-gray-600">Roles:</dt>
                <dd className="flex gap-2 mt-1">
                  {user.roles.map(role => (
                    <span
                      key={role}
                      className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                    >
                      {role}
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        <section>
          <h2 className="text-2xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-4 rounded-lg transition-colors">
              Create Project
            </button>
            <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-4 rounded-lg transition-colors">
              View Projects
            </button>
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-4 rounded-lg transition-colors">
              Manage Team
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
