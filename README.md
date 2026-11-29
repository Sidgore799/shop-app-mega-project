# ShopSphere — End-to-End DevOps Portfolio Project

A learning-focused e-commerce application and DevOps delivery platform. The repository includes a React frontend, Node.js/Express API, PostgreSQL schema, Docker Compose, Jenkins pipeline starter, security-scan configuration, Kubernetes manifests, Terraform and Ansible examples.

> This is a lab/portfolio starter, not a production-ready commerce system. It deliberately uses a demo checkout and does not process real payments. Review and harden all infrastructure before exposing it to the internet.

## Architecture

```mermaid
flowchart LR
  Dev[Developer] --> Git[Git + GitHub]
  Git --> Hook[GitHub Webhook]
  Hook --> J[Jenkins Pipeline]
  J --> Test[Tests + SonarQube]
  Test --> Sec[Trivy Scans]
  Sec --> Build[Build Docker Images]
  Build --> Art[JFrog Artifactory]
  Build --> Hub[Docker Hub]
  Hub --> K8s[Kubernetes / EKS]
  TF[Terraform] --> AWS[AWS VPC + EKS]
  An[Ansible] --> EC2[Utility / Jenkins EC2]
  K8s --> Mon[Prometheus + Grafana]
```

## Repository layout

- `frontend/` React + Vite shopping UI
- `backend/` Express API and PostgreSQL integration
- `database/` SQL schema
- `docker/` Nginx reverse proxy
- `k8s/` Kubernetes deployment/service/config examples
- `jenkins/Jenkinsfile` CI/CD pipeline template
- `terraform/` AWS infrastructure learning starter
- `ansible/` EC2 configuration playbook
- `docs/` runbook and security checklist

## Run locally

Requirements: Docker Engine and Docker Compose plugin.

```bash
docker compose up --build
```

Open http://localhost:8080. API health: http://localhost:8080/api/health

Stop:

```bash
docker compose down
```

Remove local database data (destructive):

```bash
docker compose down -v
```

## Local development without Docker

Backend:
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

For local development, set `DATABASE_URL` in `backend/.env` to a reachable PostgreSQL database. Vite proxies `/api` to `http://localhost:3000`.

## Delivery pipeline (target state)

1. Developer creates a feature branch and opens a pull request.
2. GitHub webhook triggers Jenkins after merge to `main`.
3. Jenkins checks out the exact commit and installs dependencies.
4. Unit tests and SonarQube analysis run; quality gate must pass.
5. Trivy scans source/dependencies and built images; define severity thresholds.
6. Docker builds immutable images tagged with the Git commit SHA.
7. Push images to Docker Hub and/or JFrog Artifactory.
8. Terraform provisions/updates AWS infrastructure in a separate controlled job.
9. Ansible configures supporting EC2 hosts where required.
10. Jenkins updates Kubernetes manifests/Helm values and deploys to EKS.
11. Kubernetes rollout is verified; failed rollout triggers rollback.
12. Prometheus/Grafana monitor application and cluster health.

## Required Jenkins credentials (create in Jenkins Credentials; never commit secrets)

- `dockerhub-creds`: Docker Hub username/password or access token
- `sonar-token`: SonarQube token
- `jfrog-creds`: JFrog access token/user credentials
- `kubeconfig-eks`: deployment identity/configuration, preferably short-lived IAM-based auth
- AWS access: prefer an EC2 instance profile or OIDC role rather than static keys

Set Jenkins job parameters/environment variables as documented in `jenkins/Jenkinsfile`.

## Important security rules

- Never commit `.env`, passwords, private keys, kubeconfig files, cloud credentials or tokens.
- Use IAM least privilege and private subnets for worker nodes and databases.
- Use Kubernetes Secrets backed by a proper secret manager in a real environment.
- Pin dependency and base-image versions; scan and patch regularly.
- Do not deploy if the quality gate or vulnerability policy fails.
- Restrict Jenkins, SonarQube and JFrog administrative interfaces to trusted networks.
- Configure billing alerts and destroy lab infrastructure when not in use.

## Suggested resume wording (only after you complete and can explain it)

**ShopSphere — End-to-End DevSecOps Implementation**
- Developed and containerized a React and Node.js e-commerce application backed by PostgreSQL.
- Implemented Jenkins CI/CD with GitHub webhook integration, automated testing, SonarQube quality gates and Trivy vulnerability scanning.
- Published versioned Docker images to Docker Hub/JFrog and deployed workloads to Kubernetes.
- Provisioned AWS networking and Kubernetes infrastructure using Terraform; automated EC2 configuration using Ansible.
- Implemented application and cluster observability using Prometheus and Grafana.

Do not claim tools or stages as hands-on experience until you have implemented and tested them yourself.
