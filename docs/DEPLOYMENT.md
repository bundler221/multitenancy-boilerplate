# Deployment Guide

## Prerequisites

- Kubernetes cluster (v1.24+)
- kubectl configured
- Helm 3+
- Domain with DNS access
- SSL certificates

## 1. Deploy PostgreSQL

```bash
helm repo add bitnami https://charts.bitnami.com/bitnami
helm install postgres bitnami/postgresql \
  --set auth.database=appdb \
  --set auth.username=app \
  --set auth.password=CHANGE_ME
```

## 2. Deploy Keycloak

```bash
helm repo add codecentric https://codecentric.github.io/helm-charts
helm install keycloak codecentric/keycloak \
  --set postgresql.enabled=true \
  --set keycloak.username=admin \
  --set keycloak.password=CHANGE_ME
```

## 3. Configure Ingress

Create ingress for subdomains:

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: tenant-ingress
spec:
  rules:
  - host: "*.example.com"
    http:
      paths:
      - path: /
        pathType: Prefix
        backend:
          service:
            name: frontend
            port:
              number: 3000
```

## 4. Deploy Backend

```bash
cd backend
docker build -t your-registry/saas-backend:latest .
docker push your-registry/saas-backend:latest

kubectl apply -f k8s/backend-deployment.yaml
```

## 5. Deploy Frontend

```bash
cd frontend
docker build -t your-registry/saas-frontend:latest .
docker push your-registry/saas-frontend:latest

kubectl apply -f k8s/frontend-deployment.yaml
```

## 6. Run Migrations

```bash
kubectl exec -it backend-pod -- npm run prisma:migrate
kubectl exec -it backend-pod -- npm run prisma:seed
```

## Environment Variables

Set these secrets in Kubernetes:

```bash
kubectl create secret generic app-secrets \
  --from-literal=DATABASE_URL=postgresql://... \
  --from-literal=KEYCLOAK_URL=https://auth.example.com
```

## Monitoring

- Prometheus: Scrape /metrics endpoint
- Grafana: Import dashboard from docs/grafana-dashboard.json
- Logs: Use Fluent Bit to ship to centralized logging

## Security Checklist

- [ ] SSL/TLS certificates configured
- [ ] Secrets stored in vault (not ConfigMaps)
- [ ] Network policies applied
- [ ] Rate limiting configured
- [ ] CORS properly restricted
- [ ] Database backups scheduled
- [ ] Token rotation enabled
