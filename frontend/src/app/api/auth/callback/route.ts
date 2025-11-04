import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const code = searchParams.get('code');
  const state = searchParams.get('state');

  console.log('🔐 Callback received:', { code: code?.substring(0, 20) + '...', state });

  if (!code || !state) {
    console.error('❌ Missing code or state');
    return NextResponse.redirect(
      new URL(`/t/${state || 'unknown'}?error=missing_params`, request.url)
    );
  }

  try {
    const tokenUrl = `http://localhost:8080/auth/realms/saas/protocol/openid-connect/token`;
    const redirectUri = `${process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'}/api/auth/callback`;
    
    console.log('📝 Token Exchange Details:');
    console.log('  - Keycloak URL:', tokenUrl);
    console.log('  - Redirect URI:', redirectUri);
    console.log('  - Client ID:', `${state}-app`);
    console.log('  - Code:', code.substring(0, 20) + '...');

    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: `${state}-app`,
      code,
      redirect_uri: redirectUri
    });

    console.log('📤 Sending request to Keycloak...');

    const tokenResponse = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString()
    });

    console.log('📥 Keycloak response status:', tokenResponse.status);

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      console.error('❌ Keycloak error response:', errorText);
      
      // Try to parse as JSON for better error message
      try {
        const errorJson = JSON.parse(errorText);
        console.error('   Error details:', errorJson);
      } catch (e) {
        // Not JSON, just log as text
      }
      
      throw new Error(`Token exchange failed (${tokenResponse.status}): ${errorText}`);
    }

    const tokens = await tokenResponse.json();
    console.log('✅ Got tokens:', { 
      access_token: tokens.access_token?.substring(0, 20) + '...',
      expires_in: tokens.expires_in 
    });

    const response = NextResponse.redirect(
      new URL(`/t/${state}/dashboard`, request.url)
    );

    response.cookies.set('access_token', tokens.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: tokens.expires_in
    });

    response.cookies.set('refresh_token', tokens.refresh_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 604800
    });

    // Then in callback route, log what we're sending:
console.log('📤 Token exchange redirect_uri:', redirectUri);

    console.log('✅ Cookies set, redirecting to dashboard');
    return response;
  } catch (error: any) {
    console.error('❌ Callback error:', error.message);
    console.error('   Stack:', error.stack);
    
    return NextResponse.redirect(
      new URL(`/t/${state}?error=auth_failed&details=${encodeURIComponent(error.message)}`, request.url)
    );
  }
}
