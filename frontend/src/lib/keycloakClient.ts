const KEYCLOAK_URL = process.env.NEXT_PUBLIC_KEYCLOAK_URL || 'http://localhost:8080/auth';
const REALM = process.env.NEXT_PUBLIC_REALM || 'saas';
const FRONTEND_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000';

interface KeycloakConfig {
  clientId: string;
  redirectUri: string;
  state?: string;
}

export class KeycloakClient {
  private realm: string;
  private baseUrl: string;

  constructor() {
    this.realm = REALM;
    this.baseUrl = KEYCLOAK_URL;
  }

  /**
   * Generate Keycloak login URL
   * @param config - clientId, redirectUri, and optional state
   */
  getLoginUrl(config: KeycloakConfig): string {
    const params = new URLSearchParams({
      client_id: config.clientId,
      redirect_uri: config.redirectUri,
      response_type: 'code',
      scope: 'openid profile email',
    });

    // Add state if provided (tenant slug for multi-tenancy)
    if (config.state) {
      params.append('state', config.state);
    }

    return `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/auth?${params}`;
  }

  /**
   * Generate Keycloak logout URL
   * @param config - post_logout_redirect_uri
   */
  getLogoutUrl(redirectUri: string): string {
    const params = new URLSearchParams({
      post_logout_redirect_uri: redirectUri,
    });

    return `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/logout?${params}`;
  }

  /**
   * Exchange authorization code for tokens (done on backend)
   * This is just for reference - actual exchange happens in /api/auth/callback
   */
  getTokenUrl(): string {
    return `${this.baseUrl}/realms/${this.realm}/protocol/openid-connect/token`;
  }
}

export const keycloakClient = new KeycloakClient();
