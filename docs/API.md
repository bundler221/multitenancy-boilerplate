# API Documentation

Base URL: `http://localhost:4000/api/v1`

## Authentication

All protected endpoints require Bearer token:

```
Authorization: Bearer <access_token>
```

## Tenant Resolution

Tenant context determined by:
1. Subdomain (preferred): `tenantA.example.com`
2. Path prefix: `/t/tenantA/...`
3. Header: `X-Tenant-Id: tenantA`

## Endpoints

### Tenants

#### List Tenants
```
GET /tenants
Role: admin
```

Response:
```json
[
  {
    "id": "uuid",
    "slug": "tenantA",
    "name": "Tenant A Corp",
    "clientId": "tenantA-app",
    "isActive": true
  }
]
```

#### Get Tenant
```
GET /tenants/:slug
Role: public
```

### Projects

#### List Projects
```
GET /projects
Role: authenticated
Tenant: required
```

Response:
```json
[
  {
    "id": "uuid",
    "name": "Project Alpha",
    "description": "Description",
    "metadata": {},
    "createdAt": "2024-01-01T00:00:00Z"
  }
]
```

#### Create Project
```
POST /projects
Role: editor, admin
Tenant: required
```

Body:
```json
{
  "name": "New Project",
  "description": "Optional",
  "metadata": {}
}
```

#### Update Project
```
PUT /projects/:id
Role: editor, admin
Tenant: required
```

#### Delete Project
```
DELETE /projects/:id
Role: admin
Tenant: required
```

## Error Responses

```json
{
  "statusCode": 400,
  "message": "Error description",
  "error": "Bad Request"
}
```

Status Codes:
- 400: Bad Request
- 401: Unauthorized
- 403: Forbidden
- 404: Not Found
- 500: Internal Server Error
