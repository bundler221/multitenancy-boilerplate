"use client";

import { useEffect, useState } from 'react';
import { useTenant } from '@/hooks/useTenant';
import { apiClient } from '@/lib/apiClient';
import { LoginButton } from './LoginButton';

interface Project {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
}

export function TenantDashboard({ tenantSlug }: { tenantSlug: string }) {
  const { tenant, loading: tenantLoading } = useTenant(tenantSlug);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (tenant) {
      loadProjects();
    }
  }, [tenant]);

  const loadProjects = async () => {
    try {
      const token = localStorage.getItem(`token_${tenantSlug}`);
      
      if (!token) {
        setError('Please sign in to view projects');
        setLoading(false);
        return;
      }

      const data = await apiClient.getProjects(tenantSlug, token);
      setProjects(data);
    } catch (error) {
      console.error('Failed to load projects:', error);
      setError('Failed to load projects. Please sign in.');
    } finally {
      setLoading(false);
    }
  };

  if (tenantLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl">Loading...</div>
      </div>
    );
  }

  if (!tenant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl text-red-600">Tenant not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <header className="mb-8 flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold mb-2">{tenant.name}</h1>
          <p className="text-gray-600">Tenant ID: {tenant.slug}</p>
        </div>
        <LoginButton tenantSlug={tenantSlug} />
      </header>

      <section>
        <h2 className="text-2xl font-semibold mb-4">Projects</h2>
        
        {error ? (
          <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
            {error}
          </div>
        ) : loading ? (
          <p className="text-gray-500">Loading projects...</p>
        ) : projects.length === 0 ? (
          <p className="text-gray-500">No projects yet</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="border rounded-lg p-4 hover:shadow-lg transition-shadow"
              >
                <h3 className="text-xl font-semibold mb-2">{project.name}</h3>
                <p className="text-gray-600 text-sm">{project.description}</p>
                <p className="text-xs text-gray-400 mt-2">
                  Created: {new Date(project.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
