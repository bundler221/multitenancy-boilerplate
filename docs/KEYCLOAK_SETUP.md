# Keycloak Setup Guide

## 1. Access Keycloak Admin Console

Navigate to: http://localhost:8080/auth
Login: admin / admin

## 2. Create Realm

1. Click "Add Realm"
2. Name: `saas`
3. Save

## 3. Create Clients

### Tenant A Client

1. Clients → Create
2. Client ID: `tenantA-app`
3. Client Protocol: `openid-connect`
4. Access Type: `confidential` (for backend) or `public` (for frontend)
5. Valid Redirect URIs:
   - `http://localhost:3000/*`
   - `https://tenantA.example.com/*`
6. Web Origins: `+`
7. Save

### Tenant B Client

Repeat above with:
- Client ID: `tenantB-app`
- Valid Redirect URIs for tenantB domain

## 4. Configure Client Roles

For each client:

1. Select client → Roles tab
2. Add roles:
   - `admin`
   - `editor`
   - `viewer`

## 5. Create Users

1. Users → Add User
2. Username: `testuser@tenantA.com`
3. Email: `testuser@tenantA.com`
4. Save
5. Credentials tab → Set password
6. Role Mappings tab → Assign client roles

## 6. Client Scopes (Optional)

Create custom scope for tenant metadata:

1. Client Scopes → Create
2. Name: `tenant_metadata`
3. Add mapper:
   - Type: User Attribute
   - Name: `tenant_id`
   - User Attribute: `tenant_id`
   - Token Claim Name: `tenant_id`
   - Claim JSON Type: String

## 7. Configure Token Lifespan

Realm Settings → Tokens:
- Access Token Lifespan: 15 minutes
- Refresh Token Max: 30 days

## 8. Export Realm (Backup)

```bash
kubectl exec -it keycloak-pod -- \
  /opt/keycloak/bin/kc.sh export \
  --file /tmp/saas-realm-export.json \
  --realm saas
```

## Testing

Get token:

```bash
curl -X POST "http://localhost:8080/auth/realms/saas/protocol/openid-connect/token" \
  -d "client_id=tenantA-app" \
  -d "client_secret=YOUR_SECRET" \
  -d "grant_type=password" \
  -d "username=testuser@tenantA.com" \
  -d "password=password"
```
