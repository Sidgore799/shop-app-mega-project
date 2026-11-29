# Terraform AWS lab

This folder is an intentionally small starting point. Build and validate networking first, then add EKS/RDS in a later phase. EKS and NAT Gateway are chargeable resources.

Commands:
```bash
terraform init
terraform fmt -check
terraform validate
terraform plan
```

Never commit state files or credentials. Use remote state with encryption, locking and restricted access before team use.
