import axios from 'axios';
import Cookies from 'js-cookie';

// Configuration
const KEYCLOAK_URL = 'http://localhost:8080/auth';
const REALM = 'saas';
const REDIRECT_URI = 'http://localhost:3000/callback';

// Get from URL - this changes per tenant
function getClientId() {
  const tenant = window.location.pathname.split('/')[2]; // Extract from /t/{tenant}
  return `${tenant}-app`;
}

// Get authorization code from URL
function getAuthorizationCode() {
  const params = new URLSearchParams(window.location.search);
  return params.get('code');
}

// Exchange code for JWT token
export async function exchangeCodeForToken(code: string) {
  try {
    const response = await axios.post(
      `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/token`,
      new URLSearchParams({
        grant_type: 'authorization_code',
        client_id: getClientId(),
        code: code,
        redirect_uri: REDIRECT_URI
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    // Store tokens in secure cookies
    Cookies.set('access_token', response.data.access_token, {
      httpOnly: false, // Can be false for frontend, but httpOnly is more secure
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: response.data.expires_in
    });

    Cookies.set('refresh_token', response.data.refresh_token, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'Lax',
      maxAge: 604800 // 7 days
    });

    return response.data.access_token;
  } catch (error) {
    console.error('Token exchange failed:', error);
    throw error;
  }
}

// Decode JWT to get user info (without verification - frontend only)
export function decodeToken(token: string) {
  try {
    const payload = token.split('.')[1];
    const decoded = JSON.parse(atob(payload));
    return decoded;
  } catch (error) {
    console.error('Token decode failed:', error);
    return null;
  }
}

// Get stored token
export function getAccessToken() {
  return Cookies.get('access_token');
}

// Logout
export function logout() {
  Cookies.remove('access_token');
  Cookies.remove('refresh_token');
  window.location.href = `${KEYCLOAK_URL}/realms/${REALM}/protocol/openid-connect/logout?redirect_uri=${encodeURIComponent(window.location.origin)}`;
}
