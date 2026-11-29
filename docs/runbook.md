# ShopSphere operator runbook

## Local startup
- `docker compose up --build`
- Browse `http://localhost:8080`
- Check `http://localhost:8080/api/health`
- `docker compose logs -f api`

## Kubernetes deployment
1. Create namespace: `kubectl apply -f k8s/namespace.yaml`
2. Create a database Secret out-of-band; do not commit it:
   `kubectl create secret generic shopsphere-db -n shopsphere --from-literal=database-url='postgres://USER:PASSWORD@HOST:5432/DB'`
3. Apply ConfigMap and workloads after replacing image references:
   `kubectl apply -f k8s/configmap.yaml -f k8s/api.yaml -f k8s/web.yaml`
4. Install/configure an Ingress controller before applying `k8s/ingress.yaml`.
5. Check: `kubectl get pods,svc,ingress -n shopsphere`

## Rollback
`kubectl rollout undo deployment/shopsphere-api -n shopsphere`
`kubectl rollout undo deployment/shopsphere-web -n shopsphere`

## Troubleshooting
- Pod startup: `kubectl describe pod POD -n shopsphere`
- Logs: `kubectl logs deploy/shopsphere-api -n shopsphere`
- Service endpoints: `kubectl get endpoints -n shopsphere`
- Jenkins agent: verify Docker socket permissions, kubectl context and credential scope.
