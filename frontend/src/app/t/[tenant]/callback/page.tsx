'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { keycloakClient } from '@/lib/keycloakClient';
import Link from 'next/link';

export default function CallbackPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const slug = params.tenant as string;
  
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState('Preparing login...');

  useEffect(() => {
    // Check if we came back from an error
    const errorParam = searchParams.get('error');
    const errorDetails = searchParams.get('details');
    
    if (errorParam) {
      setError(errorDetails || errorParam);
      return;
    }

    // Check if user is already authenticated
    checkAuthAndRedirect();
  }, []);

  const checkAuthAndRedirect = async () => {
    try {
      const response = await fetch('http://localhost:4000/api/v1/auth/sync-user', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'X-Tenant-Id': slug,
        }
      });

      if (response.ok) {
        // Already authenticated, redirect to dashboard
        setMessage('Already logged in! Redirecting...');
        setTimeout(() => {
          router.push(`/t/${slug}/dashboard`);
        }, 1000);
        return;
      }
    } catch (error) {
      // Not authenticated, show login options
    }

    setMessage('');
  };

  const handleLogin = () => {
    const clientId = `${slug}-app`;
    const redirectUri = `${window.location.origin}/api/auth/callback`;
    
    const loginUrl = keycloakClient.getLoginUrl({
      clientId,
      redirectUri,
      state: slug
    });
    
    console.log('🔐 Login redirect:', {
      clientId,
      redirectUri,
      state: slug
    });
    
    window.location.href = loginUrl;
  };

  if (message) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl">{message}</p>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center p-24">
        <div className="z-10 max-w-2xl w-full">
          <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded mb-6">
            <h2 className="text-xl font-bold mb-2">Authentication Error</h2>
            <p className="mb-4">{error}</p>
            <button
              onClick={handleLogin}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
            >
              Try Again
            </button>
          </div>
          
          <Link
            href="/"
            className="text-blue-500 hover:underline"
          >
            ← Back to Home
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 max-w-5xl w-full items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-8 text-center">Login to {slug}</h1>

        <div className="space-y-4 max-w-md mx-auto">
          <button
            onClick={handleLogin}
            className="block w-full text-center group rounded-lg border border-gray-300 bg-gray-50 px-5 py-6 transition-colors hover:border-blue-500 hover:bg-blue-50"
          >
            <h2 className="text-2xl font-semibold">
              Login with Email
              <span className="inline-block transition-transform group-hover:translate-x-1 ml-2">
                →
              </span>
            </h2>
            <p className="text-sm text-gray-600 mt-2">
              Sign in or create an account
            </p>
          </button>

          <Link
            href="/"
            className="block w-full text-center text-blue-500 hover:underline pt-4"
          >
            ← Back to all tenants
          </Link>
        </div>
      </div>
    </main>
  );
}
