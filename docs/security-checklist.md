# Security and production-readiness checklist

- [ ] Replace all demo credentials; use Secrets Manager/Parameter Store.
- [ ] Configure HTTPS, DNS, WAF/rate limiting and restrictive CORS.
- [ ] Implement real authentication, authorization and password hashing before adding user accounts.
- [ ] Add CSRF protection where cookie-based sessions are used.
- [ ] Add request validation, rate limiting and audit logging.
- [ ] Use managed PostgreSQL with backups, encryption and private network access.
- [ ] Use non-root containers, pinned base images and image provenance.
- [ ] Configure SonarQube quality gate and Trivy HIGH/CRITICAL policy.
- [ ] Scan IaC and Kubernetes manifests; add policy-as-code.
- [ ] Use least-privilege IAM, IRSA and short-lived deployment credentials.
- [ ] Restrict admin tools to VPN/bastion/private network.
- [ ] Enable Kubernetes network policies, Pod Security Standards and resource quotas.
- [ ] Configure logs, metrics, alerts, backups and disaster recovery.
- [ ] Set AWS Budgets and delete unused lab resources.
