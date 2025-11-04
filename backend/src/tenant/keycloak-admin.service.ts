import { Injectable } from '@nestjs/common';
import { AppConfigService } from '../config/config.service';

@Injectable()
export class KeycloakAdminService {
  private adminToken: string = '';  // ← Changed from string | null
  private tokenExpiry: number = 0;

  constructor(private config: AppConfigService) {}

  private async getAdminToken(): Promise<string> {
    // Check if we have a valid cached token
    if (this.adminToken && Date.now() < this.tokenExpiry) {
      return this.adminToken;
    }

    // Get new admin token
    const response = await fetch(
      `${this.config.keycloakUrl}/realms/master/protocol/openid-connect/token`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'password',
          client_id: 'admin-cli',
          username: process.env.KEYCLOAK_ADMIN_USER || 'admin',
          password: process.env.KEYCLOAK_ADMIN_PASSWORD || 'admin'
        })
      }
    );

    if (!response.ok) {
      throw new Error('Failed to get Keycloak admin token');
    }

    const data = await response.json();
    this.adminToken = data.access_token;
    this.tokenExpiry = Date.now() + (data.expires_in - 60) * 1000;

    return this.adminToken;
  }

  async createClient(clientId: string, redirectUris: string[]): Promise<void> {
  const token = await this.getAdminToken();
  const realm = this.config.keycloakRealm;

  const clientConfig = {
    clientId,
    enabled: true,
    publicClient: true,  // ← CHANGE TO TRUE for frontend SPA
    standardFlowEnabled: true,
    directAccessGrantsEnabled: true,
    redirectUris,
    webOrigins: ['+'],
    protocol: 'openid-connect'
  };

  const response = await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/clients`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(clientConfig)
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Failed to create Keycloak client: ${error}`);
  }
}


  async createUser(userData: {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  clientId: string;
}): Promise<void> {
  const token = await this.getAdminToken();
  const realm = this.config.keycloakRealm;

  // 1. Create user
  const userConfig = {
    username: userData.email,
    email: userData.email,
    firstName: userData.firstName,
    lastName: userData.lastName,
    enabled: true,
    emailVerified: true,
    credentials: [{
      type: 'password',
      value: userData.password,
      temporary: false
    }]
  };

  const createUserResponse = await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/users`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(userConfig)
    }
  );

  if (!createUserResponse.ok) {
    const error = await createUserResponse.text();
    throw new Error(`Failed to create user: ${error}`);
  }

  // Get user ID from Location header
  const location = createUserResponse.headers.get('location');
  if (!location) {
    throw new Error('Failed to get user ID');
  }
  const userId = location.split('/').pop();

  // 2. Assign client roles to user
  // First, get the client UUID
  const clientsResponse = await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/clients?clientId=${userData.clientId}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!clientsResponse.ok) {
    throw new Error('Failed to find client');
  }

  const clients = await clientsResponse.json();
  if (clients.length === 0) {
    throw new Error('Client not found');
  }

  const clientUuid = clients[0].id;

  // Get available roles for the client
  const rolesResponse = await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/clients/${clientUuid}/roles`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!rolesResponse.ok) {
    console.warn('Failed to get client roles, skipping role assignment');
    return;
  }

  const roles = await rolesResponse.json();
  const adminRole = roles.find((r: any) => r.name === 'admin');

  if (adminRole) {
    // Assign admin role to user
    await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/users/${userId}/role-mappings/clients/${clientUuid}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify([adminRole])
      }
    );
  }

  console.log(`✅ User created: ${userData.email} with admin role`);
}

async deleteClient(clientId: string): Promise<void> {
  const token = await this.getAdminToken();
  const realm = this.config.keycloakRealm;

  // Get client UUID
  const response = await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/clients?clientId=${clientId}`,
    {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );

  if (!response.ok) return;

  const clients = await response.json();
  if (clients.length === 0) return;

  const clientUuid = clients[0].id;

  // Delete client
  await fetch(
    `${this.config.keycloakUrl}/admin/realms/${realm}/clients/${clientUuid}`,
    {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`
      }
    }
  );
}

  async assignClientRole(
    userId: string,
    clientId: string,
    roleName: string
  ): Promise<void> {
    const token = await this.getAdminToken();
    const realm = this.config.keycloakRealm;

    // First, get the internal client UUID
    const clientsResponse = await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/clients?clientId=${clientId}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );

    const clients = await clientsResponse.json();
    const client = clients[0];

    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }

    // Get client roles
    const rolesResponse = await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/clients/${client.id}/roles/${roleName}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );

    const role = await rolesResponse.json();

    // Assign role to user
    await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/users/${userId}/role-mappings/clients/${client.id}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify([role])
      }
    );
  }

  async createClientRole(clientId: string, roleName: string): Promise<void> {
    const token = await this.getAdminToken();
    const realm = this.config.keycloakRealm;

    // Get client UUID
    const clientsResponse = await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/clients?clientId=${clientId}`,
      {
        headers: { 'Authorization': `Bearer ${token}` }
      }
    );

    const clients = await clientsResponse.json();
    const client = clients[0];

    if (!client) {
      throw new Error(`Client ${clientId} not found`);
    }

    // Create role
    const response = await fetch(
      `${this.config.keycloakUrl}/admin/realms/${realm}/clients/${client.id}/roles`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name: roleName })
      }
    );

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to create client role: ${error}`);
    }
  }
}
