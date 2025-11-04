"use client";

import { useEffect, useState } from 'react';
import { keycloakClient } from '@/lib/keycloakClient';
import { useRouter } from 'next/navigation';

export function LoginButton({ tenantSlug }: { tenantSlug: string }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check authentication by trying to fetch user data
    checkAuth();
  }, [tenantSlug]);

  const checkAuth = async () => {
    try {
      // Try to fetch user data - if cookies are valid, this will succeed
      const response = await fetch('http://localhost:4000/api/v1/auth/sync-user', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Tenant-Id': tenantSlug,
        }
      });

      if (response.ok) {
        setIsAuthenticated(true);
      } else {
        setIsAuthenticated(false);
      }
    } catch (error) {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    const clientId = `${tenantSlug}-app`;
    const redirectUri = `${window.location.origin}/api/auth/callback`;
    
    const loginUrl = keycloakClient.getLoginUrl({
      clientId,
      redirectUri,
      state: tenantSlug  // ← Pass tenant slug as state
    });
    
    console.log('🔐 Redirecting to login:', {
      clientId,
      redirectUri,
      state: tenantSlug
    });
    
    window.location.href = loginUrl;
  };

  const handleLogout = async () => {
    // Clear cookies on backend first
    try {
      await fetch('http://localhost:4000/api/v1/auth/logout', {
        method: 'POST',
        credentials: 'include'
      });
    } catch (error) {
      console.error('Logout failed:', error);
    }

    // Redirect to Keycloak logout
    const redirectUri = window.location.origin;
    const logoutUrl = keycloakClient.getLogoutUrl(redirectUri);
    
    window.location.href = logoutUrl;
  };

  if (loading) {
    return (
      <button
        disabled
        className="bg-gray-400 text-white px-4 py-2 rounded cursor-not-allowed"
      >
        Loading...
      </button>
    );
  }

  if (isAuthenticated) {
    return (
      <button
        onClick={handleLogout}
        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded transition-colors"
      >
        Logout
      </button>
    );
  }

  return (
    <button
      onClick={handleLogin}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded transition-colors"
    >
      Sign In / Sign Up
    </button>
  );
}
