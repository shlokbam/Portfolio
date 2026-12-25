![DevOps Terraform & Ansible Lab Hero](devops-lab-hero)

# Why I Built This Lab

I was tired of clicking around the AWS Management Console every time I wanted to test something. Clicking through screens to create an EC2 instance, attaching security groups, downloading SSH keys, and typing `apt-get install` commands manually felt slow and error-prone. If anything went wrong or if I wanted to recreate the setup, I had to do it all over again from scratch.

I wanted to learn how real DevOps engineers write code to spin up cloud infrastructure automatically and configure servers cleanly. 

So I spent a week building out a hands-on repository: **`Devops-Terraform-Ansible-Lab`**. I practiced **Terraform** for provisioning cloud resources, **Ansible** for server configuration, **AWS S3 & DynamoDB** for remote state locking, and **HashiCorp Vault** for managing secrets.

Here is the breakdown of what I practiced each day and how everything fits together.

---

## My 7-Day Learning Progression

```text
  Day 1 & 2            Day 3                Day 4                Day 5                Day 6 & 7
┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐    ┌───────────────────┐
│ Basic EC2    │ ──►│ Reusable     │ ──►│ S3 Remote    │ ──►│ Custom VPC   │ ──►│ Workspaces, Vault │
│ Provisioning │    │ Modules      │    │ State Lock   │    │ & Flask App  │    │ & Ansible Docker  │
└──────────────┘    └──────────────┘    └──────────────┘    └──────────────┘    └───────────────────┘
```

### Day 1 & 2 — Basic EC2 Provisioning with Terraform
I started with the basics: writing simple `.tf` files to launch an AWS EC2 instance. I learned how Terraform uses the `terraform.tfstate` file to keep track of what resources it created in AWS. 

Running `terraform plan` to preview changes before running `terraform apply` quickly became second nature — it's like a git diff for your cloud resources.

### Day 3 — Making Reusable Modules
Writing raw EC2 declarations in a single file gets messy quickly. On Day 3, I refactored my code into a reusable module (`modules/ec2_instance`). This let me pass parameters like instance type, key name, and security group IDs into a clean template instead of copy-pasting resource blocks.

### Day 4 — Remote State with AWS S3 & DynamoDB State Locking
Storing `terraform.tfstate` on a local laptop is dangerous. If the file gets deleted or if two people try to apply changes at the same time, the state gets corrupted.

I set up an **AWS S3 bucket** to store the state remotely and a **DynamoDB table** for state locking. Before Terraform runs any command, it checks DynamoDB to lock the state, pulls the latest state from S3, applies changes, and unlocks it.

```hcl
# Remote State Configuration (day_4)
terraform {
  backend "s3" {
    bucket         = "my-devops-lab-state-bucket"
    key            = "devops-lab/terraform.tfstate"
    region         = "us-east-1"
    dynamodb_table = "terraform-state-locks"
    encrypt        = true
  }
}
```

### Day 5 — Custom VPC Networking & Automated Flask Deployment
Instead of using AWS's default network, I built a custom **VPC (Virtual Private Cloud)** from scratch:
- Public Subnets & Internet Gateway (IGW) for internet access.
- Custom Route Tables & Security Groups (opening port 22 for SSH, 80 for HTTP, 5000 for Flask).
- Automated Flask App deployment: Using SSH provisioners to automatically pull code and start a Flask web app as soon as the EC2 instance boots up.

### Day 6 — Workspaces for Dev, Staging, and Production
I practiced using `terraform workspace` (`dev`, `stage`, `prod`). Workspaces let you use the exact same Terraform codebase to spin up different environments with different instance sizes (e.g. `t2.micro` for Dev vs `t3.medium` for Prod) without duplicating files.

### Day 7 — Dynamic Secrets with HashiCorp Vault & Ansible Automation
Hardcoding database passwords or API keys in configuration files is a huge security risk. On Day 7, I integrated **HashiCorp Vault AppRole** authentication to fetch dynamic secrets at runtime.

For server configuration, I wrote **Ansible Playbooks** to:
- Upgrade core system packages (`openssh`, `openssl`).
- Install Docker and Docker Compose conditionally.
- Use error handling (`ignore_errors: yes`) and handlers to restart services only when configuration templates change.

---

## Key Lessons & Gotchas

1. **SSH Timing Race Condition**: When Terraform finishes launching an EC2 instance, AWS marks it as "running", but the OS is still booting up. Trying to run Ansible immediately fails with "Connection Refused". Adding a connection retry loop fixed this.
2. **State Files Contain Secrets**: Even if you don't commit secrets to GitHub, Terraform state files can store plaintext values. Keeping state in an encrypted S3 bucket with restricted IAM permissions is mandatory.
3. **Idempotency Matters**: Ansible playbooks should be written so that running them once or ten times produces the exact same server setup without breaking anything.

---

## Summary

Building this lab helped me move from theoretical knowledge to real hands-on confidence with DevOps tools. You can find all the code, playbooks, and step-by-step setup guides in my GitHub repository: [`shlokbam/Devops-Terraform-Ansible-Lab`](https://github.com/shlokbam/Devops-Terraform-Ansible-Lab).
