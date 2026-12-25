import type { DayCurriculum } from '../../../../shared/types.js';

export const day15: DayCurriculum = {
  dayNumber: 15,
  slug: 'complete-real-world-devops-project',
  title: 'Complete Real-World DevOps Capstone Project',
  subtitle: 'End-to-end production-style CloudPulse platform integrating GitHub, Linux, AWS, Azure, Terraform, Docker, ECR/ACR, Kubernetes, Jenkins, Azure Pipelines, GitHub Actions, Ansible, Trivy, SonarQube, Prometheus & Grafana',
  phase: 'Phase 5 · Production Capstone & Interview Readiness',
  estimatedHours: 8,
  difficulty: 'Advanced (Capstone)',
  skills: [
    'Linux',
    'Git',
    'Networking',
    'Azure',
    'AWS',
    'Docker',
    'Kubernetes',
    'Jenkins',
    'Terraform',
    'Ansible',
    'CI/CD',
    'DevSecOps',
    'Monitoring',
  ],
  overview:
    'Day 15 brings every single skill from Days 1–14 together into one cohesive, interview-ready production DevOps project: **CloudPulse**. You will simulate the complete software delivery lifecycle 100% locally on WSL2 (`kind` Kubernetes + Docker Compose + Trivy + Prometheus + Grafana + Terraform validate + Ansible syntax/local run) AND receive exact, production-grade cloud blueprints for both **AWS (VPC + ECR + EKS + OIDC)** and **Azure (VNet + ACR + AKS + Workload Identity)**, three interchangeable CI/CD pipelines (GitHub Actions, Jenkins, Azure Pipelines), a production troubleshooting runbook, a strict cost & teardown checklist, and a STAR-method interview presentation script.',
  objectives: [
    'Architect and explain an end-to-end multi-cloud DevOps platform connecting GitHub, CI/CD, IaC, configuration management, registries, Kubernetes, security gates, and observability.',
    'Containerize a production-style observability-ready Node.js service with multi-stage non-root Alpine Docker builds, health probes, and graceful shutdown.',
    'Provision AWS/Azure cloud infrastructure with Terraform (`main.tf`, `variables.tf`) and harden Linux host baselines with Ansible.',
    'Implement equivalent DevSecOps CI/CD pipelines in GitHub Actions (OIDC), Jenkins (`Jenkinsfile`), and Azure Pipelines (`azure-pipelines.yml`) with Trivy and SonarQube gates.',
    'Deploy hardened Kubernetes manifests (Deployment, probes, resource limits, securityContext, Service, HPA) locally on `kind` and optionally on EKS/AKS with Prometheus & Grafana.',
    'Execute production troubleshooting runbooks, cost-governed cloud teardown checklists, and deliver a confident 5-minute STAR-method architecture walkthrough in DevOps interviews.',
  ],
  costWarning: {
    level: 'FREE_TIER',
    summary: 'Full capstone simulation runs 100% FREE locally on WSL2 (`kind` + Docker Compose + Trivy + Prometheus + Grafana). Optional AWS EKS / Azure AKS deployment incurs hourly cloud charges unless torn down immediately.',
    estimatedCost: '$0.00 local simulation · Optional AWS EKS (~$0.10/hr control plane + EC2) or Azure AKS (~$0 control plane free tier + VM nodes)',
    cleanupReminder: 'ALWAYS run `terraform destroy -auto-approve`, delete LoadBalancers/PVCs first, verify zero running NAT Gateways/EIPs/EC2/AKS nodes in both AWS and Azure billing dashboards, and delete your local `kind` cluster (`kind delete cluster --name cloudpulse`) after completion.',
    tips: [
      'Complete and record screenshots of the entire local `kind` + Docker Compose capstone first at $0.00.',
      'If testing live AWS/Azure deployment, set a $5 billing budget alert BEFORE running `terraform apply`, and tear down within 2 hours.',
      'On 16 GB RAM Windows/WSL2 laptops, run either `kind` OR the heavy Compose monitoring stack—or keep replica counts at 1–2 with tight memory limits.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1', duration: '60 min', focus: 'Capstone architecture diagram, repository layout & multi-cloud strategy' },
    { block: 'Block 2', duration: '75 min', focus: 'App containerization, Terraform IaC (AWS/Azure) & Ansible host baseline' },
    { block: 'Block 3', duration: '75 min', focus: 'CI/CD pipelines (GitHub Actions, Jenkins, Azure Pipelines) + Trivy/SonarQube' },
    { block: 'Block 4', duration: '90 min', focus: 'Local `kind` Kubernetes deployment + Prometheus/Grafana observability stack' },
    { block: 'Block 5', duration: '60 min', focus: 'Production troubleshooting runbook, cost & teardown verification' },
    { block: 'Block 6', duration: '60 min', focus: 'STAR interview presentation rehearsal, 20-MCQ assessment & final QA' },
  ],
  architectureDiagram: `┌────────────────────────────────────────────────────────────────────────────────┐
│              CLOUDPULSE — COMPLETE END-TO-END DEVOPS ARCHITECTURE              │
│                                                                                │
│  [DEV / GIT] ──▶ GitHub Repo (PR checks, branch protection, secret scanning)   │
│                        │                                                       │
│        ┌───────────────┼───────────────────┐                                   │
│        ▼               ▼                   ▼                                   │
│  GitHub Actions     Jenkins          Azure Pipelines                           │
│  (OIDC keyless)   (Jenkinsfile)   (Workload Identity)                          │
│        └───────────────┬───────────────────┘                                   │
│                        ▼                                                       │
│  [SECURITY & BUILD PIPELINE]                                                   │
│   1. Unit Tests + Coverage  ──▶  2. SonarQube SAST (Quality Gate)              │
│   3. Trivy FS / IaC / Secret ──▶ 4. Multi-Stage Docker Build (non-root Alpine) │
│   5. Trivy Image Gate + SBOM ──▶ 6. Push Digest to Registry (ECR / ACR)        │
│                        │                                                       │
│        ┌───────────────┴────────────────────────────────────┐                  │
│        ▼                                                    ▼                  │
│  [INFRASTRUCTURE & CONFIG]                       [CONTAINER RUNTIME]           │
│   • Terraform (main.tf / variables.tf)            • Local: kind (K8s) / Compose│
│     - AWS: VPC, ECR, EKS, IAM OIDC, Logs          • AWS: EKS + ALB Ingress     │
│     - Azure: VNet, ACR, AKS, Key Vault            • Azure: AKS + App Gateway   │
│   • Ansible (site.yml)                            • Hardened Pods: non-root,   │
│     - Linux OS baseline, SSH hardening,             probes, limits, HPA        │
│       sysctl, containerd, firewall                                             │
│                        │                                                       │
│                        ▼                                                       │
│  [OBSERVABILITY & SRE LOOP]                                                    │
│   • /metrics ──▶ Prometheus (scrape + alert rules) ──▶ Alertmanager ──▶ Slack  │
│   • PromQL / Dashboards ──▶ Grafana (RED Golden Signals)                       │
│   • JSON stdout Logs ──▶ Fluent Bit ──▶ Loki / CloudWatch / Azure Monitor      │
│   • Runbooks + Blameless Postmortems + Cost Budgets + Terraform Destroy        │
└────────────────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'd15-l1',
      dayNumber: 15,
      orderIndex: 1,
      title: 'Capstone Architecture, Repository Design & Multi-Cloud Strategy',
      summary: 'Design a clean, production-grade monorepo separating application source, infrastructure-as-code, configuration management, Kubernetes manifests, CI/CD pipelines, monitoring, and SRE runbooks.',
      durationMinutes: 55,
      skills: ['Git', 'AWS', 'Azure', 'Networking'],
      introduction:
        'Hiring managers immediately recognize the difference between scattered tutorial snippets and a real production DevOps repository. CloudPulse ties together 14 days of tools inside one coherent, defensible architecture that runs locally for $0 and scales cleanly to AWS EKS or Azure AKS.',
      definition:
        'A production-style DevOps capstone repository organizes application runtime code, container build definitions, declarative infrastructure (Terraform), OS hardening (Ansible), orchestration manifests (Kubernetes), automated delivery (GitHub Actions / Jenkins / Azure Pipelines), security policies (Trivy / SonarQube), observability configs (Prometheus / Grafana), and operational runbooks under strict Git version control.',
      whyNeeded:
        'Real-world platform teams enforce clear separation of concerns so application developers can deploy safely via CI/CD without touching VPC CIDR blocks, while SREs can update alert thresholds or Terraform IAM policies through peer-reviewed pull requests with full audit trails.',
      howItWorksInternally:
        'Every push or pull request to `main` triggers automated validation across each layer: code lint/test + SonarQube SAST, Terraform `fmt`/`validate` + `trivy config`, Ansible `syntax-check`/`ansible-lint`, Docker multi-stage build, `trivy image` + SBOM generation, registry push tagged by immutable Git SHA (`sha-a1b2c3d` — never `:latest` in prod!), Kubernetes rollout with readiness probes and automatic rollback on failure, and Prometheus/Grafana verification.',
      architecture:
        'Monorepo Layout: `app/` (runtime) · `infra/terraform/` (cloud IaC) · `infra/ansible/` (Linux hardening) · `k8s/` (workloads & HPA) · `ci/` & `.github/workflows/` (delivery pipelines) · `monitoring/` (Prometheus & Grafana) · `runbooks/` (incident & teardown) · `docs/` (interview script).',
      components: [
        { name: 'Immutable Git SHA Tagging', role: 'Guarantees exact traceability between running Kubernetes pods, ECR/ACR digests, and Git commits.' },
        { name: 'Multi-Cloud Portability', role: 'Core workload runs identically on local `kind`, AWS EKS, and Azure AKS via standard OCI + K8s APIs.' },
        { name: 'Separation of Concerns', role: 'Terraform manages cloud infra; Ansible hardens Linux nodes; Kubernetes schedules app containers.' },
        { name: 'Runbooks & Docs as Code', role: 'Incident triage, rollback commands, teardown steps, and architecture diagrams live beside the code.' },
      ],
      realWorldUseCases: [
        'Presenting a single polished GitHub portfolio repository during DevOps / Cloud / SRE interviews.',
        'Serving as an internal "Golden Path" microservice starter template adopted across multiple engineering squads.',
        'Demonstrating AWS ↔ Azure cloud portability using Terraform, OCI containers, and Kubernetes.',
      ],
      detailedExplanation:
        'Every architectural decision in CloudPulse has a deliberate production rationale you should articulate in interviews:\n- **Why multi-stage Alpine non-root Docker?** Shrinks attack surface, drops CVE count drastically, lowers image pull time in autoscaling events, and blocks container-escape-to-root risks.\n- **Why Git SHA tags instead of `:latest`?** Kubernetes `imagePullPolicy` behaves unpredictably with mutable `:latest` tags and makes rollbacks guesswork; immutable SHA tags + digests make rollouts deterministic.\n- **Why readiness + liveness probes separately?** Readiness pulls unhealthy pods out of the Service load balancer *without* killing them; liveness restarts truly deadlocked containers.\n- **Why run local simulation first?** Proves 95% of your CI/CD, K8s, Trivy, Prometheus, and Grafana logic at $0 before spending a cent on EKS/AKS.',
      practicalImplementation:
        'Initialize a fresh Git repository (`~/devops-labs/cloudpulse-platform`), configure branch protection mentally/on GitHub (`main` requires passing CI + 1 review), and commit each layer cleanly with Conventional Commits (`feat:`, `ci:`, `infra:`, `docs:`).',
      commands: [
        {
          command: 'git init -b main && git status',
          description: 'Initialize the CloudPulse capstone repository on `main`.',
          explanation: 'Uses modern default branch naming and sets up clean Git history for your portfolio.',
          expectedOutput: 'Initialized empty Git repository in .../cloudpulse-platform/.git/',
        },
        {
          command: 'tree -L 3 -a -I ".git|node_modules"',
          description: 'Verify clean capstone folder organization before pushing to GitHub.',
          explanation: 'Confirms every layer (`app`, `infra`, `k8s`, `ci`, `monitoring`, `runbooks`) is properly placed.',
          expectedOutput: 'Clean hierarchical tree matching the repository blueprint.',
        },
      ],
      configurationExamples: [
        {
          title: 'Production .gitignore Preventing Secret & State Leaks',
          filename: '.gitignore',
          language: 'text',
          code: `node_modules/
.env
*.pem
*.key
.terraform/
*.tfstate
*.tfstate.*
*.tfvars
!example.tfvars
sbom*.json
zap-report*.html
.vault_pass`,
          explanation: 'Blocks accidental commits of Terraform state files, `.tfvars` secrets, SSH keys, Vault passwords, and local reports.',
        },
      ],
      commonErrors: [
        {
          error: 'Committed `.terraform/` providers or `terraform.tfstate` to GitHub',
          cause: 'Missing `.gitignore` before running `terraform init` / `apply`.',
          fix: 'Immediately configure remote backend state (S3+DynamoDB or Azure Storage Blob) and remove cached files via `git rm -r --cached .terraform/`.',
        },
      ],
      troubleshooting: [
        'Always verify Git status (`git status --ignored`) before pushing to GitHub to ensure zero credentials or state files are staged.',
        'Include an accurate `README.md` with your ASCII architecture diagram and one-command local quickstart so interviewers can review your work effortlessly.',
      ],
      securityBestPractices: [
        'Enable GitHub Secret Scanning, Push Protection, and Dependabot alerts on your capstone repository.',
        'Never push real AWS Account IDs, private IPs, or personal `.env` values into a public portfolio repo.',
      ],
      awsExamples: {
        title: 'AWS Production Reference Stack',
        description: 'CloudPulse maps directly to AWS managed production services.',
        example: `VPC (multi-AZ private/public subnets) → ECR (scan-on-push) → EKS (managed node groups + IRSA) → ALB Ingress → CloudWatch / AMP + Grafana`,
      },
      azureEquivalents: {
        title: 'Azure Production Reference Stack',
        description: 'CloudPulse maps 1:1 to Azure managed production services.',
        example: `VNet (subnet isolation) → ACR (Defender scan) → AKS (Workload Identity) → App Gateway / NGINX Ingress → Azure Monitor + Managed Grafana`,
      },
      interviewQuestions: [
        {
          question: 'Why do you separate Terraform, Ansible, and Kubernetes instead of using just one tool?',
          answer: 'Each excels at a different layer: Terraform creates/manages stateful cloud infrastructure (VPC, ECR/ACR, EKS/AKS, IAM); Ansible configures OS-level state and hardening on Linux VMs/nodes; Kubernetes orchestrates containerized microservices, probes, autoscaling, and rolling updates.',
        },
        {
          question: 'Why should production Kubernetes manifests never reference `:latest` image tags?',
          answer: '`:latest` is mutable—it breaks reproducibility, makes auditing which commit is running impossible, confuses rollback history, and causes inconsistent versions across pods scaling out at different times. Always deploy immutable Git SHA tags or `@sha256:` digests.',
        },
      ],
      practicalAssignment: {
        title: 'Bootstrap CloudPulse Git Repo & README',
        objective: 'Create the repository skeleton, `.gitignore`, and ASCII architecture README.',
        steps: [
          'Create all capstone folders (`app`, `infra/terraform`, `infra/ansible`, `k8s`, `ci`, `.github/workflows`, `monitoring`, `runbooks`, `docs`).',
          'Add `.gitignore` and verify zero secrets will be tracked.',
          'Commit the initial scaffold with `git commit -m "chore: scaffold CloudPulse capstone repo"`.',
        ],
        deliverable: 'Clean `git log -1` and `tree` listing of the CloudPulse repository.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd15-l2',
      dayNumber: 15,
      orderIndex: 2,
      title: 'Application Containerization, Terraform IaC & Ansible Host Baseline',
      summary: 'Containerize CloudPulse with a hardened multi-stage Alpine Dockerfile, author production-style Terraform for AWS (with Azure equivalents), and harden Linux hosts with Ansible.',
      durationMinutes: 65,
      skills: ['Docker', 'Terraform', 'Ansible', 'AWS', 'Azure', 'Linux'],
      introduction:
        'A reliable Kubernetes platform rests on three solid foundations: a lean, observable container image; reproducible, tagged cloud infrastructure provisioned by Terraform; and CIS-hardened Linux nodes configured idempotently by Ansible.',
      definition:
        'Multi-stage Docker builds strip compilers and dev dependencies from the final image. Terraform declaratively manages cloud APIs (VPC, ECR, EKS / VNet, ACR, AKS) with plan/apply lifecycle safety. Ansible applies OS-level hardening (`sysctl`, SSH lockdown, `ufw`, security updates) across any bastion, Jenkins runner, or VM host.',
      whyNeeded:
        'Manually clicking together VPCs, security groups, and EC2/AKS clusters creates untraceable drift and surprise orphaned bills. Codifying infra in Terraform (`terraform destroy` cleans up 100%!) and OS rules in Ansible gives you repeatable staging/prod parity in minutes.',
      howItWorksInternally:
        'Our CloudPulse Node.js app handles graceful `SIGTERM` shutdown so Kubernetes rolling updates drain in-flight HTTP requests before terminating old pods (zero 502 errors during deploys!). It exposes `/healthz` (liveness), `/readyz` (readiness), and `/metrics` (Prometheus Counter + Histogram + Process uptime). Terraform constructs a directed dependency graph from `main.tf` and `variables.tf` so ECR/VPC/IAM roles initialize cleanly before EKS/AKS nodes.',
      architecture:
        'Source (`app/`) → Multi-stage Dockerfile (`node:22-alpine`, non-root `USER appuser`) → Local/ECR/ACR Image · Terraform (`infra/terraform/`) → VPC/Subnets + Registry + K8s Cluster + Tags · Ansible (`infra/ansible/site.yml`) → Hardened Linux Host Baseline.',
      components: [
        { name: 'Graceful `SIGTERM` Handler', role: 'Drains active HTTP requests cleanly during Kubernetes rolling updates and node drains.' },
        { name: 'Separate `/healthz` & `/readyz`', role: 'Allows Kubernetes to stop routing traffic during warm-up/overload without needlessly restarting pods.' },
        { name: 'Terraform Validation & Tags', role: 'Consistent `Project`, `Environment`, and `ManagedBy=terraform` tags enable FinOps cost tracking.' },
        { name: 'Ansible Node Hardening', role: 'Disables root SSH login, applies kernel `sysctl` tuning, and installs monitoring prerequisites.' },
      ],
      realWorldUseCases: [
        'Spinning up an ephemeral preview environment with `terraform apply -var="env=pr-42"` and destroying it automatically when the PR closes.',
        'Cutting Docker image size from 1.1 GB (`node:22`) to ~135 MB (`node:22-alpine` multi-stage).',
        'Enforcing identical CIS SSH and firewall baselines across Jenkins build agents and bastion hosts.',
      ],
      detailedExplanation:
        'Notice how `infra/terraform/main.tf` in this capstone uses **remote-backend-ready structure** (commented S3/DynamoDB backend so local `terraform init -backend=false && terraform validate` works at $0 with zero AWS credentials!), `lifecycle` awareness, least-privilege IAM, encryption at rest for ECR images (`AES256`), and explicit `scan_on_push = true`.\n\nAlways validate all three infrastructure layers locally in CI *even without cloud credentials*:\n- `docker build` + `trivy config Dockerfile` + `trivy image`\n- `terraform fmt -check && terraform init -backend=false && terraform validate && trivy config infra/terraform`\n- `ansible-playbook --syntax-check infra/ansible/site.yml`',
      practicalImplementation:
        'Run the exact validation commands below inside WSL2 immediately after saving the Project starter files. Every check executes offline/locally at zero cost.',
      commands: [
        {
          command: 'docker build -t cloudpulse:local -f Dockerfile . && docker images cloudpulse:local',
          description: 'Build the hardened multi-stage non-root Alpine image and verify compact size.',
          explanation: 'Multi-stage builds keep image pulls fast and minimize attack surface.',
          expectedOutput: 'cloudpulse   local   <id>   ~135MB',
        },
        {
          command: 'terraform -chdir=infra/terraform init -backend=false && terraform -chdir=infra/terraform fmt -check && terraform -chdir=infra/terraform validate',
          description: 'Format-check and validate Terraform syntax/schema offline without incurring cloud cost.',
          explanation: 'Catches HCL typos, undeclared variables, and invalid provider attributes in CI.',
          expectedOutput: 'Success! The configuration is valid.',
        },
        {
          command: 'ansible-playbook --syntax-check infra/ansible/site.yml',
          description: 'Validate the Ansible Linux hardening playbook syntax.',
          explanation: 'Verifies YAML validity before running against any Linux VM or Jenkins agent.',
          expectedOutput: 'playbook: infra/ansible/site.yml',
        },
      ],
      configurationExamples: [
        {
          title: 'Azure AKS + ACR Terraform Equivalent Snippet',
          filename: 'infra/terraform/azure-equivalent.tf.txt',
          language: 'hcl',
          code: `resource "azurerm_resource_group" "rg" {
  name     = "rg-\${var.project_name}-\${var.environment}"
  location = "centralindia"
}

resource "azurerm_container_registry" "acr" {
  name                = replace("acr\${var.project_name}\${var.environment}", "-", "")
  resource_group_name = azurerm_resource_group.rg.name
  location            = azurerm_resource_group.rg.location
  sku                 = "Basic"
  admin_enabled       = false
}

resource "azurerm_kubernetes_cluster" "aks" {
  name                = "aks-\${var.project_name}-\${var.environment}"
  location            = azurerm_resource_group.rg.location
  resource_group_name = azurerm_resource_group.rg.name
  dns_prefix          = var.project_name
  default_node_pool {
    name       = "system"
    node_count = 1
    vm_size    = "Standard_B2s"
  }
  identity {
    type = "SystemAssigned"
  }
}`,
          explanation: 'Side-by-side Azure equivalent (`admin_enabled = false`, Managed Identity, Basic ACR) proving multi-cloud Terraform fluency.',
        },
      ],
      commonErrors: [
        {
          error: 'Terraform validate fails with `Provider registry.terraform.io/hashicorp/aws not installed`',
          cause: 'Forgot to run `terraform init -backend=false` before `validate`.',
          fix: 'Always run `terraform init -backend=false` inside CI/local offline checks.',
        },
        {
          error: 'Container shuts down abruptly with exit code 137 during K8s rollout',
          cause: 'Process ignores `SIGTERM` (e.g., running via shell wrapper `sh -c`) so kubelet force-kills it with `SIGKILL`.',
          fix: 'Use JSON exec form `CMD ["node", "server.js"]` and handle `process.on("SIGTERM", ...)` gracefully.',
        },
      ],
      troubleshooting: [
        'Use `docker history cloudpulse:local` to audit layer sizes if image bloat appears.',
        'Run `trivy config infra/terraform` alongside `terraform validate` to catch unencrypted storage or open CIDR blocks before `apply`.',
      ],
      securityBestPractices: [
        'Always run containers as a non-root numeric UID (`USER 10001` or `appuser`) with `readOnlyRootFilesystem: true` in Kubernetes.',
        'Disable ACR admin user (`admin_enabled = false`) and use IAM/Managed Identity pulls exclusively.',
        'Never hardcode secrets in Terraform `variables.tf` defaults or `tfvars` committed to Git.',
      ],
      awsExamples: {
        title: 'AWS ECR Immutable Tags + Scan on Push',
        description: 'Configured right inside `infra/terraform/main.tf` with KMS/AES256 encryption.',
        example: `image_tag_mutability = "IMMUTABLE"\nimage_scanning_configuration { scan_on_push = true }`,
      },
      azureEquivalents: {
        title: 'Azure Container Registry (ACR) + AKS Integration',
        description: 'Attach ACR directly to AKS using Managed Identity (`AcrPull` role, zero imagePullSecrets needed).',
        example: `az aks update -n aks-cloudpulse-prod -g rg-cloudpulse-prod --attach-acr acrcloudpulseprod`,
      },
      interviewQuestions: [
        {
          question: 'Why does `CMD ["node", "server.js"]` matter for Kubernetes zero-downtime deployments?',
          answer: 'Exec form runs Node.js directly as PID 1 so it receives `SIGTERM` from Kubernetes during rolling updates and executes graceful connection draining. Shell form wraps Node in `/bin/sh`, swallowing signals until `SIGKILL` kills in-flight requests.',
        },
      ],
      practicalAssignment: {
        title: 'Validate All 3 Infrastructure Layers Locally',
        objective: 'Pass Docker build, Terraform offline validation, and Ansible syntax checks cleanly.',
        steps: [
          'Build `cloudpulse:local` using the multi-stage `Dockerfile`.',
          'Run `terraform init -backend=false && terraform validate` inside `infra/terraform`.',
          'Run `ansible-playbook --syntax-check infra/ansible/site.yml`.',
        ],
        deliverable: 'Passing outputs from Docker, Terraform, and Ansible validation commands.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'd15-l3',
      dayNumber: 15,
      orderIndex: 3,
      title: 'Multi-Platform CI/CD Pipelines (GitHub Actions, Jenkins & Azure Pipelines)',
      summary: 'Implement identical build, SonarQube SAST, Trivy security scanning, SBOM export, registry push, and Kubernetes rollout pipelines across all three major enterprise CI/CD tools.',
      durationMinutes: 65,
      skills: ['CI/CD', 'Jenkins', 'DevSecOps', 'Docker', 'AWS', 'Azure'],
      introduction:
        'Enterprise DevOps teams rarely use just one CI/CD platform across acquisitions and departments. Having working, equivalent pipelines for **GitHub Actions**, **Jenkins (`Jenkinsfile`)**, and **Azure Pipelines (`azure-pipelines.yml`)** inside your capstone lets you speak authoritatively in any interview regardless of the company’s stack.',
      definition:
        'A production CI/CD pipeline automates continuous integration (test, lint, SAST, IaC/image scan, SBOM, build, push immutable digest) and continuous delivery (deploy to staging/prod Kubernetes, run smoke tests, auto-rollback on failed rollout status).',
      whyNeeded:
        'Manual `docker build && kubectl apply` from developer laptops bypasses security scans, lacks audit history, breaks reproducibility, and causes "works on my machine" outages. Automated pipelines make every release boring, fast, and auditable.',
      howItWorksInternally:
        'All three CloudPulse pipelines enforce the exact same 7-stage contract: (1) Checkout + install deps, (2) Unit/smoke tests, (3) SonarQube SAST + Quality Gate, (4) Trivy FS secret & IaC config scan, (5) Docker build tagged with immutable Git SHA, (6) Trivy image CVE gate (`--ignore-unfixed --exit-code 1`) + CycloneDX SBOM artifact upload, (7) Cloud registry push (AWS ECR via OIDC / Azure ACR via Workload Identity) → Kubernetes rollout update (`kubectl set image` + `kubectl rollout status --timeout=120s`) + automatic `kubectl rollout undo` on failure.',
      architecture:
        'GitHub Push/PR → [GitHub Actions | Jenkins | Azure Pipelines] → Test → SonarQube → Trivy FS/IaC → Docker Build (`sha`) → Trivy Image + SBOM → ECR/ACR Push → K8s Rollout + Health Smoke Test (Rollback on Fail).',
      components: [
        { name: 'GitHub Actions (`.github/workflows/ci-cd.yml`)', role: 'Cloud-native YAML workflows using keyless AWS OIDC + SARIF upload to GitHub Security tab.' },
        { name: 'Jenkins (`ci/Jenkinsfile`)', role: 'Declarative Groovy pipeline with Credentials Binding, `post { always }` cleanup, and enterprise agent flexibility.' },
        { name: 'Azure Pipelines (`ci/azure-pipelines.yml`)', role: 'Multi-stage YAML (`BuildAndScan` → `DeployAKS`) with Service Connections, Environments, and approval gates.' },
      ],
      realWorldUseCases: [
        'Blocking merges to `main` automatically via GitHub Branch Protection until Trivy + SonarQube + Terraform validate pass.',
        'Separating CI (BuildAndScan) from CD (DeployProd) with manual approval checks in Azure DevOps Environments.',
        'Archiving CycloneDX SBOMs as build artifacts on every Jenkins, GitHub Actions, and Azure Pipelines run.',
      ],
      detailedExplanation:
        'Interviewers love asking: *"Compare Jenkins, GitHub Actions, and Azure Pipelines—when do you pick each?"*\n- **GitHub Actions**: Best developer experience for GitHub-hosted code, massive marketplace, native OIDC + SARIF security tab, zero server maintenance on hosted runners.\n- **Jenkins**: Maximum flexibility for complex hybrid/on-prem enterprise environments with custom Groovy shared libraries—tradeoff is you must patch, back up, and secure the Jenkins controller and plugins yourself.\n- **Azure Pipelines**: Seamless fit for Azure/Microsoft ecosystems (Entra ID, ACR, AKS, Azure Boards, manual Environment approvals, Key Vault variable groups).\n\nNotice all three starter pipelines in CloudPulse use **immutable Git SHA tags**, **Trivy fail gates**, **timeout-bounded rollout verification**, and **automated rollback**!',
      practicalImplementation:
        'Review all three pipeline definitions in the Project starter files below. Validate YAML syntax cleanly (`python3 -c "import yaml,sys; yaml.safe_load(open(sys.argv[1]))" .github/workflows/ci-cd.yml`) or run GitHub Actions locally using `act` if desired.',
      commands: [
        {
          command: 'python3 -c "import yaml; yaml.safe_load(open(\'.github/workflows/ci-cd.yml\')); yaml.safe_load(open(\'ci/azure-pipelines.yml\')); print(\'Both pipeline YAMLs valid!\')"',
          description: 'Quick local YAML syntax verification for GitHub Actions and Azure Pipelines.',
          explanation: 'Catches indentation and tab errors instantly without pushing broken commits.',
          expectedOutput: 'Both pipeline YAMLs valid!',
        },
        {
          command: 'kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s || kubectl rollout undo deployment/cloudpulse -n cloudpulse',
          description: 'Automated deployment verification with immediate rollback safety net.',
          explanation: 'Exact pattern used in the final CD stage of all three pipelines.',
          expectedOutput: 'deployment "cloudpulse" successfully rolled out',
        },
      ],
      configurationExamples: [
        {
          title: 'Key Differences Matrix (Quick Interview Cheat Sheet)',
          filename: 'docs/cicd-comparison.txt',
          language: 'text',
          code: `Feature          | GitHub Actions        | Jenkins                 | Azure Pipelines
-----------------|-----------------------|-------------------------|------------------------
Config Format    | YAML (.github/...)    | Groovy (Jenkinsfile)    | YAML (azure-pipelines)
Hosting          | SaaS + Self-hosted    | Self-hosted (ops overhead)| SaaS + Self-hosted
Cloud Auth       | Native OIDC JWT       | IAM Role / Cred Plugin  | Workload Identity SC
Approvals        | GitHub Environments   | input {} step           | ADO Environment Checks
Security UI      | Native SARIF Tab      | Plugin Reports          | Test/Artifact Tabs`,
          explanation: 'Memorize this matrix to answer multi-tool CI/CD architecture questions effortlessly.',
        },
      ],
      commonErrors: [
        {
          error: 'Jenkins pipeline stalls waiting on Docker push authentication or leaks credentials in logs',
          cause: 'Hardcoded password string passed in `sh "docker login -p $PASS"`.',
          fix: 'Use `withCredentials([usernamePassword(...)])` paired with `--password-stdin` so credentials stay masked.',
        },
        {
          error: 'GitHub Actions fails with `id-token` permission denied during AWS OIDC step',
          cause: 'Missing `permissions: id-token: write` block on the workflow or job.',
          fix: 'Add `permissions: { contents: read, id-token: write, security-events: write }`.',
        },
      ],
      troubleshooting: [
        'Use `docker buildx` layer caching in CI so dependency install steps shrink from 2 minutes to 10 seconds.',
        'Always clean up local workspace images/credentials in Jenkins `post { always { ... } }` blocks.',
      ],
      securityBestPractices: [
        'Pin third-party GitHub Actions to full commit SHAs in regulated production repos (prevents tag-hijack supply-chain attacks).',
        'Never echo tokens, secrets, or kubeconfigs into CI stdout.',
        'Restrict production deploy jobs strictly to `refs/heads/main` with required reviewer approval.',
      ],
      awsExamples: {
        title: 'GitHub Actions → AWS ECR + EKS (Zero Static Keys)',
        description: 'Uses `aws-actions/configure-aws-credentials@v4` with IAM OIDC role assumption.',
        example: `role-to-assume: arn:aws:iam::123456789012:role/github-cloudpulse-deploy`,
      },
      azureEquivalents: {
        title: 'Azure Pipelines → ACR + AKS (Workload Identity)',
        description: 'Uses Azure Resource Manager Service Connection backed by Federated Identity Credentials.',
        example: `azureSubscription: 'sc-azure-workload-identity'`,
      },
      interviewQuestions: [
        {
          question: 'How does your CI/CD pipeline automatically recover if a bad Kubernetes deployment breaks `/readyz`?',
          answer: 'After updating the Deployment image to the new Git SHA, the pipeline runs `kubectl rollout status --timeout=120s`. Because readiness probes fail, new pods never receive traffic and the rollout stalls/times out, triggering `kubectl rollout undo deployment/cloudpulse` automatically while marking the build failed.',
        },
      ],
      practicalAssignment: {
        title: 'Verify Pipeline YAMLs & Customize Repo Variables',
        objective: 'Validate both YAML pipelines locally and inspect stage ordering.',
        steps: [
          'Validate `.github/workflows/ci-cd.yml` and `ci/azure-pipelines.yml` YAML syntax.',
          'Review `ci/Jenkinsfile` stages and confirm `post { always }` cleanup exists.',
          'Verify all three pipelines run Trivy scanning BEFORE pushing images.',
        ],
        deliverable: 'Confirmation output `Both pipeline YAMLs valid!` and stage-by-stage checklist.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'd15-l4',
      dayNumber: 15,
      orderIndex: 4,
      title: 'Kubernetes Production Deployment (`kind`, EKS, AKS), Observability & Cost Governance',
      summary: 'Deploy hardened CloudPulse workloads into a local `kind` Kubernetes cluster with probes, HPA, resource limits, Prometheus scraping, Grafana dashboards, and FinOps cost controls.',
      durationMinutes: 70,
      skills: ['Kubernetes', 'Monitoring', 'Docker', 'AWS', 'Azure'],
      introduction:
        'A container running on a single Docker host is not production-ready. Kubernetes delivers self-healing replicas, zero-downtime rolling updates, horizontal autoscaling, strict security contexts, and declarative configuration—and `kind` (Kubernetes IN Docker) lets you test the exact same YAML manifests locally on your 16 GB laptop at $0!',
      definition:
        'Our Kubernetes production manifest (`k8s/deployment.yaml`) bundles a dedicated Namespace, hardened Deployment (2 replicas, `maxUnavailable: 0`, `runAsNonRoot`, dropped Linux capabilities, read-only root filesystem, CPU/RAM requests & limits, `/healthz` + `/readyz` probes), ClusterIP/NodePort Service, and HorizontalPodAutoscaler (HPA).',
      whyNeeded:
        'Deploying pods without `resources.requests`/`limits` prevents Kubernetes autoscalers from working and exposes nodes to noisy-neighbor OOM crashes. Deploying without `readinessProbe` drops live customer requests during every rollout.',
      howItWorksInternally:
        'When `kubectl apply -f k8s/deployment.yaml` runs, the Deployment controller creates a ReplicaSet managing 2 pods (`maxSurge: 1, maxUnavailable: 0`). Each pod drops all Linux capabilities (`drop: ["ALL"]`), runs as non-root UID `10001`, and mounts an emptyDir only where writable temp files are needed. During an upgrade, Kubernetes starts Pod v2, waits for `/readyz` HTTP 200, routes traffic to it, sends `SIGTERM` to Pod v1, waits for graceful shutdown, and repeats—achieving zero downtime.',
      architecture:
        'Client/Ingress → Service (`cloudpulse:80 → 8080`) → Pods (x2–x5 via HPA, non-root, probes, limits) ← Prometheus Scrape (`/metrics` annotations) → Grafana Dashboards · Cloud Equiv: EKS (ALB Ingress) / AKS (NGINX/App Gateway).',
      components: [
        { name: 'SecurityContext Hardening', role: '`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `readOnlyRootFilesystem: true`, `drop: ["ALL"]`.' },
        { name: 'Probes (`livenessProbe` / `readinessProbe`)', role: 'Self-healing restarts and safe traffic gating during rollouts.' },
        { name: 'Resource Requests & Limits', role: 'Deterministic scheduler bin-packing, QoS protection, and HPA CPU calculation.' },
        { name: 'HPA (`autoscaling/v2`)', role: 'Scales replicas from 2 to 5 automatically when average CPU exceeds 70%.' },
      ],
      realWorldUseCases: [
        'Running identical YAML manifests in local `kind` CI smoke tests before promoting to AWS EKS or Azure AKS.',
        'Enabling rolling upgrades with zero 502 errors during peak traffic hours.',
        'Enforcing cluster-wide FinOps budgets using Kubecost/OpenCost, right-sized requests, Spot node pools, and scheduled dev-cluster scale-down.',
      ],
      detailedExplanation:
        'Production **Cost & Teardown Governance** separates junior engineers from senior cloud architects:\n1. **Right-size K8s requests:** Most teams over-request CPU by 3–5x, wasting thousands monthly on idle EC2/AKS nodes.\n2. **Use Spot / Preemptible worker nodes** for stateless worker/API pools (keep a small on-demand pool for critical add-ons).\n3. **Stop dev/staging clusters overnight** (or delete ephemeral PR clusters automatically).\n4. **Watch hidden cloud costs:** NAT Gateways (~$32/mo + data), idle LoadBalancers (~$18/mo each), unattached EBS/Managed Disks, orphaned Elastic IPs, and CloudWatch Logs set to "Never expire"!',
      practicalImplementation:
        'Load the freshly built `cloudpulse:local` image directly into your `kind` cluster (`kind load docker-image`)—zero Docker Hub or ECR push needed for full local testing!',
      commands: [
        {
          command: 'kind create cluster --name cloudpulse && kind load docker-image cloudpulse:local --name cloudpulse',
          description: 'Create a lightweight local Kubernetes cluster and sideload the scanned Docker image.',
          explanation: 'Simulates EKS/AKS locally inside WSL2 at $0 with zero registry credentials required.',
          expectedOutput: 'Set kubectl context to "kind-cloudpulse"\nImage: "cloudpulse:local" with ID ... loaded.',
        },
        {
          command: 'kubectl apply -f k8s/deployment.yaml && kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s',
          description: 'Deploy hardened CloudPulse manifests and verify rolling readiness.',
          explanation: 'Confirms both replicas start cleanly, pass `/readyz`, and respect `securityContext` rules.',
          expectedOutput: 'deployment "cloudpulse" successfully rolled out',
        },
        {
          command: 'kubectl port-forward -n cloudpulse svc/cloudpulse 8088:80 & curl -s http://127.0.0.1:8088/healthz',
          description: 'Test the running Kubernetes Service endpoint locally.',
          explanation: 'Verifies end-to-end DNS → Service → Pod routing inside `kind`.',
          expectedOutput: '{"status":"ok","service":"cloudpulse"}',
        },
      ],
      configurationExamples: [
        {
          title: 'Production Teardown Command Sequence (AWS & Azure)',
          filename: 'docs/teardown-commands.sh',
          language: 'bash',
          code: `# 1. Delete Kubernetes Ingress/LoadBalancer Services BEFORE terraform destroy!
kubectl delete ingress,svc --all-namespaces --field-selector spec.type=LoadBalancer || true

# 2. Remove CloudPulse workload & PVCs
kubectl delete namespace cloudpulse --ignore-not-found

# 3. Destroy Terraform-managed AWS / Azure infrastructure
terraform -chdir=infra/terraform destroy -auto-approve

# 4. Verify zero lingering local clusters
kind delete cluster --name cloudpulse || true`,
          explanation: 'Deleting LoadBalancer Services and PVCs *before* `terraform destroy` prevents dangling AWS ALBs/ELBs or Azure LoadBalancers that block VPC/subnet deletion and quietly incur hourly bills.',
        },
      ],
      commonErrors: [
        {
          error: 'Pod stuck in `ImagePullBackOff` on `kind`',
          cause: 'Forgot `kind load docker-image` OR manifest uses `imagePullPolicy: Always` for a local-only tag.',
          fix: 'Use `imagePullPolicy: IfNotPresent` for local `kind` testing and load the image with `kind load docker-image cloudpulse:local --name cloudpulse`.',
        },
        {
          error: 'Pod fails with `CreateContainerConfigError: container has runAsNonRoot and image will run as root`',
          cause: 'Dockerfile omitted `USER` or used a username string instead of numeric UID (Kubernetes needs numeric UID to verify `runAsNonRoot: true`).',
          fix: 'Set `USER 10001` in Dockerfile and `runAsUser: 10001` in pod `securityContext`.',
        },
      ],
      troubleshooting: [
        'Use `kubectl describe pod <name> -n cloudpulse` first for Events (`FailedScheduling`, `ImagePullBackOff`, probe failures).',
        'Use `kubectl logs <name> -n cloudpulse --previous` when diagnosing `CrashLoopBackOff` restarts.',
        'Check `kubectl get events -n cloudpulse --sort-by=.lastTimestamp` for cluster-wide timeline clues.',
      ],
      securityBestPractices: [
        'Enforce `readOnlyRootFilesystem: true`, `runAsNonRoot: true`, `allowPrivilegeEscalation: false`, and `drop: ["ALL"]` on every app container.',
        'Pair workloads with NetworkPolicies restricting pod-to-pod egress and ingress to minimum required ports.',
        'Never leave `cluster-admin` assigned to application ServiceAccounts.',
      ],
      awsExamples: {
        title: 'AWS EKS Cost Guardrail Reminder',
        description: 'Enable billing alarms before launching EKS control planes ($0.10/hr) and NAT Gateways.',
        example: `aws ec2 describe-instances --filters Name=instance-state-name,Values=running --query 'Reservations[].Instances[].InstanceId'`,
      },
      azureEquivalents: {
        title: 'Azure AKS Free Control Plane & Spot Node Pools',
        description: 'AKS Free tier waives control-plane fees; always delete resource groups cleanly after lab runs.',
        example: `az group delete --name rg-cloudpulse-prod --yes --no-wait`,
      },
      interviewQuestions: [
        {
          question: 'Why must you delete Kubernetes `LoadBalancer` Services before running `terraform destroy` on AWS/Azure?',
          answer: 'Cloud-controller-managed LoadBalancers and security groups are created dynamically outside Terraform state. Running `terraform destroy` directly fails with `DependencyViolation` on subnets/VPCs or leaves orphaned LoadBalancers billing silently.',
        },
      ],
      practicalAssignment: {
        title: 'Deploy & Verify CloudPulse on Local `kind`',
        objective: 'Run CloudPulse with 2 hardened replicas inside `kind` and verify zero-downtime rollout.',
        steps: [
          'Create `kind` cluster `cloudpulse` and load `cloudpulse:local`.',
          'Apply `k8s/deployment.yaml` and confirm 2/2 pods Running + Ready.',
          'Run `kubectl set env deployment/cloudpulse APP_ENV=staging -n cloudpulse` and watch rolling update complete cleanly.',
        ],
        deliverable: 'Output of `kubectl get all,hpa -n cloudpulse` showing healthy pods and HPA.',
        estimatedMinutes: 30,
      },
    },
    {
      id: 'd15-l5',
      dayNumber: 15,
      orderIndex: 5,
      title: 'Production Troubleshooting Runbook, Cost Teardown & Interview Presentation Guide (STAR Method)',
      summary: 'Master systematic production incident triage, execute a zero-orphan cloud teardown checklist, and rehearse a compelling 5-minute STAR-method capstone walkthrough for senior DevOps interviews.',
      durationMinutes: 55,
      skills: ['Monitoring', 'Kubernetes', 'Terraform', 'CI/CD', 'DevSecOps'],
      introduction:
        'Building CloudPulse proves technical skill; *explaining* it clearly under interview pressure lands the job offer. This final lesson gives you a battle-tested production troubleshooting runbook, a zero-surprise teardown verification checklist, and a structured STAR-method interview presentation script.',
      definition:
        'A production runbook provides deterministic triage steps (symptom → check → root cause → mitigation) during high-stress outages. The STAR framework (**Situation → Task → Action → Result**) structures behavioral and system-design interview storytelling into crisp, measurable engineering outcomes.',
      whyNeeded:
        'Engineers who ramble through tool lists ("I used Docker, Terraform, Jenkins...") lose interviewer attention fast. Engineers who explain *why* they made specific architectural tradeoffs, how they prevented real failure modes, and what measurable outcomes resulted stand out immediately.',
      howItWorksInternally:
        'Your 5-minute interview walkthrough follows a proven narrative arc: **(1 min) Business Problem & Architecture Overview** → **(1.5 min) CI/CD + Shift-Left DevSecOps Flow** → **(1.5 min) IaC + Hardening + Kubernetes Runtime & Observability** → **(1 min) Production Incident/Tradeoff + Measurable Results**. Always anchor claims in concrete metrics (image size reduction, CVE drop, rollout time, MTTR, cost saved).',
      architecture:
        'Interview Flow: Problem Context → High-Level Diagram (Whiteboard) → Security & CI/CD Gates → Infra/K8s Tradeoffs → Live Observability & Incident Drill → Measurable Outcomes + Next Improvements (GitOps/ArgoCD, OpenTelemetry).',
      components: [
        { name: 'Symptom → Check → Fix Runbook', role: 'Eliminates guesswork for `CrashLoopBackOff`, `ImagePullBackOff`, `HighErrorRate`, and Terraform lock conflicts.' },
        { name: 'Zero-Orphan Teardown Audit', role: 'Verifies zero lingering EC2, AKS, NAT Gateways, LoadBalancers, EBS volumes, EIPs, or log groups.' },
        { name: 'STAR Story Deck', role: 'Converts hands-on capstone work into crisp, quantified interview answers.' },
        { name: 'Day-2 Evolution Roadmap', role: 'Shows senior judgment by naming what comes next (ArgoCD GitOps, OpenTelemetry tracing, Chaos drills).' },
      ],
      realWorldUseCases: [
        'Walking through CloudPulse during a 45-minute technical deep-dive or whiteboard architecture round.',
        'Responding cleanly to "Tell me about a tough production issue you debugged or prevented."',
        'Auditing AWS/Azure accounts monthly to prevent surprise billing leaks.',
      ],
      detailedExplanation:
        '**Quick STAR Script Template for CloudPulse:**\n- **Situation:** Our team needed a repeatable, secure, multi-cloud delivery platform for containerized APIs—manual VM deploys caused configuration drift, slow rollbacks, and unpatched image CVEs.\n- **Task:** Design and implement an end-to-end production-style DevOps platform (`CloudPulse`) portable across local Kubernetes (`kind`), AWS EKS, and Azure AKS with automated security gates, zero-downtime releases, and full observability.\n- **Action:** Built a multi-stage non-root Alpine container emitting Prometheus RED metrics and JSON logs; codified VPC/ECR/EKS (plus Azure ACR/AKS equivalents) in Terraform and CIS SSH hardening in Ansible; created equivalent CI/CD pipelines (GitHub Actions OIDC, Jenkins, Azure Pipelines) gating merges on SonarQube Quality Gates and Trivy CVE/IaC/SBOM scans; deployed hardened K8s manifests with probes/HPA/securityContext; monitored with Prometheus, Alertmanager, and Grafana dashboards + SLO runbooks.\n- **Result:** Cut image size by ~85% (from ~1 GB to ~135 MB), blocked CRITICAL/HIGH fixable CVEs pre-push with zero static cloud keys, achieved zero-downtime rollouts with automated rollback, reduced local environment bootstrap to under 5 minutes at $0 cost, and documented full teardown + troubleshooting runbooks.',
      practicalImplementation:
        'Rehearse your 5-minute CloudPulse walkthrough out loud once while referencing your ASCII architecture diagram. Be prepared to zoom into ANY box on the diagram (e.g., Terraform state locking, Kubernetes readiness vs liveness, PromQL cardinality, OIDC JWT claims, Trivy `--ignore-unfixed`).',
      commands: [
        {
          command: 'kind delete cluster --name cloudpulse && docker compose down -v 2>/dev/null || true',
          description: 'Clean up local Kubernetes cluster and Docker Compose stack after completing your capstone demo.',
          explanation: 'Frees all WSL2 RAM and disk space cleanly.',
          expectedOutput: 'Deleted clusters: ["cloudpulse"]',
        },
        {
          command: 'aws ec2 describe-nat-gateways --filter Name=state,Values=available --query "NatGateways[].NatGatewayId" && az resource list --query "[].{name:name,type:type}" -o table',
          description: 'Post-teardown cloud billing audit checking for orphaned NAT Gateways (AWS) or leftover Azure resources.',
          explanation: 'Prevents surprise end-of-month charges if you tested optional live cloud deployment.',
          expectedOutput: '[] (empty lists indicating zero billable leftovers).',
        },
      ],
      configurationExamples: [
        {
          title: 'Final Capstone Teardown Checklist',
          filename: 'docs/teardown-checklist.md',
          language: 'markdown',
          code: `# Zero-Cost Teardown Verification Checklist
- [ ] Local \`kind delete cluster --name cloudpulse\` executed
- [ ] Local \`docker compose down -v\` executed
- [ ] (If cloud used) All K8s LoadBalancer Services & PVCs deleted FIRST
- [ ] (If cloud used) \`terraform destroy -auto-approve\` exited cleanly
- [ ] (If cloud used) AWS Console checked: 0 EC2, 0 EKS, 0 NAT GW, 0 ALB, 0 EIP, 0 unattached EBS
- [ ] (If cloud used) Azure Portal checked: \`rg-cloudpulse-*\` completely deleted
- [ ] (If cloud used) CloudWatch / Log Analytics retention set or deleted
- [ ] AWS/Azure billing dashboard confirmed $0 active burn rate`,
          explanation: 'Keep this checklist open every time you spin up optional cloud environments.',
        },
      ],
      commonErrors: [
        {
          error: 'Listing tool buzzwords without explaining *why* in interviews',
          cause: 'Focusing on syntax instead of reliability, security, cost, and team velocity tradeoffs.',
          fix: 'Anchor every tool mention to the problem it solved (e.g., "Trivy + SBOM gave us instant CVE traceability before pushing to ECR").',
        },
      ],
      troubleshooting: [
        'Keep the CloudPulse GitHub repository pinned on your profile with clear screenshots of Grafana dashboards, Trivy clean output, and `kubectl get all`.',
        'Know your top 3 "What would you add next in v2?" answers: ArgoCD GitOps, OpenTelemetry distributed tracing, and automated canary rollouts (Argo Rollouts).',
      ],
      securityBestPractices: [
        'Audit your public capstone repo with `trivy fs --scanners secret .` one last time before sending links to recruiters.',
        'Rotate any temporary IAM/Azure credentials used during optional live demos immediately after teardown.',
      ],
      awsExamples: {
        title: 'AWS Budget Alert Setup (First Line of Cost Defense)',
        description: 'Set a $5 monthly budget email alert before ever provisioning optional cloud resources.',
        example: `AWS Billing Console → Budgets → Create Cost Budget → $5.00/mo → Alert at 50% & 100%`,
      },
      azureEquivalents: {
        title: 'Azure Cost Management Budget Alert',
        description: 'Configure matching Azure Cost Management alert targeting your resource group.',
        example: `Azure Portal → Cost Management → Budgets → Add → $5.00/mo threshold alert`,
      },
      interviewQuestions: [
        {
          question: 'If you had one more month to evolve CloudPulse for a large enterprise, what would you add?',
          answer: '1) GitOps continuous delivery with ArgoCD/Flux for drift detection, 2) OpenTelemetry distributed tracing (Tempo/Jaeger) correlated with Loki logs and Prometheus metrics, 3) Policy-as-code admission control via Kyverno/OPA Gatekeeper, 4) External Secrets Operator syncing Vault/Secrets Manager/Key Vault automatically, and 5) Argo Rollouts automated canary analysis.',
        },
      ],
      practicalAssignment: {
        title: 'Record Your 5-Minute STAR Capstone Walkthrough & Final Repo Audit',
        objective: 'Verify your portfolio repository is secret-free, well-documented, and interview-ready.',
        steps: [
          'Run `trivy fs --scanners secret .` across the entire `cloudpulse-platform` repo.',
          'Practice explaining the ASCII diagram aloud in 5 minutes using the STAR template.',
          'Confirm all local resources (`kind` / Docker Compose) are cleaned up cleanly.',
        ],
        deliverable: 'Completed teardown checklist + clean GitHub repository link ready for your resume.',
        estimatedMinutes: 25,
      },
    },
  ],
  lab: {
    id: 'day15-lab',
    dayNumber: 15,
    title: 'End-to-End Local Production Simulation (`kind` + Trivy + Prometheus + Grafana + Terraform/Ansible Validate)',
    objective:
      'Execute the complete CloudPulse DevOps lifecycle locally at $0: build the hardened multi-stage container, pass Trivy & SBOM gates, validate Terraform and Ansible offline, deploy hardened workloads to `kind` Kubernetes, monitor with Docker Compose Prometheus + Grafana, verify troubleshooting & rollback commands, and tear down cleanly.',
    environmentNote: 'Windows 10/11 + Ubuntu WSL2 + Docker Desktop (WSL2 backend) + VS Code + 16 GB RAM. Install `kind` and `kubectl` inside WSL2.',
    prerequisites: [
      'Docker, `kubectl`, `kind`, `trivy`, `terraform`, and `ansible-playbook` available in WSL2.',
      'All Day 15 Project starter files saved in `~/devops-labs/cloudpulse-platform`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Validate Terraform, Ansible & CI/CD Pipeline Definitions',
        instruction: 'Run offline syntax, formatting, and IaC security validation across infrastructure and CI layers.',
        command: 'cd ~/devops-labs/cloudpulse-platform && terraform -chdir=infra/terraform init -backend=false && terraform -chdir=infra/terraform validate && ansible-playbook --syntax-check infra/ansible/site.yml && trivy config infra/terraform',
        expectedOutput: 'Terraform `Success! The configuration is valid.`, Ansible syntax OK, and Trivy IaC config report reviewed.',
        explanation: 'Mirrors exact PR validation checks before any cloud API is touched.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Build Hardened Multi-Stage Image & Pass Trivy Security Gates',
        instruction: 'Build `cloudpulse:local`, scan Dockerfile & container image CVEs, and export CycloneDX SBOM.',
        command: 'docker build -t cloudpulse:local . && trivy config Dockerfile && trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 cloudpulse:local && trivy image --format cyclonedx --output sbom.cdx.json cloudpulse:local',
        expectedOutput: 'Clean Alpine non-root build passes Trivy gate and creates `sbom.cdx.json`.',
        explanation: 'Enforces shift-left supply-chain security before image deployment.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Create Local `kind` Kubernetes Cluster & Sideload Image',
        instruction: 'Spin up a single-node `kind` cluster representing EKS/AKS locally and load `cloudpulse:local`.',
        command: 'kind create cluster --name cloudpulse && kind load docker-image cloudpulse:local --name cloudpulse',
        expectedOutput: 'Cluster `kind-cloudpulse` ready and image loaded cleanly.',
        explanation: 'Simulates production Kubernetes orchestration at $0.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 4,
        title: 'Deploy Hardened CloudPulse Manifests & Verify Rollout',
        instruction: 'Apply Namespace, Deployment (2 replicas, probes, limits, securityContext), Service, and HPA.',
        command: 'kubectl apply -f k8s/deployment.yaml && kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s && kubectl get all,hpa -n cloudpulse',
        expectedOutput: '2/2 pods Running & Ready, Service `cloudpulse` created, HPA attached.',
        explanation: 'Validates zero-downtime deployment posture identical to EKS/AKS.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 5,
        title: 'Smoke-Test Live Service, Metrics & Rolling Update + Rollback Drill',
        instruction: 'Verify `/healthz`, `/readyz`, `/metrics`, perform a rollout update, and practice instant rollback.',
        command: 'kubectl port-forward -n cloudpulse svc/cloudpulse 8088:80 >/dev/null 2>&1 & PF=$!; sleep 2; curl -sf http://127.0.0.1:8088/healthz; echo ""; curl -sf http://127.0.0.1:8088/metrics | head -n 10; kill $PF; kubectl set env deployment/cloudpulse APP_ENV=canary -n cloudpulse && kubectl rollout status deployment/cloudpulse -n cloudpulse && kubectl rollout undo deployment/cloudpulse -n cloudpulse',
        expectedOutput: '{"status":"ok"...}, Prometheus metrics printed, rollout succeeded, and rollback restored previous Revision 1.',
        explanation: 'Proves hands-on fluency in zero-downtime releases and instant incident recovery.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 6,
        title: 'Launch Local Monitoring Stack (Prometheus + Grafana) via Docker Compose',
        instruction: 'Optionally run the companion Docker Compose observability stack to inspect live Grafana panels and PromQL alerts.',
        command: 'docker compose up -d --build && sleep 5 && curl -s http://localhost:9090/api/v1/targets | jq \'.data.activeTargets[].health\'',
        expectedOutput: 'Targets report `"up"` and Grafana listens on `http://localhost:3000`.',
        explanation: 'Validates end-to-end observability alongside your running capstone.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 7,
        title: 'Execute Full Teardown & Verify Zero Leftover Resources',
        instruction: 'Cleanly remove both the Compose stack and the `kind` cluster.',
        command: 'docker compose down -v && kind delete cluster --name cloudpulse && docker ps',
        expectedOutput: 'Cluster deleted, containers stopped, clean `docker ps`.',
        explanation: 'Enforces disciplined FinOps and resource hygiene every single time.',
        environment: 'WSL2_LOCAL',
      },
    ],
    verificationSteps: [
      {
        check: 'Terraform offline validation passes',
        command: 'terraform -chdir=infra/terraform validate',
        expected: 'Success! The configuration is valid.',
      },
      {
        check: 'Trivy container image gate passes',
        command: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 cloudpulse:local',
        expected: 'Exit code 0',
      },
      {
        check: 'Kubernetes Deployment rolled out 2/2 ready',
        command: 'kubectl get deploy cloudpulse -n cloudpulse',
        expected: 'READY 2/2',
      },
      {
        check: 'Clean teardown verified',
        command: 'kind get clusters',
        expected: 'No kind clusters found.',
      },
    ],
    commonFailures: [
      {
        error: '`kind load docker-image` fails with `image not found`',
        cause: 'Image tag mismatch between `docker build -t ...` and `kind load` or `k8s/deployment.yaml`.',
        fix: 'Verify exact tag with `docker images | grep cloudpulse` and use `cloudpulse:local` consistently.',
      },
      {
        error: 'Laptop fans spin loudly / WSL2 RAM high',
        cause: 'Running `kind` cluster + Prometheus + Grafana + SonarQube + IDE simultaneously on 16 GB RAM.',
        fix: 'Shut down unused containers (`docker compose down`) or limit replicas to 1 inside local testing.',
      },
    ],
    troubleshooting: [
      'Always read `runbooks/troubleshooting-and-teardown.md` step-by-step when simulating outages.',
      'Use `kubectl logs -l app=cloudpulse -n cloudpulse --tail=30` to aggregate logs across both replicas at once.',
    ],
    checklist: [
      { id: 'd15-c1', text: 'Validated Terraform (`main.tf`/`variables.tf`) and Ansible (`site.yml`) locally' },
      { id: 'd15-c2', text: 'Built multi-stage non-root Alpine image & passed Trivy + SBOM gate' },
      { id: 'd15-c3', text: 'Validated GitHub Actions, Jenkinsfile & Azure Pipelines definitions' },
      { id: 'd15-c4', text: 'Deployed hardened 2-replica CloudPulse workload on `kind` Kubernetes' },
      { id: 'd15-c5', text: 'Completed rolling update + instant `rollout undo` drill' },
      { id: 'd15-c6', text: 'Verified Prometheus scraping & Grafana dashboard rendering' },
      { id: 'd15-c7', text: 'Completed teardown (`docker compose down -v && kind delete cluster`) cleanly' },
      { id: 'd15-c8', text: 'Rehearsed 5-minute STAR-method interview presentation script' },
    ],
    downloadableFiles: [
      {
        filename: 'verify-capstone.sh',
        language: 'bash',
        description: 'One-command validation script checking Docker, Terraform, Ansible, Trivy, and CI YAML syntax.',
        content: `#!/usr/bin/env bash
set -euo pipefail
echo "[1/4] Validating Terraform..."
terraform -chdir=infra/terraform init -backend=false >/dev/null
terraform -chdir=infra/terraform validate

echo "[2/4] Validating Ansible..."
ansible-playbook --syntax-check infra/ansible/site.yml

echo "[3/4] Validating CI/CD YAML..."
python3 -c "import yaml; yaml.safe_load(open('.github/workflows/ci-cd.yml')); yaml.safe_load(open('ci/azure-pipelines.yml')); print('CI YAMLs valid')"

echo "[4/4] Scanning Repo Secrets..."
trivy fs --scanners secret --exit-code 1 .
echo "CloudPulse pre-flight checks PASSED!"`,
      },
    ],
  },
  project: {
    title: 'CloudPulse — Production Multi-Cloud DevOps Capstone Platform',
    summary:
      'Complete portfolio-ready DevOps platform integrating GitHub, Linux, AWS, Azure, Terraform, Docker, ECR/ACR, Kubernetes (`kind`/EKS/AKS), Jenkins, Azure Pipelines, GitHub Actions, Ansible, Trivy, SonarQube, Prometheus, and Grafana—complete with starter code, troubleshooting runbook, cost & teardown plan, and STAR interview presentation guide.',
    estimatedMinutes: 180,
    deliverables: [
      'Clean GitHub repository containing every CloudPulse layer (`app/`, `infra/`, `k8s/`, `ci/`, `.github/workflows/`, `monitoring/`, `runbooks/`, `docs/`).',
      'Passing Docker multi-stage build, Trivy image/IaC/secret scans, and CycloneDX SBOM.',
      'Verified `kind` Kubernetes deployment with rolling update & rollback proof.',
      'Working Prometheus + Grafana observability dashboard screenshot.',
      'Zero-orphan teardown confirmation + rehearsed 5-minute STAR interview pitch.',
    ],
    repositoryStructure: `cloudpulse-platform/
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── app/
│   ├── package.json
│   └── server.js
├── infra/
│   ├── terraform/
│   │   ├── main.tf
│   │   └── variables.tf
│   └── ansible/
│       └── site.yml
├── k8s/
│   └── deployment.yaml
├── ci/
│   ├── Jenkinsfile
│   └── azure-pipelines.yml
├── .github/
│   └── workflows/
│       └── ci-cd.yml
├── monitoring/
│   ├── prometheus.yml
│   ├── alert-rules.yml
│   └── grafana-dashboard.json
├── runbooks/
│   └── troubleshooting-and-teardown.md
└── docs/
    └── interview-presentation-guide.md`,
    instructions: [
      'Scaffold the `cloudpulse-platform` repository inside `~/devops-labs/cloudpulse-platform` and save every starter file below.',
      'Run pre-flight checks: `terraform validate`, `ansible-playbook --syntax-check`, CI YAML syntax check, and `trivy fs --scanners secret .`.',
      'Build `cloudpulse:local`, run `trivy config Dockerfile`, `trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 cloudpulse:local`, and export `sbom.cdx.json`.',
      'Create a `kind` cluster, load `cloudpulse:local`, deploy `k8s/deployment.yaml`, test `/healthz` + `/readyz` + `/metrics`, and perform a rollback drill.',
      'Run `docker compose up -d --build` to view live Prometheus targets and import `monitoring/grafana-dashboard.json` into Grafana (`http://localhost:3000`).',
      'Follow `runbooks/troubleshooting-and-teardown.md` to cleanly delete `kind` and Compose resources (and AWS/Azure resources if you deployed to the cloud).',
      'Push your clean repository to GitHub (double-check zero secrets!) and rehearse `docs/interview-presentation-guide.md`.',
    ],
    starterFiles: [
      {
        filename: 'app/package.json',
        language: 'json',
        description: 'Zero-dependency Node.js microservice package manifest with test script.',
        content: `{
  "name": "cloudpulse-api",
  "version": "1.0.0",
  "description": "CloudPulse production-style observable DevOps capstone API",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "test": "node -e \\"require('./server.js')\\" --check 2>/dev/null || node --check server.js"
  },
  "engines": {
    "node": ">=20.0.0"
  }
}`,
      },
      {
        filename: 'app/server.js',
        language: 'javascript',
        description: 'Production-style HTTP API with `/healthz`, `/readyz`, `/api/status`, `/metrics` (Prometheus Counter + Histogram), JSON logging, and graceful SIGTERM shutdown.',
        content: `const http = require('node:http');

const PORT = Number(process.env.PORT || 8080);
const APP_ENV = process.env.APP_ENV || 'local';
const VERSION = process.env.APP_VERSION || '1.0.0';

let ready = true;
const reqCounters = new Map();
const buckets = [0.05, 0.1, 0.25, 0.5, 1.0];
const histCounts = new Array(buckets.length + 1).fill(0);
let histSum = 0;
let histTotal = 0;

function log(level, extra) {
  console.log(JSON.stringify({ ts: new Date().toISOString(), level, service: 'cloudpulse', env: APP_ENV, ...extra }));
}

function recordMetric(method, route, status, seconds) {
  const key = \`\${method}|\${route}|\${status}\`;
  reqCounters.set(key, (reqCounters.get(key) || 0) + 1);
  histTotal += 1;
  histSum += seconds;
  for (let i = 0; i < buckets.length; i += 1) {
    if (seconds <= buckets[i]) histCounts[i] += 1;
  }
  histCounts[buckets.length] += 1;
}

function renderMetrics() {
  const lines = [
    '# HELP http_requests_total Total HTTP requests',
    '# TYPE http_requests_total counter',
  ];
  for (const [k, v] of reqCounters.entries()) {
    const [method, route, status] = k.split('|');
    lines.push(\`http_requests_total{method="\${method}",route="\${route}",status="\${status}"} \${v}\`);
  }
  lines.push('# HELP http_request_duration_seconds HTTP request latency');
  lines.push('# TYPE http_request_duration_seconds histogram');
  buckets.forEach((b, i) => lines.push(\`http_request_duration_seconds_bucket{le="\${b}"} \${histCounts[i]}\`));
  lines.push(\`http_request_duration_seconds_bucket{le="+Inf"} \${histCounts[buckets.length]}\`);
  lines.push(\`http_request_duration_seconds_sum \${histSum.toFixed(6)}\`);
  lines.push(\`http_request_duration_seconds_count \${histTotal}\`);
  return lines.join('\\n') + '\\n';
}

const server = http.createServer((req, res) => {
  const start = process.hrtime.bigint();
  const route = (req.url || '/').split('?')[0];
  let status = 200;

  if (route === '/metrics') {
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4' });
    res.end(renderMetrics());
    return;
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Type', 'application/json');

  if (route === '/healthz') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok', service: 'cloudpulse' }));
  } else if (route === '/readyz') {
    status = ready ? 200 : 503;
    res.writeHead(status);
    res.end(JSON.stringify({ ready }));
  } else if (route === '/api/status' || route === '/') {
    res.writeHead(200);
    res.end(JSON.stringify({ service: 'cloudpulse', version: VERSION, env: APP_ENV, uptimeSec: Math.round(process.uptime()) }));
  } else if (route === '/simulate-error') {
    status = 500;
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'simulated failure' }));
  } else {
    status = 404;
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'not found' }));
  }

  const seconds = Number(process.hrtime.bigint() - start) / 1e9;
  recordMetric(req.method || 'GET', route, status, seconds);
  if (route !== '/healthz' && route !== '/readyz') {
    log(status >= 500 ? 'error' : 'info', { method: req.method, route, status, latency_ms: Number((seconds * 1000).toFixed(2)) });
  }
});

server.listen(PORT, '0.0.0.0', () => log('info', { msg: 'CloudPulse started', port: PORT, version: VERSION }));

process.on('SIGTERM', () => {
  ready = false;
  log('info', { msg: 'SIGTERM received, draining connections' });
  server.close(() => {
    log('info', { msg: 'Graceful shutdown complete' });
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref();
});`,
      },
      {
        filename: 'Dockerfile',
        language: 'dockerfile',
        description: 'Hardened multi-stage non-root Alpine Docker image (UID 10001) with HEALTHCHECK.',
        content: `FROM node:22-alpine AS builder
WORKDIR /build
COPY app/package.json app/server.js ./
RUN node --check server.js

FROM node:22-alpine AS runtime
RUN addgroup -g 10001 -S appgroup && adduser -u 10001 -S appuser -G appgroup
WORKDIR /app
COPY --from=builder --chown=10001:10001 /build/package.json /build/server.js ./
ENV NODE_ENV=production PORT=8080
USER 10001
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
CMD ["node", "server.js"]`,
      },
      {
        filename: 'docker-compose.yml',
        language: 'yaml',
        description: 'Local full-stack simulation running CloudPulse + Prometheus + Grafana.',
        content: `services:
  cloudpulse:
    build: .
    image: cloudpulse:local
    container_name: cloudpulse-app
    ports:
      - "8080:8080"
    environment:
      - APP_ENV=local
      - APP_VERSION=1.0.0
    networks: [cloudpulse]

  prometheus:
    image: prom/prometheus:v2.55.0
    container_name: cloudpulse-prometheus
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./monitoring/alert-rules.yml:/etc/prometheus/alert-rules.yml:ro
    ports:
      - "9090:9090"
    networks: [cloudpulse]

  grafana:
    image: grafana/grafana:11.3.0
    container_name: cloudpulse-grafana
    environment:
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=admin123
      - GF_USERS_ALLOW_SIGN_UP=false
    ports:
      - "3000:3000"
    depends_on: [prometheus]
    networks: [cloudpulse]

networks:
  cloudpulse:
    driver: bridge`,
      },
      {
        filename: 'infra/terraform/variables.tf',
        language: 'hcl',
        description: 'Typed, documented Terraform input variables for CloudPulse AWS infrastructure.',
        content: `variable "project_name" {
  type        = string
  default     = "cloudpulse"
  description = "Short project prefix used in resource names and tags"
}

variable "environment" {
  type        = string
  default     = "dev"
  description = "Deployment environment (dev, staging, prod)"
}

variable "aws_region" {
  type        = string
  default     = "ap-south-1"
  description = "Target AWS region"
}

variable "vpc_cidr" {
  type        = string
  default     = "10.20.0.0/16"
  description = "VPC CIDR block"
}`,
      },
      {
        filename: 'infra/terraform/main.tf',
        language: 'hcl',
        description: 'Production-style AWS VPC, ECR (immutable tags + scan on push + encryption), and CloudWatch log group with retention.',
        content: `terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
  }
  # Uncomment for remote team state:
  # backend "s3" {
  #   bucket         = "cloudpulse-tfstate-unique-id"
  #   key            = "prod/terraform.tfstate"
  #   region         = "ap-south-1"
  #   dynamodb_table = "cloudpulse-tflock"
  #   encrypt        = true
  # }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = {
      Project     = var.project_name
      Environment = var.environment
      ManagedBy   = "terraform"
    }
  }
}

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_hostnames = true
  enable_dns_support   = true
  tags                 = { Name = "\${var.project_name}-\${var.environment}-vpc" }
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = cidrsubnet(var.vpc_cidr, 4, count.index)
  availability_zone = "\${var.aws_region}\${count.index == 0 ? "a" : "b"}"
  tags              = { Name = "\${var.project_name}-\${var.environment}-private-\${count.index + 1}" }
}

resource "aws_ecr_repository" "app" {
  name                 = "\${var.project_name}-\${var.environment}"
  image_tag_mutability = "IMMUTABLE"
  image_scanning_configuration {
    scan_on_push = true
  }
  encryption_configuration {
    encryption_type = "AES256"
  }
}

resource "aws_ecr_lifecycle_policy" "app" {
  repository = aws_ecr_repository.app.name
  policy = jsonencode({
    rules = [{
      rulePriority = 1
      description  = "Keep only last 15 images to control ECR storage costs"
      selection = {
        tagStatus   = "any"
        countType   = "imageCountMoreThan"
        countNumber = 15
      }
      action = { type = "expire" }
    }]
  })
}

resource "aws_cloudwatch_log_group" "app" {
  name              = "/eks/\${var.project_name}/\${var.environment}"
  retention_in_days = 14
}

output "ecr_repository_url" {
  value = aws_ecr_repository.app.repository_url
}

output "vpc_id" {
  value = aws_vpc.main.id
}`,
      },
      {
        filename: 'infra/ansible/site.yml',
        language: 'yaml',
        description: 'CIS-aligned Linux host baseline and SSH hardening playbook for Jenkins agents / bastion / K8s nodes.',
        content: `---
- name: Harden CloudPulse Linux host baseline
  hosts: all
  become: true
  vars:
    baseline_packages:
      - curl
      - jq
      - ca-certificates
      - ufw
      - fail2ban
  tasks:
    - name: Install baseline security packages
      ansible.builtin.apt:
        name: "{{ baseline_packages }}"
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Configure hardened SSH drop-in
      ansible.builtin.copy:
        dest: /etc/ssh/sshd_config.d/00-cloudpulse-hardening.conf
        owner: root
        group: root
        mode: "0600"
        validate: /usr/sbin/sshd -t -f %s
        content: |
          PermitRootLogin no
          PasswordAuthentication no
          KbdInteractiveAuthentication no
          PermitEmptyPasswords no
          X11Forwarding no
          MaxAuthTries 3
      notify: Reload sshd

    - name: Apply kernel networking hardening sysctl flags
      ansible.posix.sysctl:
        name: "{{ item.key }}"
        value: "{{ item.value }}"
        sysctl_set: true
        reload: true
      loop:
        - { key: "net.ipv4.conf.all.accept_redirects", value: "0" }
        - { key: "net.ipv4.tcp_syncookies", value: "1" }

  handlers:
    - name: Reload sshd
      ansible.builtin.service:
        name: ssh
        state: reloaded`,
      },
      {
        filename: 'k8s/deployment.yaml',
        language: 'yaml',
        description: 'Hardened Kubernetes manifest with Namespace, Deployment (probes, limits, non-root), Service, and HPA.',
        content: `apiVersion: v1
kind: Namespace
metadata:
  name: cloudpulse
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: cloudpulse
  namespace: cloudpulse
  labels:
    app: cloudpulse
spec:
  replicas: 2
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: cloudpulse
  template:
    metadata:
      labels:
        app: cloudpulse
      annotations:
        prometheus.io/scrape: "true"
        prometheus.io/path: "/metrics"
        prometheus.io/port: "8080"
    spec:
      automountServiceAccountToken: false
      securityContext:
        runAsNonRoot: true
        runAsUser: 10001
        runAsGroup: 10001
        fsGroup: 10001
      containers:
        - name: cloudpulse
          image: cloudpulse:local
          imagePullPolicy: IfNotPresent
          ports:
            - containerPort: 8080
          env:
            - name: APP_ENV
              value: "local-kind"
            - name: APP_VERSION
              value: "1.0.0"
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              drop: ["ALL"]
          resources:
            requests:
              cpu: 50m
              memory: 64Mi
            limits:
              cpu: 250m
              memory: 128Mi
          readinessProbe:
            httpGet:
              path: /readyz
              port: 8080
            initialDelaySeconds: 3
            periodSeconds: 5
          livenessProbe:
            httpGet:
              path: /healthz
              port: 8080
            initialDelaySeconds: 10
            periodSeconds: 10
---
apiVersion: v1
kind: Service
metadata:
  name: cloudpulse
  namespace: cloudpulse
spec:
  type: ClusterIP
  selector:
    app: cloudpulse
  ports:
    - port: 80
      targetPort: 8080
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: cloudpulse
  namespace: cloudpulse
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: cloudpulse
  minReplicas: 2
  maxReplicas: 5
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 70`,
      },
      {
        filename: 'ci/Jenkinsfile',
        language: 'groovy',
        description: 'Declarative Jenkins pipeline implementing Test → SonarQube → Trivy → Build → Push → K8s Deploy → Auto-Rollback.',
        content: `pipeline {
  agent any
  environment {
    APP_NAME = 'cloudpulse'
    IMAGE_TAG = "\${env.GIT_COMMIT ? env.GIT_COMMIT.take(7) : 'local'}"
    REGISTRY = '123456789012.dkr.ecr.ap-south-1.amazonaws.com'
    IMAGE = "\${REGISTRY}/\${APP_NAME}:\${IMAGE_TAG}"
  }
  stages {
    stage('Test & Syntax') {
      steps {
        sh 'node --check app/server.js'
      }
    }
    stage('SonarQube SAST') {
      when { expression { env.SONAR_HOST_URL != null } }
      steps {
        withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) {
          sh 'sonar-scanner -Dsonar.projectKey=cloudpulse -Dsonar.sources=app -Dsonar.qualitygate.wait=true'
        }
      }
    }
    stage('Trivy Secret & IaC Scan') {
      steps {
        sh 'trivy fs --scanners secret --exit-code 1 .'
        sh 'trivy config --severity HIGH,CRITICAL --exit-code 1 Dockerfile infra/terraform k8s'
      }
    }
    stage('Docker Build') {
      steps {
        sh 'docker build -t "\${IMAGE}" .'
      }
    }
    stage('Trivy Image Gate & SBOM') {
      steps {
        sh 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "\${IMAGE}"'
        sh 'trivy image --format cyclonedx --output sbom.cdx.json "\${IMAGE}"'
        archiveArtifacts artifacts: 'sbom.cdx.json', fingerprint: true
      }
    }
    stage('Push & Deploy K8s') {
      when { branch 'main' }
      steps {
        sh 'docker push "\${IMAGE}"'
        sh 'kubectl set image deployment/cloudpulse cloudpulse="\${IMAGE}" -n cloudpulse'
        sh 'kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s || (kubectl rollout undo deployment/cloudpulse -n cloudpulse && exit 1)'
      }
    }
  }
  post {
    always {
      sh 'docker image rm -f "\${IMAGE}" || true'
      cleanWs()
    }
  }
}`,
      },
      {
        filename: 'ci/azure-pipelines.yml',
        language: 'yaml',
        description: 'Multi-stage Azure Pipelines YAML (Build + Trivy + ACR Push → AKS Deploy with Environment approval).',
        content: `trigger:
  branches:
    include: [main]

variables:
  imageName: 'cloudpulse'
  tag: '$(Build.SourceVersion)'
  acrServiceConnection: 'sc-acr-cloudpulse'
  aksServiceConnection: 'sc-aks-cloudpulse'

stages:
  - stage: BuildAndScan
    displayName: Build, Scan & Push to ACR
    jobs:
      - job: CI
        pool:
          vmImage: ubuntu-latest
        steps:
          - script: node --check app/server.js
            displayName: Syntax Check
          - script: |
              trivy fs --scanners secret --exit-code 1 .
              trivy config --severity HIGH,CRITICAL --exit-code 1 Dockerfile k8s
            displayName: Trivy Secret & IaC Scan
          - task: Docker@2
            displayName: Build Image
            inputs:
              command: build
              Dockerfile: Dockerfile
              repository: $(imageName)
              tags: $(tag)
          - script: |
              trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 $(imageName):$(tag)
              trivy image --format cyclonedx --output $(Build.ArtifactStagingDirectory)/sbom.cdx.json $(imageName):$(tag)
            displayName: Trivy Image Gate & SBOM
          - publish: $(Build.ArtifactStagingDirectory)/sbom.cdx.json
            artifact: sbom

  - stage: DeployAKS
    displayName: Deploy to AKS
    dependsOn: BuildAndScan
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: Deploy
        environment: 'production'
        pool:
          vmImage: ubuntu-latest
        strategy:
          runOnce:
            deploy:
              steps:
                - script: |
                    kubectl apply -f k8s/deployment.yaml
                    kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s || (kubectl rollout undo deployment/cloudpulse -n cloudpulse && exit 1)
                  displayName: Rollout & Verify`,
      },
      {
        filename: '.github/workflows/ci-cd.yml',
        language: 'yaml',
        description: 'Keyless GitHub Actions CI/CD workflow using AWS OIDC, Trivy SARIF upload, SBOM artifact, Terraform validate, and K8s rollout.',
        content: `name: CloudPulse CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read
  id-token: write
  security-events: write

env:
  AWS_REGION: ap-south-1
  IMAGE_NAME: cloudpulse

jobs:
  validate-build-scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      - uses: actions/setup-node@v4
        with:
          node-version: '22'
      - run: node --check app/server.js

      - uses: hashicorp/setup-terraform@v3
      - name: Validate Terraform
        run: |
          terraform -chdir=infra/terraform init -backend=false
          terraform -chdir=infra/terraform fmt -check
          terraform -chdir=infra/terraform validate

      - name: Build Docker Image
        run: docker build -t \${{ env.IMAGE_NAME }}:\${{ github.sha }} .

      - name: Trivy Image & IaC Scan
        uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: '\${{ env.IMAGE_NAME }}:\${{ github.sha }}'
          severity: 'HIGH,CRITICAL'
          ignore-unfixed: true
          exit-code: '1'
          format: 'sarif'
          output: 'trivy-results.sarif'

      - name: Upload SARIF to GitHub Security Tab
        if: always()
        uses: github/codeql-action/upload-sarif@v3
        with:
          sarif_file: 'trivy-results.sarif'

  deploy-aws-eks:
    if: github.event_name == 'push' && github.ref == 'refs/heads/main' && vars.ENABLE_AWS_DEPLOY == 'true'
    needs: validate-build-scan
    runs-on: ubuntu-latest
    environment: production
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: \${{ secrets.AWS_OIDC_ROLE_ARN }}
          aws-region: \${{ env.AWS_REGION }}
      - run: |
          aws eks update-kubeconfig --region "$AWS_REGION" --name cloudpulse-prod
          kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s || (kubectl rollout undo deployment/cloudpulse -n cloudpulse && exit 1)`,
      },
      {
        filename: 'monitoring/prometheus.yml',
        language: 'yaml',
        description: 'Prometheus scrape config targeting local CloudPulse and self-monitoring.',
        content: `global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/alert-rules.yml

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: cloudpulse
    metrics_path: /metrics
    static_configs:
      - targets: ["cloudpulse:8080"]`,
      },
      {
        filename: 'monitoring/alert-rules.yml',
        language: 'yaml',
        description: 'SLO-aligned CloudPulse alerting rules (TargetDown, HighErrorRate, HighLatencyP95).',
        content: `groups:
  - name: cloudpulse_slo
    rules:
      - alert: CloudPulseDown
        expr: up{job="cloudpulse"} == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "CloudPulse scrape target down"

      - alert: HighErrorRate
        expr: |
          100 * sum(rate(http_requests_total{status=~"5.."}[5m])) / clamp_min(sum(rate(http_requests_total[5m])), 0.001) > 5
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "CloudPulse 5xx ratio > 5%"

      - alert: HighLatencyP95
        expr: |
          histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m]))) > 0.5
        for: 3m
        labels:
          severity: warning
        annotations:
          summary: "CloudPulse p95 latency > 500ms"`,
      },
      {
        filename: 'monitoring/grafana-dashboard.json',
        language: 'json',
        description: 'Importable Grafana dashboard plotting Four Golden Signals (Traffic, Errors, Latency p95, Availability).',
        content: `{
  "title": "CloudPulse Production Overview",
  "uid": "cloudpulse-prod",
  "schemaVersion": 39,
  "refresh": "10s",
  "panels": [
    { "id": 1, "type": "stat", "title": "Service UP", "gridPos": { "h": 4, "w": 6, "x": 0, "y": 0 }, "targets": [{ "expr": "up{job=\\"cloudpulse\\"}" }] },
    { "id": 2, "type": "timeseries", "title": "Traffic (RPS)", "gridPos": { "h": 8, "w": 12, "x": 0, "y": 4 }, "targets": [{ "expr": "sum by (route) (rate(http_requests_total[1m]))" }] },
    { "id": 3, "type": "timeseries", "title": "5xx Error Ratio (%)", "gridPos": { "h": 8, "w": 12, "x": 12, "y": 4 }, "targets": [{ "expr": "100 * sum(rate(http_requests_total{status=~\\"5..\\"}[5m])) / clamp_min(sum(rate(http_requests_total[5m])), 0.001)" }] },
    { "id": 4, "type": "timeseries", "title": "Latency p95 (s)", "gridPos": { "h": 8, "w": 24, "x": 0, "y": 12 }, "targets": [{ "expr": "histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))" }] }
  ]
}`,
      },
      {
        filename: 'runbooks/troubleshooting-and-teardown.md',
        language: 'markdown',
        description: 'Production incident triage runbook and zero-cost cloud teardown checklist.',
        content: `# CloudPulse Production Troubleshooting Runbook & Teardown

## 1. Quick Incident Triage
1. **Mitigate First**: If 5xx spiked after a deploy, roll back immediately:
   \`kubectl rollout undo deployment/cloudpulse -n cloudpulse\`
2. **Pod CrashLoopBackOff**:
   \`kubectl describe pod <pod> -n cloudpulse\`
   \`kubectl logs <pod> -n cloudpulse --previous\`
3. **ImagePullBackOff**:
   - Local \`kind\`: verify \`kind load docker-image cloudpulse:local --name cloudpulse\`
   - Cloud ECR/ACR: verify IAM IRSA / AKS AcrPull role and immutable tag exists.
4. **High 5xx / Latency**:
   - Check Grafana \`CloudPulse Production Overview\` + Prometheus \`http://localhost:9090/alerts\`.
   - Filter structured JSON logs for \`"level":"error"\`.

## 2. Full Cost & Teardown Plan
1. Delete Kubernetes \`LoadBalancer\` Services & PVCs **before** \`terraform destroy\`.
2. Run \`terraform -chdir=infra/terraform destroy -auto-approve\`.
3. Delete local stack: \`docker compose down -v && kind delete cluster --name cloudpulse\`.
4. Confirm zero orphaned NAT Gateways, ALBs, EIPs, EBS volumes, or Azure Resource Groups.`,
      },
      {
        filename: 'docs/interview-presentation-guide.md',
        language: 'markdown',
        description: '5-minute STAR-method interview walkthrough script and common follow-up Q&A.',
        content: `# CloudPulse — 5-Minute Interview Presentation Guide (STAR)

## S — Situation (30s)
Legacy manual VM deployments caused configuration drift, unpatched CVEs, slow rollbacks, and zero unified observability.

## T — Task (30s)
Architect a repeatable, secure, multi-cloud DevOps platform portable across local Kubernetes (\`kind\`), AWS EKS, and Azure AKS at minimal cost.

## A — Action (2.5 min)
- **App & Container**: Built a Node.js API emitting Prometheus Counters/Histograms + JSON logs with graceful \`SIGTERM\` shutdown, packaged in a hardened multi-stage non-root Alpine image (UID 10001).
- **IaC & Hardening**: Codified VPC, ECR (immutable tags + scan-on-push), and log retention in Terraform (plus Azure ACR/AKS equivalents), and CIS SSH/sysctl hardening in Ansible.
- **CI/CD & DevSecOps**: Built equivalent GitHub Actions (keyless OIDC + SARIF), Jenkins, and Azure Pipelines workflows gating merges on SonarQube, Trivy FS/IaC/Image gates, and CycloneDX SBOMs.
- **K8s & Observability**: Deployed hardened manifests (probes, limits, HPA, dropped capabilities) monitored by Prometheus alert rules and Grafana dashboards.

## R — Result (1 min)
- ~85% smaller image, zero static cloud keys, zero-downtime rollouts with automated rollback, <5-minute local onboarding at $0 cost, and complete runbook + teardown discipline.

## Next Steps (v2 Roadmap)
ArgoCD GitOps, OpenTelemetry distributed tracing, Kyverno admission policies, and Argo Rollouts canary automation.`,
      },
    ],
    evaluationCriteria: [
      'Pre-flight checks pass: Terraform `validate`, Ansible `--syntax-check`, CI YAMLs valid, zero secrets detected by Trivy.',
      'Multi-stage non-root Alpine container passes `trivy config` and `trivy image --ignore-unfixed`.',
      'Kubernetes Deployment rolls out cleanly (2/2 Ready) inside `kind` and executes successful rollback drill.',
      'Prometheus scrapes `/metrics` cleanly and Grafana renders live RED signals.',
      'Clean teardown executed and 5-minute STAR walkthrough rehearsed.',
    ],
  },
  assessment: {
    dayNumber: 15,
    passingScore: 75,
    mcqs: [
      {
        id: 'd15-mcq-1',
        topic: 'Architecture',
        question: 'In CloudPulse, which tool is responsible for provisioning the VPC, ECR repository, and CloudWatch Log Group?',
        options: ['Ansible', 'Terraform', 'Grafana', 'SonarQube'],
        correctIndex: 1,
        explanation: 'Terraform declaratively manages stateful cloud infrastructure.',
      },
      {
        id: 'd15-mcq-2',
        topic: 'Architecture',
        question: 'Which tool is best suited for hardening SSH and `sysctl` on Linux Jenkins agents and bastion hosts?',
        options: ['Docker', 'Ansible', 'Prometheus', 'HPA'],
        correctIndex: 1,
        explanation: 'Ansible automates agentless OS-level configuration management and hardening.',
      },
      {
        id: 'd15-mcq-3',
        topic: 'Docker',
        question: 'Why does the CloudPulse Dockerfile use numeric `USER 10001` instead of only a username?',
        options: [
          'Alpine forbids usernames',
          'Kubernetes `runAsNonRoot: true` requires a numeric UID to verify non-root execution before starting the container',
          'Faster DNS lookup',
          'Required by npm',
        ],
        correctIndex: 1,
        explanation: 'Without a numeric UID, kubelet rejects pods with `CreateContainerConfigError` when `runAsNonRoot: true` is enforced.',
      },
      {
        id: 'd15-mcq-4',
        topic: 'Docker',
        question: 'Why use `CMD ["node", "server.js"]` (exec form) instead of shell form?',
        options: [
          'So Node runs as PID 1 and receives `SIGTERM` for graceful connection draining during rollouts',
          'To run as root automatically',
          'To skip HEALTHCHECK',
          'To enable SSH inside the container',
        ],
        correctIndex: 0,
        explanation: 'Shell wrappers swallow `SIGTERM`, causing abrupt `SIGKILL` termination and dropped requests.',
      },
      {
        id: 'd15-mcq-5',
        topic: 'ECR / ACR',
        question: 'Why is `image_tag_mutability = "IMMUTABLE"` recommended on production registries?',
        options: [
          'Reduces image size by 50%',
          'Prevents overwriting released tags like `v1.2.3` or Git SHAs, guaranteeing reproducible rollbacks and audits',
          'Disables image scanning',
          'Allows anonymous pushes',
        ],
        correctIndex: 1,
        explanation: 'Immutable tags ensure a deployed version always resolves to the exact scanned artifact.',
      },
      {
        id: 'd15-mcq-6',
        topic: 'Kubernetes',
        question: 'What does `rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }` guarantee during a deployment?',
        options: [
          'All old pods are deleted first',
          'At least 100% desired healthy replicas stay available throughout the rollout',
          'HPA is disabled permanently',
          'CPU limits double',
        ],
        correctIndex: 1,
        explanation: 'New pods must pass `readinessProbe` before any old pod is terminated.',
      },
      {
        id: 'd15-mcq-7',
        topic: 'Kubernetes',
        question: 'What is the difference between `readinessProbe` and `livenessProbe`?',
        options: [
          'Readiness deletes the pod; liveness edits the Service',
          'Readiness controls Service traffic routing; liveness restarts a deadlocked container',
          'They are identical aliases',
          'Liveness runs only on Windows nodes',
        ],
        correctIndex: 1,
        explanation: 'Separating probes avoids restart loops during transient dependency slowness while pulling unready pods out of rotation.',
      },
      {
        id: 'd15-mcq-8',
        topic: 'Kubernetes',
        question: 'Why do production pod specs include `automountServiceAccountToken: false` when the app doesn’t call the Kubernetes API?',
        options: [
          'Speeds up HTTP JSON serialization',
          'Minimizes blast radius if the container is compromised (no API token mounted inside the pod)',
          'Enables Ingress TLS',
          'Required by Prometheus',
        ],
        correctIndex: 1,
        explanation: 'Follows least privilege by eliminating unnecessary Kubernetes API credentials.',
      },
      {
        id: 'd15-mcq-9',
        topic: 'CI/CD',
        question: 'Which command checks whether a Kubernetes rollout succeeded and rolls back immediately if it fails?',
        options: [
          '`kubectl get nodes`',
          '`kubectl rollout status ... --timeout=120s || kubectl rollout undo ...`',
          '`kubectl delete namespace`',
          '`docker system prune`',
        ],
        correctIndex: 1,
        explanation: 'Standard automated CD safety gate used in CloudPulse’s GitHub Actions, Jenkins, and Azure Pipelines.',
      },
      {
        id: 'd15-mcq-10',
        topic: 'CI/CD',
        question: 'Which GitHub Actions permission enables keyless OIDC authentication to AWS/Azure?',
        options: ['`packages: read`', '`id-token: write`', '`issues: write`', '`pages: write`'],
        correctIndex: 1,
        explanation: '`id-token: write` lets the runner mint a short-lived signed OIDC JWT.',
      },
      {
        id: 'd15-mcq-11',
        topic: 'CI/CD',
        question: 'In Jenkins, which block ensures temporary Docker images and workspace files are cleaned even when a stage fails?',
        options: ['`post { always { ... } }`', '`when { branch "dev" }`', '`parameters {}`', '`options {}`'],
        correctIndex: 0,
        explanation: '`post { always }` executes reliably regardless of build outcome.',
      },
      {
        id: 'd15-mcq-12',
        topic: 'CI/CD',
        question: 'In Azure Pipelines, what enables manual approval gates before deploying to production AKS?',
        options: ['`trigger: none`', 'Azure DevOps `environment: production` with Approvals & Checks', 'A Bash `sleep 600`', 'ACR Basic SKU'],
        correctIndex: 1,
        explanation: 'Environments enforce human approvals, branch controls, and audit trails cleanly.',
      },
      {
        id: 'd15-mcq-13',
        topic: 'DevSecOps',
        question: 'Why does CloudPulse run Trivy scanning *before* `docker push`?',
        options: [
          'To make `docker push` compress better',
          'So vulnerable container images never enter the ECR/ACR registry or Kubernetes clusters',
          'Because ECR blocks Trivy after push',
          'To delete Dockerfile comments',
        ],
        correctIndex: 1,
        explanation: 'Shift-left gating blocks bad artifacts early before downstream distribution.',
      },
      {
        id: 'd15-mcq-14',
        topic: 'DevSecOps',
        question: 'What report format lets Trivy vulnerabilities appear directly inside GitHub’s Security Code Scanning tab?',
        options: ['SARIF', 'YAML', 'CSV', 'PNG'],
        correctIndex: 0,
        explanation: 'GitHub Code Scanning natively ingests SARIF reports via `upload-sarif`.',
      },
      {
        id: 'd15-mcq-15',
        topic: 'Observability',
        question: 'Which Prometheus metric type in `app/server.js` enables calculating p95 request latency?',
        options: ['Counter', 'Gauge', 'Histogram', 'Info string'],
        correctIndex: 2,
        explanation: 'Histogram buckets (`_bucket{le="..."}`) allow `histogram_quantile(0.95, ...)` computation in PromQL.',
      },
      {
        id: 'd15-mcq-16',
        topic: 'Cost Governance',
        question: 'Which AWS resource silently bills ~$32/month even with zero running EC2 instances if left behind?',
        options: ['IAM Role', 'NAT Gateway', 'Security Group', 'VPC Route Table'],
        correctIndex: 1,
        explanation: 'NAT Gateways charge hourly plus per-GB processed even when idle—always audit after teardown.',
      },
      {
        id: 'd15-mcq-17',
        topic: 'Teardown',
        question: 'What must be deleted BEFORE running `terraform destroy` on a cloud Kubernetes cluster?',
        options: [
          'GitHub README.md',
          'Kubernetes `LoadBalancer` Services, Ingresses, and dynamically provisioned PVCs',
          'Local `.gitignore`',
          'Prometheus alert rules',
        ],
        correctIndex: 1,
        explanation: 'Cloud-controller-created resources live outside Terraform state and block subnet/VPC deletion if orphaned.',
      },
      {
        id: 'd15-mcq-18',
        topic: 'Local Lab',
        question: 'Which command loads a locally built Docker image straight into a `kind` Kubernetes cluster without a registry?',
        options: ['`kind push`', '`kind load docker-image cloudpulse:local --name cloudpulse`', '`kubectl import`', '`docker swarm init`'],
        correctIndex: 1,
        explanation: '`kind load docker-image` copies the image into the cluster’s containerd store immediately.',
      },
      {
        id: 'd15-mcq-19',
        topic: 'Kubernetes',
        question: 'Which field is required on containers before a CPU-based HorizontalPodAutoscaler (HPA) can calculate utilization %?',
        options: ['`resources.requests.cpu`', '`nodeName`', '`hostNetwork: true`', '`restartPolicy: Never`'],
        correctIndex: 0,
        explanation: 'HPA calculates utilization percentage relative to requested CPU (`current / request`).',
      },
      {
        id: 'd15-mcq-20',
        topic: 'Interview',
        question: 'What does the STAR interview framework stand for?',
        options: [
          'Scale, Terraform, Ansible, Rollback',
          'Situation, Task, Action, Result',
          'Security, Testing, Alerts, Resilience',
          'Staging, Tagging, Apply, Release',
        ],
        correctIndex: 1,
        explanation: 'STAR structures engineering stories cleanly around context, ownership, execution, and measurable outcomes.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd15-tq-1',
        topic: 'End-to-End Flow',
        question: 'Trace a single code commit on `main` through CloudPulse from Git push to Grafana visualization.',
        modelAnswer: 'Git push → CI pipeline (GitHub Actions OIDC / Jenkins / Azure Pipelines) runs syntax/unit tests, SonarQube SAST Quality Gate, Terraform validate + Ansible syntax-check, Trivy secret & IaC scans → builds multi-stage non-root Alpine image tagged with Git SHA → Trivy image CVE gate + CycloneDX SBOM export → pushes immutable digest to ECR/ACR → updates K8s Deployment (`maxUnavailable: 0`) → `rollout status` verifies `/readyz` (auto `rollout undo` on failure) → Prometheus scrapes `/metrics` → Grafana plots RED golden signals & evaluates SLO alert rules.',
        keyPoints: ['Security gates pre-push', 'Immutable SHA tag', 'Zero-downtime rollout + auto-rollback', 'Prometheus + Grafana closed loop'],
      },
      {
        id: 'd15-tq-2',
        topic: 'Multi-Cloud',
        question: 'Map every AWS service in CloudPulse to its exact Azure equivalent.',
        modelAnswer: 'VPC ⇄ VNet · ECR ⇄ ACR · EKS ⇄ AKS · IAM/IRSA/OIDC ⇄ Entra ID Workload Identity / Federated Credentials · AWS Secrets Manager ⇄ Azure Key Vault · ALB Ingress ⇄ Application Gateway / NGINX Ingress · CloudWatch Logs/Alarms ⇄ Azure Monitor / Log Analytics (KQL) · Amazon Managed Prometheus/Grafana ⇄ Azure Monitor Managed Prometheus / Managed Grafana.',
        keyPoints: ['Networking', 'Registry & K8s', 'Identity & Secrets', 'Observability'],
      },
      {
        id: 'd15-tq-3',
        topic: 'Zero-Downtime',
        question: 'Name all 4 mechanisms working together in CloudPulse to guarantee zero dropped requests during deployments.',
        modelAnswer: '1) RollingUpdate strategy (`maxSurge: 1, maxUnavailable: 0`), 2) `readinessProbe` (`/readyz`) blocking traffic until pod initialization finishes, 3) Exec-form `CMD ["node", "server.js"]` delivering `SIGTERM` directly to PID 1, and 4) Graceful shutdown handler flipping `ready=false` and closing active connections cleanly before exit.',
        keyPoints: ['RollingUpdate params', '`readinessProbe`', 'Exec-form PID 1', '`SIGTERM` drain'],
      },
      {
        id: 'd15-tq-4',
        topic: 'Kubernetes Security',
        question: 'What pod hardening controls are enabled in `k8s/deployment.yaml` and why does each matter?',
        modelAnswer: '`automountServiceAccountToken: false` (no unnecessary API credentials), `runAsNonRoot: true` with numeric UID `10001` (blocks root escapes), `allowPrivilegeEscalation: false` (blocks setuid escalation), `readOnlyRootFilesystem: true` (prevents runtime tampering/malware writes), `capabilities: { drop: ["ALL"] }` (removes raw kernel privileges), and explicit CPU/RAM limits (stops noisy-neighbor exhaustion).',
        keyPoints: ['Non-root UID 10001', 'Read-only root FS', 'Drop ALL caps', 'No automount token'],
      },
      {
        id: 'd15-tq-5',
        topic: 'CI/CD Tradeoffs',
        question: 'When would you recommend GitHub Actions vs Jenkins vs Azure Pipelines to a CTO?',
        modelAnswer: 'GitHub Actions for GitHub-centered teams wanting zero controller ops, native OIDC, and SARIF security tab. Jenkins for heavily customized hybrid/on-prem enterprises needing Groovy shared libraries and willing to manage controller patching/backups. Azure Pipelines for Microsoft/Azure-centric orgs leveraging Entra ID, ACR/AKS Service Connections, ADO Environments, and Azure Boards.',
        keyPoints: ['Ops overhead', 'Ecosystem fit', 'Auth/approvals'],
      },
      {
        id: 'd15-tq-6',
        topic: 'Terraform Production',
        question: 'Why are the S3 backend and DynamoDB lock table commented out in local CloudPulse, and why are they mandatory for real teams?',
        modelAnswer: 'Commenting them out lets learners validate HCL offline at $0 with `terraform init -backend=false`. For real teams, remote encrypted S3 state (with versioning) shares the single source of truth across CI and engineers, while DynamoDB state locking prevents two simultaneous `terraform apply` runs from corrupting infrastructure.',
        keyPoints: ['Local zero-cost offline validation', 'Remote encrypted state', 'State locking prevents corruption'],
      },
      {
        id: 'd15-tq-7',
        topic: 'Supply Chain',
        question: 'How does CloudPulse protect the software supply chain from source commit to runtime container?',
        modelAnswer: 'Secret scanning stops credential leaks at commit time, SonarQube catches vulnerable code patterns, Trivy `config` catches IaC/Dockerfile/K8s misconfigurations, Trivy `image` blocks fixable HIGH/CRITICAL CVEs pre-push, CycloneDX SBOM enables rapid zero-day inventory queries, immutable ECR tags prevent tampering, and continuous registry scanning detects newly disclosed CVEs post-deploy.',
        keyPoints: ['Secret/SAST/IaC/Image gates', 'CycloneDX SBOM', 'Immutable tags & continuous scan'],
      },
      {
        id: 'd15-tq-8',
        topic: 'FinOps',
        question: 'Give 5 concrete FinOps cost-control practices applied or recommended in CloudPulse.',
        modelAnswer: '1) $5 billing budget alerts upfront, 2) ECR lifecycle policy keeping only last 15 images, 3) CloudWatch log retention capped at 14 days (never infinite), 4) Right-sized K8s resource requests + HPA scale-down, 5) Complete `LoadBalancer` + `terraform destroy` teardown checklists auditing NAT Gateways and EIPs.',
        keyPoints: ['ECR lifecycle', 'Log retention cap', 'Budget alerts & right-sizing', 'Zero-orphan teardown'],
      },
      {
        id: 'd15-tq-9',
        topic: 'Observability',
        question: 'Explain why CloudPulse exports both structured JSON stdout logs AND Prometheus `/metrics`.',
        modelAnswer: 'Metrics are lightweight, low-cardinality numeric aggregates ideal for real-time dashboards, p95 histograms, and SLO alerting (`HighErrorRate`, `HighLatencyP95`). Structured JSON logs provide high-cardinality diagnostic context (`route`, `latency_ms`, `error`) searchable in Loki, CloudWatch Logs Insights, or Azure KQL during outage forensics.',
        keyPoints: ['Metrics = aggregates & alerts', 'JSON logs = high-cardinality context', 'Complementary signals'],
      },
      {
        id: 'd15-tq-10',
        topic: 'v2 Roadmap',
        question: 'What 3 enterprise enhancements would you prioritize next on CloudPulse v2?',
        modelAnswer: '1) ArgoCD GitOps for continuous Kubernetes drift reconciliation, 2) OpenTelemetry distributed tracing (Tempo/Jaeger) unified with Prometheus and Loki in Grafana, and 3) External Secrets Operator integrating AWS Secrets Manager / Azure Key Vault / HashiCorp Vault plus Kyverno admission policies.',
        keyPoints: ['GitOps (ArgoCD)', 'OpenTelemetry tracing', 'External Secrets & Policy-as-Code'],
      },
    ],
    commandTasks: [
      {
        id: 'd15-cmd-1',
        topic: 'Terraform Offline',
        prompt: 'Initialize Terraform inside `infra/terraform` without connecting to a remote backend.',
        expectedCommand: 'terraform -chdir=infra/terraform init -backend=false',
        acceptedPatterns: ['terraform -chdir=infra/terraform init -backend=false'],
        explanation: 'Downloads providers/schemas locally for offline `terraform validate` in CI or zero-cost labs.',
        hint: 'Use `-chdir=infra/terraform init -backend=false`.',
      },
      {
        id: 'd15-cmd-2',
        topic: 'kind Load',
        prompt: 'Load the local Docker image `cloudpulse:local` into the `kind` cluster named `cloudpulse`.',
        expectedCommand: 'kind load docker-image cloudpulse:local --name cloudpulse',
        acceptedPatterns: ['kind load docker-image cloudpulse:local --name cloudpulse'],
        explanation: 'Imports local container images directly into `kind` without pushing to a remote registry.',
        hint: 'Use `kind load docker-image`.',
      },
      {
        id: 'd15-cmd-3',
        topic: 'Rollback',
        prompt: 'Immediately roll back the `cloudpulse` Deployment in namespace `cloudpulse` to the previous revision.',
        expectedCommand: 'kubectl rollout undo deployment/cloudpulse -n cloudpulse',
        acceptedPatterns: ['kubectl rollout undo (deployment|deploy)/cloudpulse (-n|--namespace) cloudpulse', 'kubectl rollout undo (-n|--namespace) cloudpulse (deployment|deploy)/cloudpulse'],
        explanation: 'Fastest production mitigation command when a bad release spikes 5xx errors.',
        hint: 'Use `kubectl rollout undo`.',
      },
      {
        id: 'd15-cmd-4',
        topic: 'Cloud Cleanup',
        prompt: 'Destroy all Terraform-managed infrastructure defined in `infra/terraform`.',
        expectedCommand: 'terraform -chdir=infra/terraform destroy -auto-approve',
        acceptedPatterns: ['terraform -chdir=infra/terraform destroy.*'],
        explanation: 'Removes cloud resources cleanly to stop ongoing billing charges.',
        hint: 'Use `terraform -chdir=infra/terraform destroy -auto-approve`.',
      },
      {
        id: 'd15-cmd-5',
        topic: 'Local Cleanup',
        prompt: 'Delete the local `kind` Kubernetes cluster named `cloudpulse`.',
        expectedCommand: 'kind delete cluster --name cloudpulse',
        acceptedPatterns: ['kind delete cluster --name cloudpulse'],
        explanation: 'Reclaims WSL2 RAM and CPU cleanly after capstone demos.',
        hint: 'Use `kind delete cluster --name cloudpulse`.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd15-tr-1',
        topic: 'Kubernetes Rollout',
        symptom: 'CI pipeline times out on `kubectl rollout status deployment/cloudpulse -n cloudpulse` and triggers rollback.',
        question: 'How do you inspect what prevented the new pod from becoming Ready?',
        rootCause: 'Failing `/readyz` probe, missing env var/secret, `runAsNonRoot` UID error, or `ImagePullBackOff`.',
        resolutionSteps: [
          'Run `kubectl get pods -n cloudpulse` to identify the unhealthy pod status.',
          'Run `kubectl describe pod <new-pod> -n cloudpulse` to read probe/pull Events.',
          'Run `kubectl logs <new-pod> -n cloudpulse` (and `--previous` if restarted) to inspect JSON error logs.',
        ],
      },
      {
        id: 'd15-tr-2',
        topic: 'Terraform Destroy Hang',
        symptom: '`terraform destroy` hangs for 15 minutes trying to delete the VPC and fails with `DependencyViolation`.',
        question: 'What is blocking deletion and how do you fix it?',
        rootCause: 'An orphaned Kubernetes-created AWS ALB/ELB, ENI, or security group still references the VPC/subnet.',
        resolutionSteps: [
          'Delete Kubernetes Ingress and `LoadBalancer` Services first (`kubectl delete svc,ingress ...`).',
          'Check AWS Console EC2 → Load Balancers & Network Interfaces filtering by the VPC ID.',
          'Remove leftover controller resources, then re-run `terraform destroy`.',
        ],
      },
      {
        id: 'd15-tr-3',
        topic: 'kind Local Image',
        symptom: 'Pods in `kind` show `ErrImagePull` trying to pull `cloudpulse:local` from Docker Hub.',
        question: 'Why did `kind` try Docker Hub instead of using the image you built?',
        rootCause: 'Either `kind load docker-image` was skipped, tag mismatched, or `imagePullPolicy` was set to `Always`.',
        resolutionSteps: [
          'Verify tag exists via `docker images cloudpulse:local`.',
          'Run `kind load docker-image cloudpulse:local --name cloudpulse`.',
          'Confirm `imagePullPolicy: IfNotPresent` in `k8s/deployment.yaml` and reapply.',
        ],
      },
      {
        id: 'd15-tr-4',
        topic: 'Read-Only FS Crash',
        symptom: 'A new logging library crashes the CloudPulse container with `EROFS: read-only file system`.',
        question: 'How do you fix this without weakening `readOnlyRootFilesystem: true`?',
        rootCause: 'App attempted to write temp/log files inside the container root filesystem.',
        resolutionSteps: [
          'Configure the app to emit logs strictly to stdout/stderr (twelve-factor app best practice).',
          'If a library strictly requires a temp dir (e.g., `/tmp`), mount a bounded `emptyDir` volume only at `/tmp`.',
        ],
      },
      {
        id: 'd15-tr-5',
        topic: 'Surprise Billing',
        symptom: 'Two weeks after finishing a cloud lab, AWS bills you $22 even though you stopped EC2 instances.',
        question: 'Where do you hunt down the hidden charge?',
        rootCause: 'Stopped EC2 instances still bill for attached EBS volumes, idle NAT Gateways, unassociated Elastic IPs, and ALBs.',
        resolutionSteps: [
          'Open AWS Cost Explorer grouped by **Service** and **Usage Type**.',
          'Terminate/delete NAT Gateways, ALBs, orphaned EBS snapshots/volumes, and release unused Elastic IPs.',
          'Verify active budget alerts are set to $5/month.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd15-sc-1',
        topic: 'Production Outage',
        title: 'Bad Release Hits Checkout API — Zero-Downtime Recovery Under Pressure',
        scenario: 'Two minutes after a Friday deployment, Grafana alerts `HighErrorRate` (34% 5xx) and `HighLatencyP95` (1.8s).',
        question: 'Walk the interviewer through your exact first 10 minutes as on-call SRE.',
        modelSolution: 'Acknowledge alert → open CloudPulse runbook → correlate spike timestamp with latest deployment → execute immediate `kubectl rollout undo deployment/cloudpulse -n cloudpulse` (restore customers first!) → confirm Grafana 5xx returns below 1% & `up == 1` → post clear incident update → capture failing revision JSON logs from Loki/CloudWatch for offline root cause → schedule blameless postmortem adding canary traffic shifting & synthetic smoke tests to CI/CD.',
        tradeoffs: ['Rollback restores availability in seconds', 'Requires immutable image tags and backward-compatible DB migrations', 'Deep root-cause analysis waits safely until outage ends'],
      },
      {
        id: 'd15-sc-2',
        topic: 'Cloud Migration',
        title: 'Executive Mandate: Mirror AWS CloudPulse Stack onto Azure in 2 Weeks',
        scenario: 'A major enterprise customer requires hosting CloudPulse inside Azure (`centralindia`) instead of AWS for data residency.',
        question: 'Which components stay 100% unchanged and which components swap cleanly?',
        modelSolution: '100% UNCHANGED: `app/server.js`, multi-stage `Dockerfile`, Trivy/SonarQube gates, `k8s/deployment.yaml` (standard OCI + K8s APIs), Prometheus/Grafana dashboards, and Ansible Linux hardening roles. CLEAN SWAPS: Terraform AWS module (`VPC/ECR/EKS`) → Azure module (`VNet/ACR/AKS`), AWS OIDC → Azure Workload Identity, Secrets Manager → Azure Key Vault, CloudWatch → Azure Monitor Log Analytics, GitHub Actions AWS step → Azure Pipelines / `azure/login` OIDC.',
        tradeoffs: ['~80% codebase reuse thanks to containers, Kubernetes & Prometheus', 'IAM/Ingress annotations still require cloud-specific adapters', 'Team must maintain clear abstraction boundaries'],
      },
      {
        id: 'd15-sc-3',
        topic: 'Portfolio Deep Dive',
        title: 'Live Whiteboard Round: Defend One Tradeoff in CloudPulse',
        scenario: 'A principal engineer asks: "Why didn’t you install Jenkins AND ArgoCD AND Vault AND ELK directly on your `kind` demo?"',
        question: 'Answer with senior engineering pragmatism.',
        modelSolution: 'Explain conscious engineering tradeoffs around **complexity, memory budget (16 GB), cost, and MVP scope**: every component should earn its operational cost. For CloudPulse v1, Docker Compose Prometheus/Grafana + `kind` + GitHub Actions OIDC + Trivy/SBOM proves the entire end-to-end delivery and observability loop cleanly at $0 with low ops overhead. Adding Jenkins, Vault, ELK, or ArgoCD brings real operational overhead—justified as teams scale into v2 requirements like GitOps multi-cluster drift sync or dynamic database leases.',
        tradeoffs: ['Shows senior judgment over resume-driven development', 'Matches right tool complexity to real team size and constraints', 'Still demonstrates readiness for enterprise v2 architecture'],
      },
    ],
    miniProject: {
      title: 'Publish & Polish Your CloudPulse Portfolio Showcase',
      prompt: 'Customize CloudPulse with your own app domain name (e.g., an orders, URL-shortener, or status API), commit screenshots of Grafana + Trivy + `kubectl get all` into `docs/screenshots/`, push to GitHub, and write a concise `README.md` resume bullet summary.',
      requirements: [
        'Clean GitHub repo passing `trivy fs --scanners secret .` with zero leaks.',
        'Accurate ASCII architecture diagram + local 5-minute quickstart commands in `README.md`.',
        '3 quantified resume bullet points derived from your real measured metrics (image size, build time, CVE reduction).',
      ],
      acceptanceCriteria: [
        'Repository renders cleanly on GitHub with working links to Terraform, Ansible, K8s, CI/CD, and runbooks.',
        'All local demo resources torn down cleanly after taking screenshots.',
      ],
      estimatedMinutes: 45,
    },
  },
  interviews: [
    {
      id: 'd15-int-1',
      dayNumber: 15,
      category: 'Beginner',
      topic: 'Capstone Overview',
      question: 'Give me a 60-second overview of your CloudPulse DevOps capstone project.',
      modelAnswer: 'CloudPulse is an end-to-end, production-style cloud-native platform demonstrating the full SDLC from commit to monitoring. I built a hardened non-root Alpine Node.js API emitting Prometheus metrics and JSON logs, wrote Terraform for AWS VPC/ECR/EKS (plus Azure equivalents) and Ansible for Linux hardening, implemented equivalent CI/CD pipelines across GitHub Actions, Jenkins, and Azure Pipelines with Trivy and SonarQube gates, deployed hardened Kubernetes manifests with probes and HPA, and monitored everything with Prometheus and Grafana—all validated locally at $0 with complete troubleshooting and teardown runbooks.',
      keyTerms: ['end-to-end SDLC', 'Terraform', 'Ansible', 'Kubernetes', 'DevSecOps', 'Prometheus/Grafana'],
      followUpQuestion: 'Which single part did you find most interesting to build?',
      followUpAnswer: 'Pick one concrete technical layer you genuinely implemented (e.g., zero-downtime `SIGTERM` draining + readiness probes, or wiring Trivy SARIF + SBOM generation pre-push) and share one real bug you resolved while testing it.',
    },
    {
      id: 'd15-int-2',
      dayNumber: 15,
      category: 'Intermediate',
      topic: 'Multi-Cloud Strategy',
      question: 'How would you move CloudPulse from AWS EKS to Azure AKS with minimal rework?',
      modelAnswer: 'Because the app, Dockerfile, Trivy/SonarQube gates, Kubernetes manifests, and Prometheus/Grafana dashboards rely strictly on open standards (OCI, K8s, PromQL), ~80% of the repo stays unchanged. I swap the Terraform provider layer (`VPC/ECR/EKS` → `VNet/ACR/AKS`), replace AWS OIDC/IRSA with Azure Workload Identity, map Secrets Manager to Azure Key Vault, and point Fluent Bit logs to Azure Monitor Log Analytics.',
      keyTerms: ['OCI portability', 'Terraform swap', 'Workload Identity', 'ACR/AKS', 'Key Vault'],
      followUpQuestion: 'What subtle Kubernetes details still differ between EKS and AKS?',
      followUpAnswer: 'Ingress controller annotations (AWS ALB vs Azure App Gateway), StorageClass drivers (`ebs.csi.aws.com` vs `disk.csi.azure.com`), and pod identity annotations.',
    },
    {
      id: 'd15-int-3',
      dayNumber: 15,
      category: 'Advanced',
      topic: 'Production Design Tradeoffs',
      question: 'Defend why you designed CloudPulse with Git SHA tags, multi-stage Alpine images, and pull-based Prometheus instead of `:latest`, Ubuntu base images, and custom polling scripts.',
      modelAnswer: 'Immutable Git SHA tags make deployments reproducible, auditable, and safely reversible. Multi-stage Alpine builds cut image size by ~85%, speed up pod autoscaling pulls, and eliminate unnecessary CVEs. Pull-based Prometheus gives instant `up == 0` liveness detection, multi-dimensional slicing, and histogram percentiles without coupling apps to monitoring topology.',
      keyTerms: ['immutability', 'attack surface', 'pull-based observability', 'RED signals', 'reproducibility'],
      followUpQuestion: 'How do you handle a vulnerability discovered in an immutable image already running in production?',
      followUpAnswer: 'Continuous registry scanning (ECR/ACR) + CycloneDX SBOM search identify every running impacted digest immediately, trigger a base-image rebuild through CI/CD with Trivy gating, and roll out the newly patched immutable SHA cleanly.',
    },
    {
      id: 'd15-int-4',
      dayNumber: 15,
      category: 'Scenario',
      topic: 'STAR Behavioral Story',
      question: 'Tell me about a time you automated away manual deployment risks and improved reliability (STAR format).',
      modelAnswer: 'Situation: Manual VM deploys produced drift, slow rollbacks, and unpatched dependencies. Task: Build a repeatable, zero-downtime, security-gated platform (`CloudPulse`). Action: Codified infrastructure in Terraform and OS hardening in Ansible, gated CI/CD (GitHub Actions OIDC, Jenkins, Azure Pipelines) with SonarQube and Trivy + SBOM exports, added Kubernetes probes/HPA/graceful `SIGTERM` shutdown, and wired Prometheus/Grafana alerts. Result: ~85% smaller images, blocked CRITICAL/HIGH fixable CVEs pre-push, zero-downtime rollouts with automated rollback, and <5-minute repeatable environment bootstrap.',
      keyTerms: ['STAR method', 'quantified impact', 'automation', 'zero-downtime', 'shift-left'],
      followUpQuestion: 'How did you measure success beyond deployment speed?',
      followUpAnswer: 'Deployment failure rate, MTTR (rollback time <60s), CVE counts blocked before reaching registries, SLO error budget burn, and onboarding time for new engineers.',
    },
    {
      id: 'd15-int-5',
      dayNumber: 15,
      category: 'Troubleshooting',
      topic: 'End-to-End Outage Triage',
      question: 'Users report intermittent HTTP 502 errors strictly during CloudPulse Kubernetes rolling updates. What are the top 3 causes and fixes?',
      modelAnswer: '1) App exits immediately on `SIGTERM` before finishing in-flight requests—fix by using exec-form `CMD` and graceful shutdown (`server.close()`). 2) Traffic hits new pods before app startup completes—fix by tuning `readinessProbe` (`/readyz`). 3) Load balancer takes 2–3 seconds to remove terminating pod endpoints while app already closed socket—fix by adding a short `preStop: { exec: { command: ["sleep", "5"] } }` hook.',
      keyTerms: ['HTTP 502', 'SIGTERM', 'readinessProbe', 'preStop hook', 'endpoint draining'],
      followUpQuestion: 'Why does `preStop: sleep 5` eliminate race conditions during pod termination?',
      followUpAnswer: 'Kubernetes updates kube-proxy/Ingress endpoints asynchronously in parallel with sending `SIGTERM`. Sleeping briefly keeps the container listening for those few seconds while draining finishes propagating.',
    },
    {
      id: 'd15-int-6',
      dayNumber: 15,
      category: 'Command',
      topic: 'Capstone Emergency Commands',
      question: 'Recite the exact 4 CLI commands you run to: (1) check rollout health, (2) roll back, (3) read previous crashed pod logs, and (4) tear down a local `kind` cluster.',
      modelAnswer: '1) `kubectl rollout status deployment/cloudpulse -n cloudpulse --timeout=120s`, 2) `kubectl rollout undo deployment/cloudpulse -n cloudpulse`, 3) `kubectl logs <pod> -n cloudpulse --previous`, 4) `kind delete cluster --name cloudpulse`.',
      keyTerms: ['rollout status', 'rollout undo', '--previous', 'kind delete'],
      followUpQuestion: 'What flag checks rollback history before choosing a specific revision?',
      followUpAnswer: '`kubectl rollout history deployment/cloudpulse -n cloudpulse` (then pass `--to-revision=<N>`).',
    },
    {
      id: 'd15-int-7',
      dayNumber: 15,
      category: 'Incident',
      topic: 'Multi-Layer Failure Postmortem',
      question: 'Walk through a P1 scenario where a Terraform apply deleted the wrong log group AND a bad deploy simultaneously broke the API. How do you stabilize and prevent recurrence?',
      modelAnswer: '1) Stabilize API immediately via `kubectl rollout undo` and communicate incident status. 2) Restore infrastructure via Terraform (`prevent_destroy = true` prevents critical resource deletion going forward, and check versioned remote S3 state / backups). 3) Run a blameless postmortem enforcing: separate IAM plan vs apply roles, mandatory PR review + `terraform plan` comment on PRs, `lifecycle { prevent_destroy = true }` on stateful resources, automated smoke tests, and regular DR drills.',
      keyTerms: ['mitigate first', 'prevent_destroy', 'versioned remote state', 'separation of duties', 'blameless postmortem'],
      followUpQuestion: 'Why should developers never have `terraform apply` rights directly from their laptops in production?',
      followUpAnswer: 'Local applies bypass PR peer review, skip automated policy/Trivy checks, risk state lock conflicts, and remove audit traceability. Production applies must execute strictly through gated CI/CD pipelines.',
    },
  ],
  resources: [
    {
      title: 'Kubernetes Official Documentation',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/home/',
      description: 'Reference for Deployments, probes, HPA, securityContext, Services, Ingress, and rolling updates.',
      technology: 'Kubernetes',
    },
    {
      title: 'Terraform Official Documentation',
      type: 'Official Docs',
      url: 'https://developer.hashicorp.com/terraform/docs',
      description: 'Complete reference for HCL, AWS/Azure providers, remote state backends, locking, and lifecycle rules.',
      technology: 'Terraform',
    },
    {
      title: 'GitHub Actions Official Documentation',
      type: 'Official Docs',
      url: 'https://docs.github.com/en/actions',
      description: 'Workflow syntax, OIDC cloud federation, environments, caching, and SARIF code scanning uploads.',
      technology: 'CI/CD',
    },
    {
      title: 'Jenkins Pipeline Official Documentation',
      type: 'Official Docs',
      url: 'https://www.jenkins.io/doc/book/pipeline/',
      description: 'Declarative `Jenkinsfile` syntax, credentials binding, post actions, and shared libraries.',
      technology: 'Jenkins',
    },
    {
      title: 'Azure Pipelines Official Documentation',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/devops/pipelines/',
      description: 'Multi-stage YAML pipelines, ACR/AKS deployments, Workload Identity service connections, and approvals.',
      technology: 'Azure',
    },
    {
      title: 'kind (Kubernetes in Docker) Official Docs',
      type: 'Official Docs',
      url: 'https://kind.sigs.k8s.io/docs/user/quick-start/',
      description: 'Running local Kubernetes clusters inside Docker/WSL2 for $0 capstone simulation and CI testing.',
      technology: 'Kubernetes',
    },
  ],
};
