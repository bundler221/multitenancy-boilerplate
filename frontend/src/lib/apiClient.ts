const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    const response = await fetch(url, {
      ...options,
      headers,
      credentials: 'include', // ← IMPORTANT: Always send cookies
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error: ${response.status} - ${errorText}`);
    }

    return response.json();
  }

  // Public endpoint - no auth needed
  async getAllTenants() {
    return this.request('/tenants');
  }

  // Public endpoint - no auth needed
  async getTenant(slug: string) {
    return this.request(`/tenants/${slug}`);
  }

  // Authenticated endpoint - needs X-Tenant-Id header and cookies
  async getProjects(tenantSlug: string) {
    return this.request('/projects', {
      method: 'GET',
      headers: {
        'X-Tenant-Id': tenantSlug,
      }
    });
  }

  // Authenticated endpoint
  async createProject(tenantSlug: string, data: any) {
    return this.request('/projects', {
      method: 'POST',
      headers: {
        'X-Tenant-Id': tenantSlug,
      },
      body: JSON.stringify(data)
    });
  }

  // Authenticated endpoint - syncs current user
  async syncUser(tenantSlug: string) {
    return this.request('/auth/sync-user', {
      method: 'POST',
      headers: {
        'X-Tenant-Id': tenantSlug,
      }
    });
  }

  // Public endpoint - register new tenant
  async registerTenant(data: any) {
    return this.request('/tenants/register', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
}

export const apiClient = new ApiClient(API_URL);
