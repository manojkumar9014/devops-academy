import type { DayCurriculum } from '../../../../shared/types.js';

export const day14: DayCurriculum = {
  dayNumber: 14,
  slug: 'devsecops-and-monitoring',
  title: 'DevSecOps and Monitoring',
  subtitle: 'Shift-left security, IAM/OIDC, Secrets, Trivy, SonarQube, OWASP ZAP, Prometheus, Grafana, CloudWatch, Azure Monitor & SLO alerting',
  phase: 'Phase 5 · Security, Observability & SRE Practices',
  estimatedHours: 6,
  difficulty: 'Intermediate–Advanced',
  skills: ['DevSecOps', 'Monitoring', 'Docker', 'AWS', 'Azure', 'CI/CD', 'Linux'],
  overview:
    'Shipping fast without security or visibility simply deploys outages and vulnerabilities faster. Day 14 embeds shift-left security and full-stack observability across your entire delivery lifecycle. You will master IAM least privilege, OIDC federation, secrets management (AWS Secrets Manager, Azure Key Vault, HashiCorp Vault, SOPS), vulnerability scanning with Trivy (container images, filesystems, IaC, SBOM), SAST with SonarQube quality gates, DAST with OWASP ZAP, metrics/PromQL/Alertmanager with Prometheus, dashboards with Grafana, cloud monitoring (CloudWatch & Azure Monitor), centralized logging (ELK/Loki/Fluent Bit), SLI/SLO error budgets, and incident response postmortems.',
  objectives: [
    'Design a shift-left DevSecOps pipeline integrating secret detection, SAST, SCA/container/IaC scanning, SBOM generation, and DAST.',
    'Implement least-privilege IAM, keyless OIDC federation (GitHub Actions ↔ AWS/Azure), and centralized secrets management.',
    'Scan container images, filesystems, Terraform IaC, and generate CycloneDX SBOMs using Trivy with CI severity gates.',
    'Configure SonarQube quality gates and understand DAST scanning workflows with OWASP ZAP.',
    'Build a production-style observability stack using Prometheus, PromQL, exporters, Alertmanager, and Grafana dashboards.',
    'Apply AWS CloudWatch, Azure Monitor, structured logging (ELK/Loki/Fluent Bit), SLI/SLO error budgets, and blameless incident response.',
  ],
  costWarning: {
    level: 'FREE_LOCAL',
    summary: '100% free local stack using Docker Compose (sample app + Prometheus + Alertmanager + Grafana + Node Exporter) and Trivy CLI inside WSL2.',
    estimatedCost: '$0.00 (optional SonarQube container runs locally within 16 GB RAM)',
    cleanupReminder: 'Run `docker compose down -v` after finishing to reclaim RAM (~600–900 MB for the monitoring stack, plus ~1.5 GB if you run SonarQube Community locally).',
    tips: [
      'Run SonarQube only temporarily during SAST testing on 16 GB RAM machines, then stop it before launching full Kubernetes clusters.',
      'Trivy caches vulnerability DB files locally under `~/.cache/trivy`—subsequent scans run in just 2–5 seconds.',
      'Use `FREE_LOCAL` Docker Compose for Prometheus + Grafana before ever paying for managed CloudWatch custom metrics or Azure Monitor ingestion.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1', duration: '55 min', focus: 'Shift-left DevSecOps, IAM least privilege, OIDC & secrets management' },
    { block: 'Block 2', duration: '55 min', focus: 'Trivy container/FS/IaC/SBOM scanning & severity gates' },
    { block: 'Block 3', duration: '50 min', focus: 'SAST (SonarQube quality gates) & DAST (OWASP ZAP)' },
    { block: 'Block 4', duration: '70 min', focus: 'Prometheus architecture, PromQL, exporters, Alertmanager & Grafana' },
    { block: 'Block 5', duration: '55 min', focus: 'CloudWatch, Azure Monitor, logging (ELK/Loki/Fluent Bit), SLOs & incident response' },
    { block: 'Block 6', duration: '75 min', focus: 'Hands-on Trivy + Prometheus + Grafana stack project, assessment & interviews' },
  ],
  architectureDiagram: `┌──────────────────────────────────────────────────────────────────────────────┐
│                SHIFT-LEFT DEVSECOPS + OBSERVABILITY PIPELINE                 │
│                                                                              │
│  [1. CODE & PR] ──▶ [2. BUILD & SCAN] ──▶ [3. DEPLOY] ──▶ [4. OBSERVE]      │
│   • Pre-commit       • SonarQube SAST      • OIDC (no      • Prometheus      │
│     secret scan        (bugs/hotspots)       static keys)    (pull /metrics) │
│   • SOPS / Vault     • Trivy FS & IaC      • Secrets Mgr   • Node Exporter   │
│   • Least-priv PR      (Terraform/K8s)       / Key Vault   • Grafana UI      │
│                      • Trivy Image +       • OWASP ZAP     • Alertmanager    │
│                        SBOM (CycloneDX)      DAST (stage)  • Loki / ELK      │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │               LOCAL DOCKER COMPOSE MONITORING STACK ($0)               │  │
│  │                                                                        │  │
│  │   ┌──────────────┐   scrape /metrics (15s)   ┌──────────────────────┐  │  │
│  │   │  sample-app  │◀──────────────────────────│      Prometheus      │  │  │
│  │   │  :8080       │                           │      :9090           │  │  │
│  │   └──────────────┘                           │  • TSDB + PromQL     │  │  │
│  │   ┌──────────────┐   scrape /metrics (15s)   │  • Alert Rules       │  │  │
│  │   │ node_exporter│◀──────────────────────────└──────────┬───────────┘  │  │
│  │   │  :9100       │                                      │              │  │
│  │   └──────────────┘                        ┌─────────────┴───────────┐  │  │
│  │                                           ▼                         ▼  │  │
│  │                                  ┌────────────────┐      ┌───────────┐ │  │
│  │                                  │  Alertmanager  │      │  Grafana  │ │  │
│  │                                  │  :9093         │      │  :3000    │ │  │
│  │                                  │  (group/route) │      │  (panels) │ │  │
│  │                                  └────────────────┘      └───────────┘ │  │
│  └────────────────────────────────────────────────────────────────────────┘  │
│                                                                              │
│  Cloud Mapping: Prometheus/Grafana/Loki ⇄ AWS CloudWatch / Azure Monitor     │
└──────────────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'd14-l1',
      dayNumber: 14,
      orderIndex: 1,
      title: 'Shift-Left DevSecOps Lifecycle, IAM Security, OIDC & Secrets Management',
      summary: 'Embed security controls early in the SDLC, replace long-lived access keys with OIDC federation, and centralize secrets across AWS, Azure, Vault, and SOPS.',
      durationMinutes: 55,
      skills: ['DevSecOps', 'AWS', 'Azure', 'CI/CD'],
      introduction:
        'Traditional security ran as a manual audit gate two days before launch—forcing painful delays or risky exceptions. DevSecOps shifts security left so every developer commit automatically validates identity policies, secrets hygiene, code vulnerabilities, container packages, and cloud misconfigurations.',
      definition:
        'DevSecOps integrates automated security testing, policy-as-code, least-privilege identity, and continuous compliance directly into every stage of CI/CD (Plan → Code → Build → Test → Release → Deploy → Operate → Monitor). OIDC (OpenID Connect) federation allows CI runners to exchange short-lived signed JWT tokens for temporary cloud credentials instead of storing permanent IAM secret keys.',
      whyNeeded:
        'Static IAM access keys stored inside CI platforms frequently leak or never get rotated. Hardcoded secrets in Git remain retrievable forever even after deletion commits. Enforcing least-privilege IAM, short-lived OIDC tokens, and dedicated secret managers eliminates the #1 root cause of cloud breaches.',
      howItWorksInternally:
        'With GitHub Actions OIDC federation, the runner requests a signed JWT from GitHub’s OIDC token provider containing claims (`repo:org/app:ref:refs/heads/main`). AWS STS (`AssumeRoleWithWebIdentity`) or Azure Entra ID (Federated Identity Credentials) validates the JWT signature against the trust policy’s `sub` claim and issues temporary credentials valid for 15–60 minutes—zero static keys exist anywhere! For application secrets, pods or VMs authenticate using IAM Roles for Service Accounts (IRSA / EKS Pod Identity) or Azure Workload Identity to pull rotated values dynamically from AWS Secrets Manager, Azure Key Vault, or HashiCorp Vault.',
      architecture:
        'Developer Commit → Secret Scan (pre-commit/CI) → CI Runner (OIDC JWT → STS/Entra ID temporary creds) → Runtime App (Pod Identity / Managed Identity → AWS Secrets Manager / Azure Key Vault / HashiCorp Vault).',
      components: [
        { name: 'Shift-Left Security', role: 'Automated checks during PR/build stages when fixes cost 10–100x less than production incidents.' },
        { name: 'Least-Privilege IAM', role: 'Granting exact actions on exact resource ARNs/scopes rather than `AdministratorAccess` or `*`.' },
        { name: 'OIDC Federation', role: 'Keyless short-lived token exchange between CI/CD (GitHub Actions/Azure Pipelines) and AWS/Azure.' },
        { name: 'AWS Secrets Manager / Azure Key Vault', role: 'Managed cloud vaults providing encryption at rest (KMS/HSM), RBAC, audit logs, and automatic rotation.' },
        { name: 'HashiCorp Vault & Mozilla SOPS', role: 'Platform-agnostic secrets engines (Vault dynamic leases) and Git-safe encrypted YAML/JSON files (SOPS + KMS/age).' },
      ],
      realWorldUseCases: [
        'Eliminating all AWS `AWS_ACCESS_KEY_ID` secrets from GitHub Actions using an IAM OIDC identity provider.',
        'Encrypting Kubernetes secret manifests in GitOps repos using Mozilla SOPS backed by AWS KMS or Azure Key Vault.',
        'Auto-rotating RDS PostgreSQL credentials every 30 days using AWS Secrets Manager Lambda rotation.',
        'Issuing short-lived 1-hour database credentials dynamically via HashiCorp Vault Database Secrets Engine.',
      ],
      detailedExplanation:
        'Compare the four core secrets strategies so you choose accurately in interviews and architecture reviews:\n- **AWS Secrets Manager**: Best for native AWS apps needing automatic rotation (RDS, Redshift) and cross-account KMS sharing.\n- **Azure Key Vault**: Unified store for secrets, cryptographic keys, and TLS certificates integrated natively with Azure RBAC and Managed Identity.\n- **HashiCorp Vault**: Cloud-agnostic standard for enterprises needing dynamic short-lived credentials, PKI certificates, transit encryption, and multi-cloud parity.\n- **Mozilla SOPS**: Lightweight CLI encrypting only YAML/JSON *values* (leaving keys readable in PR diffs!) using KMS, Key Vault, or `age`—ideal for GitOps/Helm repos.\n\n**Golden rule:** Never commit `.env`, `.pem`, `.tfstate` (unencrypted), or JSON service account keys to Git. Even if you delete a secret in the next commit, attackers scrape Git commit history within seconds.',
      practicalImplementation:
        'Start locally by installing `gitleaks` or `trivy fs --scanners secret` in a pre-commit hook and CI job. For cloud pipelines, always create an IAM OIDC provider (`token.actions.githubusercontent.com`) scoped tightly to `repo:<owner>/<repo>:ref:refs/heads/main`—never wildcard `*` across all GitHub repos!',
      commands: [
        {
          command: 'trivy fs --scanners secret .',
          description: 'Scan the current local repository for accidentally committed API keys, private keys, and tokens.',
          explanation: 'Fast zero-cost secret hygiene check before pushing any commit to GitHub.',
          expectedOutput: 'No secrets detected (or lists exact file path, line number, and rule ID like `aws-access-key-id`).',
        },
        {
          command: 'sops -e -i secrets.enc.yaml',
          description: 'Encrypt YAML secret values in-place using Mozilla SOPS while keeping key names readable in Git.',
          explanation: 'Enables clean Git PR reviews without exposing secret payloads.',
          expectedOutput: 'YAML file values replaced with `ENC[AES256_GCM,data:...]` blocks.',
        },
        {
          command: 'aws sts get-caller-identity',
          description: 'Confirm which IAM role/user identity your CLI or OIDC CI step assumed.',
          explanation: 'Essential verification step to ensure least-privilege role assumption succeeded.',
          expectedOutput: '{\n    "UserId": "AROA...",\n    "Account": "123456789012",\n    "Arn": "arn:aws:sts::123456789012:assumed-role/github-oidc-deploy/..."\n}',
        },
      ],
      configurationExamples: [
        {
          title: 'Least-Privilege AWS IAM Trust Policy for GitHub Actions OIDC',
          filename: 'iam-oidc-trust.json',
          language: 'json',
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com"
        },
        "StringLike": {
          "token.actions.githubusercontent.com:sub": "repo:my-org/cloudpulse:ref:refs/heads/main"
        }
      }
    }
  ]
}`,
          explanation: 'Restricts AWS role assumption strictly to the `main` branch of `my-org/cloudpulse`. A pull request from a fork or another repo cannot assume this deployment role.',
        },
      ],
      commonErrors: [
        {
          error: 'Not authorized to perform sts:AssumeRoleWithWebIdentity',
          cause: 'Mismatch in OIDC `sub` claim (e.g., branch name, GitHub environment name, or repo casing).',
          fix: 'Inspect the exact `sub` format (`repo:org/repo:environment:prod` vs `ref:refs/heads/main`) and update the IAM trust policy condition.',
        },
        {
          error: 'Secret detected in git commit history after deletion',
          cause: 'Removing a secret in a new commit leaves it inside earlier commits.',
          fix: 'Rotate the leaked credential IMMEDIATELY (top priority), then optionally rewrite history with `git filter-repo` if required.',
        },
      ],
      troubleshooting: [
        'Verify IAM permission boundaries and SCPs (Service Control Policies) if least-privilege actions unexpectedly return `AccessDenied`.',
        'Use `aws iam simulate-principal-policy` or Azure RBAC "Check access" to validate permissions without trial-and-error deploys.',
        'Confirm Kubernetes service account annotations (`eks.amazonaws.com/role-arn` or `azure.workload.identity/client-id`) match the cloud trust policy.',
      ],
      securityBestPractices: [
        'Zero long-lived cloud access keys in GitHub Actions, Jenkins, or Azure Pipelines—always use OIDC / Workload Identity.',
        'Enable secret push protection on GitHub and run `trivy fs --scanners secret` on every PR.',
        'Separate read-only plan roles from apply/deploy roles and enforce approval gates for production.',
      ],
      awsExamples: {
        title: 'AWS Secrets Manager + EKS Pod Identity / IRSA',
        description: 'Inject rotated secrets into Kubernetes pods via External Secrets Operator or CSI Secrets Store driver without hardcoding credentials.',
        example: `aws secretsmanager get-secret-value --secret-id prod/cloudpulse/db --query SecretString --output text`,
      },
      azureEquivalents: {
        title: 'Azure Key Vault + Entra ID Workload Identity',
        description: 'Grant AKS pods passwordless access to Azure Key Vault secrets using Federated Identity Credentials.',
        example: `az keyvault secret show --vault-name kv-cloudpulse-prod --name db-password --query value -o tsv`,
      },
      interviewQuestions: [
        {
          question: 'Why is OIDC federation safer than storing AWS access keys in GitHub Secrets?',
          answer: 'OIDC issues short-lived temporary tokens strictly scoped to a specific repo, branch, or environment via the JWT `sub` claim. There are no permanent credentials to steal, leak, or manually rotate.',
        },
        {
          question: 'A junior developer accidentally committed an AWS secret key and deleted it in the next commit. What must happen?',
          answer: 'Treat the key as immediately compromised because it remains in Git history and bots scrape public commits continuously. Revoke/deactivate and rotate the key in IAM right away, audit CloudTrail logs for unauthorized calls, and add secret scanning.',
        },
      ],
      practicalAssignment: {
        title: 'Repository Secret Scan Audit',
        objective: 'Scan a local repo for leaked credentials and verify OIDC trust policy scoping.',
        steps: [
          'Run `trivy fs --scanners secret .` on your Day 13 Ansible repository.',
          'Verify no plaintext passwords or private SSH keys appear inside the repo tree.',
          'Draft a least-privilege IAM OIDC trust JSON policy targeting your own GitHub username/repo `main` branch.',
        ],
        deliverable: 'Clean Trivy secret-scan output and reviewed `iam-oidc-trust.json` file.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'd14-l2',
      dayNumber: 14,
      orderIndex: 2,
      title: 'Vulnerability Scanning & SBOM with Trivy (Container, FS & IaC)',
      summary: 'Master Aqua Security Trivy to catch OS/package CVEs, Terraform/Kubernetes misconfigurations, exposed secrets, and generate CycloneDX SBOMs.',
      durationMinutes: 55,
      skills: ['DevSecOps', 'Docker', 'AWS', 'Azure'],
      introduction:
        'A base Docker image pulled off Docker Hub can quietly carry dozens of critical OpenSSL, curl, or Node.js vulnerabilities. Trivy consolidates container image scanning, dependency scanning (SCA), IaC misconfiguration checks, secret detection, and SBOM generation into one fast, zero-cost open-source CLI.',
      definition:
        'Trivy (by Aqua Security) is a comprehensive open-source security scanner that inspects container images, local filesystems, Git repositories, Kubernetes clusters, and IaC templates (Terraform, CloudFormation, Dockerfile, Helm, K8s YAML) against continuously updated vulnerability databases (NVD, GitHub Advisory, Debian/Alpine/Ubuntu advisories). An SBOM (Software Bill of Materials) is a machine-readable inventory (CycloneDX or SPDX) listing every package and version inside an artifact.',
      whyNeeded:
        'When a zero-day CVE like Log4Shell or XZ hits headlines, teams with SBOMs instantly query which images contain the vulnerable package in seconds instead of rebuilding hundreds of services. Trivy’s `--exit-code 1` flag turns scanning into an automated CI quality gate blocking vulnerable releases before reaching production registries (ECR/ACR).',
      howItWorksInternally:
        'On first run, Trivy downloads a compact OCI-packaged vulnerability database (`trivy-db`) into `~/.cache/trivy/`. When scanning a container image (`trivy image`), it parses OCI image layers, detects the OS distribution and package manager databases (`apk`, `dpkg`, `rpm`) plus language lockfiles (`package-lock.json`, `requirements.txt`, `go.sum`, `pom.xml`), maps installed versions to fixed/affected ranges, evaluates severities (`CRITICAL`, `HIGH`, `MEDIUM`, `LOW`), and outputs table, JSON, or SARIF (for GitHub Security tab alerts). For IaC (`trivy config`), it runs built-in Rego/OPA policy checks against Terraform HCL, Dockerfiles, and Kubernetes manifests.',
      architecture:
        'Local Artifact / Docker Image / Terraform / K8s YAML → Trivy CLI (`image` | `fs` | `config` | `k8s`) → Local Vulnerability DB + Built-in OPA Policies → Output (Table / JSON / SARIF / CycloneDX SBOM) → CI Gate (`--exit-code 1 --severity CRITICAL,HIGH`).',
      components: [
        { name: '`trivy image`', role: 'Scans OS packages and application libraries inside Docker/OCI images.' },
        { name: '`trivy fs`', role: 'Scans source code lockfiles, secrets, and misconfigurations in local directories.' },
        { name: '`trivy config`', role: 'Static IaC misconfiguration scanner for Terraform, Dockerfiles, Helm, and Kubernetes YAML.' },
        { name: 'SBOM (`--format cyclonedx`)', role: 'Produces auditable software component manifests for compliance and rapid zero-day triage.' },
        { name: '`.trivyignore`', role: 'Time-bounded, documented exception file for accepted risks with no upstream fix.' },
      ],
      realWorldUseCases: [
        'Failing a GitHub Actions or Jenkins build if a Docker image contains any fixable `CRITICAL` CVE (`--ignore-unfixed --exit-code 1`).',
        'Uploading Trivy SARIF reports directly to the GitHub Security Code Scanning tab.',
        'Catching public S3 buckets, open `0.0.0.0/0` SSH security groups, and containers running as `root` before `terraform apply`.',
        'Generating and archiving a CycloneDX SBOM JSON alongside every ECR/ACR container image release.',
      ],
      detailedExplanation:
        'Avoid alert fatigue! A raw scan on an unmaintained Debian image can dump 180 CVEs where 150 have no vendor patch yet—developers quickly start ignoring red builds. Instead, tune CI gates practically:\n1. Start with minimal base images (`alpine`, `distroless`, `ubi-micro`, multi-stage builds).\n2. Enforce `--severity CRITICAL,HIGH --ignore-unfixed --exit-code 1` so pipelines fail strictly on *actionable, fixable* high-risk flaws.\n3. Report `MEDIUM`/`LOW` as informational warnings/SARIF without breaking deploys.\n4. Require a justification comment and expiry date inside `.trivyignore` for every suppressed CVE (Trivy natively supports `exp:2027-03-01`!).\n\nRemember to run `trivy config .` on your Dockerfile too—it immediately catches missing `USER` (running as root), missing `HEALTHCHECK`, or `:latest` base tags.',
      practicalImplementation:
        'Install Trivy cleanly on Ubuntu WSL2 via Aqua’s official apt repository (or run it directly via `docker run aquasec/trivy`). Always execute `trivy image` against the freshly built image tag BEFORE `docker push` so vulnerable images never enter ECR or ACR.',
      commands: [
        {
          command: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 myapp:1.0.0',
          description: 'CI gate scan blocking builds with actionable HIGH or CRITICAL CVEs.',
          explanation: '`--ignore-unfixed` focuses on vulnerabilities that actually have an upstream patch available; `--exit-code 1` fails the CI job.',
          expectedOutput: 'myapp:1.0.0 (alpine 3.20)\nTotal: 0 (HIGH: 0, CRITICAL: 0)',
        },
        {
          command: 'trivy config ./infra/terraform',
          description: 'Scan Terraform HCL files for cloud security misconfigurations (public buckets, unencrypted volumes, open ports).',
          explanation: 'Catches misconfigurations before `terraform apply` touches AWS or Azure.',
          expectedOutput: 'main.tf (terraform)\nTests: 42 (SUCCESSES: 40, FAILURES: 2)',
        },
        {
          command: 'trivy image --format cyclonedx --output sbom.cdx.json myapp:1.0.0',
          description: 'Generate a CycloneDX JSON Software Bill of Materials (SBOM) for a container image.',
          explanation: 'Records every OS and library dependency for supply-chain auditing and compliance.',
          expectedOutput: 'Creates `sbom.cdx.json` listing components, licenses, and purls.',
        },
        {
          command: 'trivy fs --scanners vuln,secret,misconfig .',
          description: 'All-in-one repository scan covering dependencies, hardcoded secrets, and IaC/Dockerfile policies.',
          explanation: 'Single command ideal for local pre-PR checks and fast CI jobs.',
          expectedOutput: 'Summary table separated by Vulnerabilities, Secrets, and Misconfigurations.',
        },
      ],
      configurationExamples: [
        {
          title: 'Time-Bounded Exception Policy (.trivyignore)',
          filename: '.trivyignore',
          language: 'text',
          code: `# Accepted risk while waiting for upstream package bump — expires automatically
CVE-2024-12345 exp:2027-02-01  # Not exploitable: TLS client auth unused in internal API`,
          explanation: 'Prevents permanent forgotten exceptions by forcing re-evaluation on an expiry date.',
        },
      ],
      commonErrors: [
        {
          error: 'Trivy scan fails with DB download timeout in corporate proxy/offline CI',
          cause: 'Container/runner cannot reach `ghcr.io/aquasecurity/trivy-db`.',
          fix: 'Host an internal DB mirror or cache `~/.cache/trivy` across CI runs and pass `--skip-db-update` only for short offline bursts.',
        },
        {
          error: 'Build blocked by unfixable base OS CVE',
          cause: 'Upstream Alpine/Debian hasn’t released a fix yet and `--ignore-unfixed` wasn’t set.',
          fix: 'Switch to a cleaner/newer base image (e.g., distroless), or use `--ignore-unfixed` + documented time-bounded `.trivyignore`.',
        },
      ],
      troubleshooting: [
        'Run `trivy --debug image <tag>` when package detection seems incomplete.',
        'Scan by image digest (`repo/app@sha256:...`) instead of mutable `:latest` tags for reproducible audits.',
        'Compare base image sizes and CVE counts: `node:20` (hundreds of CVEs) vs `node:20-alpine` (dramatically fewer).',
      ],
      securityBestPractices: [
        'Scan BEFORE pushing to ECR/ACR AND enable registry continuous scanning for newly disclosed CVEs post-deploy.',
        'Attach and sign SBOMs alongside container images (e.g., `cosign` attestation) to verify supply-chain integrity.',
        'Always include expiry dates (`exp:YYYY-MM-DD`) in `.trivyignore` files.',
      ],
      awsExamples: {
        title: 'Trivy + AWS ECR Enhanced Scanning (Amazon Inspector)',
        description: 'Run Trivy in CI as a pre-push gate AND enable ECR Enhanced Scanning so deployed images are continuously re-scanned whenever new CVEs publish.',
        example: `aws ecr start-image-scan --repository-name cloudpulse --image-id imageTag=v1.0.0`,
      },
      azureEquivalents: {
        title: 'Trivy + Microsoft Defender for Containers (ACR)',
        description: 'Gate pushes into ACR using Trivy in Azure Pipelines and monitor runtime AKS images via Defender for Containers.',
        example: `az acr repository show-tags --name acrcloudpulse --repository cloudpulse`,
      },
      interviewQuestions: [
        {
          question: 'Why do we still enable continuous registry scanning (ECR/ACR) if Trivy already passed in CI?',
          answer: 'Trivy only checks CVEs known at build time. A brand-new zero-day vulnerability disclosed three weeks later affects already-running images without any new commit—continuous registry scanning catches those immediately.',
        },
        {
          question: 'What is an SBOM and why does modern compliance mandate it?',
          answer: 'A Software Bill of Materials (CycloneDX/SPDX) lists every OS package, library, and version inside an artifact. During major incidents (like Log4Shell), teams search SBOM catalogs in seconds to locate impacted services.',
        },
      ],
      practicalAssignment: {
        title: 'Scan & Harden a Container Image',
        objective: 'Compare CVE counts between a bloated base image and a slim Alpine image and export a CycloneDX SBOM.',
        steps: [
          'Run `trivy image --severity HIGH,CRITICAL nginx:latest`.',
          'Run `trivy image --severity HIGH,CRITICAL nginx:alpine` and compare vulnerability counts.',
          'Generate `nginx-sbom.cdx.json` using `--format cyclonedx`.',
        ],
        deliverable: 'Comparison of CRITICAL/HIGH counts between full vs Alpine image and generated SBOM file size.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd14-l3',
      dayNumber: 14,
      orderIndex: 3,
      title: 'SAST with SonarQube (Quality Gates) & DAST with OWASP ZAP',
      summary: 'Combine white-box static code analysis (SonarQube) with black-box dynamic runtime testing (OWASP ZAP) to catch both code flaws and live exploit paths.',
      durationMinutes: 50,
      skills: ['DevSecOps', 'CI/CD', 'Docker'],
      introduction:
        'Trivy tells you if a third-party dependency is vulnerable—it cannot tell you if *your own code* concatenates raw SQL strings, swallows exceptions, or misses authentication headers. That is why mature DevSecOps pipelines pair SAST (SonarQube) with DAST (OWASP ZAP).',
      definition:
        'SAST (Static Application Security Testing) analyzes source code without running the app to catch bugs, vulnerabilities, security hotspots, code smells, and test coverage gaps. SonarQube enforces automated pass/fail thresholds called Quality Gates. DAST (Dynamic Application Security Testing) probes a *running* staging application over HTTP from the outside—like an attacker—to detect XSS, SQL injection, CSRF, missing security headers, and auth flaws. OWASP ZAP is the leading open-source DAST scanner.',
      whyNeeded:
        'No single scanner catches everything: SAST finds unsafe functions and dead code early but misses runtime proxy misconfigurations (like missing `Content-Security-Policy` or open CORS `*`). DAST verifies live HTTP behavior and TLS/header hardening without needing source code access.',
      howItWorksInternally:
        'During CI, `sonar-scanner` parses your repo’s Abstract Syntax Tree (AST), imports unit test coverage (`lcov.info` / `coverage.xml`), uploads the analysis report to the SonarQube server, and awaits the Compute Engine result. The **Quality Gate** evaluates conditions primarily on *New Code* (e.g., 0 new bugs, 0 new vulnerabilities, 100% security hotspots reviewed, ≥80% coverage, ≤3% duplication). In staging, OWASP ZAP’s baseline scan spiders the live URL passively (safe, non-destructive) or runs active attack payloads (SQLi/XSS probes) against an isolated non-prod environment.',
      architecture:
        'Source Code + Unit Coverage → SonarQube Scanner (SAST + Quality Gate) → Pass → Build & Deploy to Staging → OWASP ZAP (DAST HTTP Probe) → Pass → Production Promotion.',
      components: [
        { name: 'Bugs (SonarQube)', role: 'Coding errors likely to cause runtime crashes or incorrect logic.' },
        { name: 'Vulnerabilities (SonarQube)', role: 'Exploitable security defects (SQL injection, path traversal, weak crypto).' },
        { name: 'Security Hotspots', role: 'Security-sensitive code sections requiring manual developer review (e.g., regex, CORS, cookies).' },
        { name: 'Code Smells & Technical Debt', role: 'Maintainability issues increasing future bug risk and review friction.' },
        { name: 'Quality Gate', role: 'Binary CI pass/fail policy blocking PR merges when New Code degrades quality or security.' },
        { name: 'OWASP ZAP Baseline / Full Scan', role: 'Passive spidering for quick PR/staging checks vs active exploitation testing on isolated environments.' },
      ],
      realWorldUseCases: [
        'Blocking PR merges automatically in GitHub Actions / Azure Pipelines when SonarQube Quality Gate returns `ERROR`.',
        'Cleaning up legacy apps incrementally using SonarQube’s "Clean as You Code" (New Code period) philosophy.',
        'Running `zaproxy/zap-stable zap-baseline.py` against staging Docker containers after deploy to catch missing HSTS/CSP headers.',
        'Exporting ZAP HTML/JSON reports as CI build artifacts for security audit evidence.',
      ],
      detailedExplanation:
        'Key differences every DevOps interview tests:\n- **SAST (SonarQube / Semgrep / CodeQL)**: White-box, analyzes source code, runs early in PR/build, catches exact line numbers, low runtime impact, higher false positives.\n- **SCA (Trivy / Snyk / Dependabot)**: Analyzes third-party dependencies, lockfiles, and OS packages against CVE databases.\n- **DAST (OWASP ZAP / Burp)**: Black-box, probes running HTTP endpoints in staging, catches runtime header/CORS/auth misconfigurations, zero access to source code needed, never run active attack scans against production!\n\nAlways adopt SonarQube’s **Clean as You Code** rule: forcing a legacy 50,000-line codebase to hit 80% coverage overnight stalls delivery. Instead, fail builds strictly on *new/modified code* so quality climbs steadily every sprint.',
      practicalImplementation:
        'When running SonarQube Community Edition locally via Docker on a 16 GB laptop, set `vm.max_map_count=524288` inside WSL2 if Elasticsearch inside SonarQube fails to boot, and stop the container when done to free ~1.5 GB RAM. OWASP ZAP baseline scan runs instantaneously as a one-shot Docker container needing zero persistent memory.',
      commands: [
        {
          command: 'docker run --rm -t -v "$(pwd):/zap/wrk/:rw" ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t http://host.docker.internal:8080 -r zap-report.html -I',
          description: 'Run a safe, passive OWASP ZAP baseline DAST scan against a local running app container.',
          explanation: 'Checks HTTP security headers, cookie flags (`HttpOnly`, `Secure`), info disclosure, and passive vulnerabilities (`-I` prevents failing on mere warnings).',
          expectedOutput: 'PASS/WARN/FAIL summary table plus generated `zap-report.html`.',
        },
        {
          command: 'sonar-scanner -Dsonar.projectKey=cloudpulse -Dsonar.sources=. -Dsonar.host.url=http://localhost:9000 -Dsonar.token="$SONAR_TOKEN" -Dsonar.qualitygate.wait=true',
          description: 'Execute SonarQube SAST scan and block CI until the Quality Gate returns PASS or FAIL.',
          explanation: '`-Dsonar.qualitygate.wait=true` forces the scanner to exit non-zero when the Quality Gate fails.',
          expectedOutput: 'ANALYSIS SUCCESSFUL ... QUALITY GATE STATUS: PASSED',
        },
      ],
      configurationExamples: [
        {
          title: 'SonarQube Project Configuration (sonar-project.properties)',
          filename: 'sonar-project.properties',
          language: 'properties',
          code: `sonar.projectKey=cloudpulse-api
sonar.projectName=CloudPulse API
sonar.sources=src
sonar.tests=tests
sonar.exclusions=**/node_modules/**,**/dist/**,**/*.test.js
sonar.javascript.lcov.reportPaths=coverage/lcov.info
sonar.qualitygate.wait=true
sonar.qualitygate.timeout=300`,
          explanation: 'Excludes generated artifacts and `node_modules`, wires in Jest/Vitest `lcov.info` coverage, and enforces blocking Quality Gate evaluation.',
        },
      ],
      commonErrors: [
        {
          error: 'SonarQube container exits immediately with `max virtual memory areas vm.max_map_count [65530] is too low`',
          cause: 'Embedded Elasticsearch inside SonarQube requires higher kernel map count.',
          fix: 'Run `wsl -d Ubuntu -u root sysctl -w vm.max_map_count=524288` (temporary) before starting SonarQube.',
        },
        {
          error: 'OWASP ZAP cannot reach `http://localhost:8080` from inside Docker container',
          cause: '`localhost` inside the ZAP container points to itself, not your app.',
          fix: 'Attach ZAP to the same Docker network (`--network monitoring`) and target `http://sample-app:8080`, or use `host.docker.internal`.',
        },
      ],
      troubleshooting: [
        'Use `sonar.token` (not deprecated `sonar.login`) on SonarQube 10+.',
        'Never run OWASP ZAP *active* (`zap-full-scan.py`) against production URLs—active payloads mutate forms and trigger WAF bans/alerts.',
        'Review SonarQube Security Hotspots explicitly; unresolved hotspots fail the default "Sonar way" Quality Gate.',
      ],
      securityBestPractices: [
        'Keep SonarQube tokens inside CI secret managers—never commit them in `sonar-project.properties`.',
        'Run OWASP ZAP only against isolated staging/preview URLs using test accounts.',
        'Combine SAST + SCA + DAST + Secret Scanning for true defense-in-depth coverage.',
      ],
      awsExamples: {
        title: 'SonarQube + AWS CodeGuru / Inspector',
        description: 'Run SonarQube in GitHub Actions/Jenkins alongside AWS Inspector for EC2/ECR/Lambda coverage.',
        example: `sonar-scanner -Dsonar.qualitygate.wait=true`,
      },
      azureEquivalents: {
        title: 'SonarQube / SonarCloud in Azure Pipelines',
        description: 'Use official `SonarQubePrepare@6`, `SonarQubeAnalyze@6`, and `SonarQubePublish@6` Azure DevOps tasks.',
        example: `- task: SonarQubePublish@6\n  inputs:\n    pollingTimeoutSec: '300'`,
      },
      interviewQuestions: [
        {
          question: 'Explain the difference between SAST, SCA, and DAST with one tool example for each.',
          answer: 'SAST (SonarQube) inspects your own source code statically without running it. SCA (Trivy/Dependabot) inspects third-party packages/libraries and container OS layers for known CVEs. DAST (OWASP ZAP) probes a live running application over HTTP from the outside to uncover runtime and configuration flaws.',
        },
        {
          question: 'What is a SonarQube Security Hotspot vs a Vulnerability?',
          answer: 'A Vulnerability is a confirmed exploitable flaw that should be fixed immediately. A Security Hotspot highlights sensitive code (e.g., weak hashing or broad CORS) that *may* be safe depending on context and requires human review.',
        },
      ],
      practicalAssignment: {
        title: 'Run an OWASP ZAP Baseline Scan Against Your Local App',
        objective: 'Execute a passive DAST check against the Day 14 sample app container and review security header recommendations.',
        steps: [
          'Start the Day 14 Docker Compose stack (`sample-app` running on port 8080).',
          'Run `zaproxy/zap-stable zap-baseline.py` targeting `sample-app:8080` on the Compose network.',
          'Inspect the generated `zap-report.html` and list 2 security headers you could add (e.g., `X-Content-Type-Options`, `Content-Security-Policy`).',
        ],
        deliverable: 'Summary of PASS/WARN/FAIL counts from `zap-report.html`.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd14-l4',
      dayNumber: 14,
      orderIndex: 4,
      title: 'Prometheus, PromQL, Exporters, Alertmanager & Grafana',
      summary: 'Build pull-based time-series observability using Prometheus scrape pipelines, essential PromQL queries, exporters, Alertmanager routing, and Grafana dashboards.',
      durationMinutes: 70,
      skills: ['Monitoring', 'Docker', 'Linux'],
      introduction:
        'You cannot fix latency spikes or memory leaks you cannot see. Prometheus + Grafana is the de-facto open-source cloud-native observability pair used across Kubernetes, Docker, VMs, and hybrid clouds to answer one critical question in seconds: *is the system healthy right now, and if not, why?*',
      definition:
        'Prometheus is an open-source time-series database (TSDB) and monitoring system that **pulls (scrapes)** HTTP `/metrics` endpoints at fixed intervals and stores numeric samples indexed by metric name and key-value labels. PromQL is its functional query language. Exporters translate system/DB telemetry into Prometheus format. Alertmanager deduplicates, groups, silences, and routes firing alerts. Grafana visualizes PromQL/LogQL/CloudWatch/Azure Monitor data into interactive dashboards.',
      whyNeeded:
        'Unlike push-based systems where failing apps may silently stop reporting or overwhelm a collector, pull-based scraping tells Prometheus immediately when a target disappears (`up == 0`). Multi-dimensional labels (`{service="api", status="500"}`) let you slice latency, throughput, and errors (the RED method) and CPU/RAM/disk/network (USE method) dynamically without pre-aggregating.',
      howItWorksInternally:
        'Every `scrape_interval` (e.g., 15s), Prometheus sends an HTTP GET to each target’s `/metrics` endpoint (discovered statically via `static_configs` or dynamically via `kubernetes_sd_configs`, `ec2_sd_configs`, or `azure_sd_configs`). Plain-text exposition lines like `http_requests_total{method="GET",status="200"} 1423` are parsed and appended into TSDB head blocks in RAM, periodically compacted to disk. On every `evaluation_interval`, Prometheus evaluates recording/alerting rules; if an alert expression stays true longer than its `for:` clause (e.g., `for: 2m`), it transitions `Inactive → Pending → Firing` and pushes a JSON alert payload to Alertmanager. Alertmanager groups identical alerts (`group_by`), applies inhibition/silences, and notifies Slack, PagerDuty, or email.',
      architecture:
        'Apps (`/metrics`) & Exporters (`node_exporter`, `cAdvisor`, `kube-state-metrics`) ← HTTP Scrape (15s) ← Prometheus Server (TSDB + Rule Evaluator) → Alertmanager (Group/Route/Silence) → Slack/PagerDuty | Grafana (PromQL Dashboards + Alerts).',
      components: [
        { name: 'Counter / Gauge / Histogram / Summary', role: 'The 4 core Prometheus metric types (cumulative totals, point-in-time values, latency buckets, client quantiles).' },
        { name: 'Exporters', role: 'Sidecars/daemons (`node_exporter` host metrics, `mysqld_exporter`, `blackbox_exporter` HTTP probes).' },
        { name: 'Alertmanager', role: 'Prevents alert storms via grouping, throttling, silences (maintenance), and escalation routing.' },
        { name: 'Grafana', role: 'Provisioned visualization dashboards (JSON-as-code), unified alerting, and multi-datasource correlation.' },
      ],
      realWorldUseCases: [
        'Monitoring the **Four Golden Signals**: Latency (p95/p99 Histogram), Traffic (req/s), Errors (5xx %), and Saturation (CPU/RAM/disk).',
        'Detecting imminent disk exhaustion hours before an outage using `predict_linear(node_filesystem_avail_bytes[6h], 4 * 3600) < 0`.',
        'Triggering Kubernetes HPA scaling from Prometheus HTTP request rate via Prometheus Adapter or KEDA.',
        'Provisioning Grafana dashboards automatically via Git-versioned YAML + JSON (zero manual clicking!).',
      ],
      detailedExplanation:
        'Four essential PromQL patterns every DevOps engineer must write fluently without Googling:\n1. **Request Rate (RPS):** `sum(rate(http_requests_total[5m])) by (route)` — always wrap **Counters** in `rate()` or `increase()`, never plot raw monotonic counters.\n2. **5xx Error Ratio (%):** `100 * sum(rate(http_requests_total{status=~"5.."}[5m])) / sum(rate(http_requests_total[5m]))`\n3. **p95 Latency (Histogram):** `histogram_quantile(0.95, sum by (le) (rate(http_request_duration_seconds_bucket[5m])))`\n4. **CPU Usage % (`node_exporter`):** `100 - (avg by (instance) (rate(node_cpu_seconds_total{mode="idle"}[5m])) * 100)`\n\n**Watch out for high cardinality!** Never put unbounded unique values like `user_id`, `email`, `request_id`, or `timestamp` inside Prometheus metric labels. Every unique label combination creates a brand-new time series in RAM and can OOM-crash Prometheus in hours. Store high-cardinality details in logs or traces (Loki/ELK/Tempo) instead.',
      practicalImplementation:
        'Always provision Grafana datasources and dashboards declaratively via `/etc/grafana/provisioning/` mounted in Docker Compose or ConfigMaps in Kubernetes. That makes your entire observability stack reproducible from Git on day one.',
      commands: [
        {
          command: 'promtool check config monitoring/prometheus.yml',
          description: 'Validate `prometheus.yml` syntax and rule files before reloading Prometheus.',
          explanation: 'Prevents bad scrape configs from breaking monitoring during reload.',
          expectedOutput: 'Checking monitoring/prometheus.yml\n  SUCCESS: 1 rule files found',
        },
        {
          command: 'curl -s http://localhost:9090/api/v1/targets | jq \'.data.activeTargets[] | {job: .labels.job, health: .health}\'',
          description: 'Verify every configured Prometheus scrape target reports `health: "up"`.',
          explanation: 'Quickest CLI check when Grafana panels show "No data".',
          expectedOutput: '{\n  "job": "sample-app",\n  "health": "up"\n}\n{\n  "job": "node-exporter",\n  "health": "up"\n}',
        },
        {
          command: 'curl -s http://localhost:8080/metrics | head -n 20',
          description: 'Inspect raw Prometheus exposition format emitted directly by the sample application.',
          explanation: 'Confirms metric names, HELP/TYPE headers, and label values before blaming Prometheus.',
          expectedOutput: '# HELP http_requests_total Total HTTP requests\n# TYPE http_requests_total counter\nhttp_requests_total{method="GET",route="/healthz",status="200"} 4',
        },
      ],
      configurationExamples: [
        {
          title: 'Prometheus Alert Rule (High Error Rate + Target Down)',
          filename: 'monitoring/alert-rules.yml',
          language: 'yaml',
          code: `groups:
  - name: cloudpulse_alerts
    interval: 15s
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Scrape target {{ $labels.instance }} is down"
          description: "Prometheus cannot scrape {{ $labels.job }} for over 1 minute."

      - alert: HighErrorRate
        expr: |
          (sum(rate(http_requests_total{status=~"5.."}[5m])) / clamp_min(sum(rate(http_requests_total[5m])), 0.001)) * 100 > 5
        for: 2m
        labels:
          severity: warning
        annotations:
          summary: "High HTTP 5xx error rate (>5%)"
          description: "Current 5xx rate is {{ $value | printf \"%.2f\" }}%."`,
          explanation: 'Uses `for:` durations to prevent flapping false alarms and `clamp_min` to guard against division by zero during low traffic.',
        },
      ],
      commonErrors: [
        {
          error: 'Grafana panel shows "No data" even though containers are running',
          cause: 'Scrape target down, typo in metric name, wrong time range, or `localhost` used inside Docker network instead of service DNS name.',
          fix: 'Check Prometheus UI `Status → Targets` first, verify metric name via `http://localhost:9090/graph`, and use Docker service names (`sample-app:8080`).',
        },
        {
          error: 'Prometheus OOMKilled after adding a new custom metric',
          cause: 'High-cardinality label such as `user_id` or `order_id` exploded active time series.',
          fix: 'Remove unbounded labels immediately and move per-request IDs to structured JSON logs.',
        },
      ],
      troubleshooting: [
        'Validate PromQL directly in Prometheus UI before pasting expressions into Grafana panels.',
        'Use `promtool check rules alert-rules.yml` in CI to catch YAML and PromQL typos.',
        'Verify Alertmanager silencing/grouping state at `http://localhost:9093/#/alerts`.',
      ],
      securityBestPractices: [
        'Never expose Prometheus `:9090` or Alertmanager `:9093` publicly to the internet without auth/reverse proxy/VPN.',
        'Change default Grafana `admin/admin` password immediately in non-local environments and enforce SSO/OIDC.',
        'Strip sensitive query parameters and tokens from Prometheus route labels.',
      ],
      awsExamples: {
        title: 'Amazon Managed Service for Prometheus (AMP) & Managed Grafana',
        description: 'Run Prometheus scrapers inside EKS (ADOT/Prometheus Agent) remote-writing into AMP for infinite HA retention.',
        example: `remote_write:\n  - url: https://aps-workspaces.ap-south-1.amazonaws.com/workspaces/ws-xxx/api/v1/remote_write`,
      },
      azureEquivalents: {
        title: 'Azure Monitor Managed Service for Prometheus',
        description: 'Enable native managed Prometheus metrics scraping on AKS connected directly to Azure Managed Grafana.',
        example: `az aks update --enable-azure-monitor-metrics -n aks-cloudpulse -g rg-cloudpulse`,
      },
      interviewQuestions: [
        {
          question: 'Why does Prometheus use a pull model instead of push, and what is the exception?',
          answer: 'Pulling lets Prometheus control scrape rate, detect dead targets reliably (`up == 0`), and keep apps decoupled from monitoring topology. The exception is short-lived batch jobs (cron scripts) that exit before a scrape occurs—use Prometheus **Pushgateway** for those.',
        },
        {
          question: 'Explain why high-cardinality labels break Prometheus.',
          answer: 'Every unique combination of metric name + label values creates a separate time series stored in TSDB memory and indexes. Putting unbounded values like `user_id` or `ip` creates millions of series, exhausting RAM and crashing Prometheus.',
        },
      ],
      practicalAssignment: {
        title: 'Query Four Golden Signals in PromQL',
        objective: 'Run live PromQL queries against your local monitoring stack.',
        steps: [
          'Open Prometheus UI (`http://localhost:9090`) and verify all targets are `UP`.',
          'Run `up`, `sum(rate(http_requests_total[1m]))`, and host RAM utilization percentage query.',
          'Open Grafana (`http://localhost:3000`) and inspect the provisioned CloudPulse dashboard.',
        ],
        deliverable: 'Screenshot/output of `Targets UP` and active PromQL graph.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd14-l5',
      dayNumber: 14,
      orderIndex: 5,
      title: 'Cloud Observability (CloudWatch & Azure Monitor), Logging, SLOs & Incident Response',
      summary: 'Connect metrics, structured logs (ELK, Loki, Fluent Bit), AWS CloudWatch, Azure Monitor, SLI/SLO error budgets, and blameless incident response runbooks.',
      durationMinutes: 55,
      skills: ['Monitoring', 'AWS', 'Azure', 'Linux', 'DevSecOps'],
      introduction:
        'Metrics tell you *that* checkout failed at 03:14 UTC; logs tell you *why* (exact stack trace and DB timeout). Mature SRE teams unify metrics, logs, and alerts across cloud-native platforms (CloudWatch, Azure Monitor), protect engineer sanity with SLO-based alerting, and run disciplined blameless postmortems.',
      definition:
        'AWS CloudWatch and Azure Monitor are native managed observability suites collecting metrics, logs, alarms, and traces across cloud services. **SLI** (Service Level Indicator) is the quantitative metric of user experience (e.g., % successful requests <300 ms). **SLO** (Service Level Objective) is the reliability target (e.g., 99.9% over 30 days). The **Error Budget** (`100% - SLO`, e.g., 43.2 min/month at 99.9%) defines acceptable unreliability before pausing feature launches to prioritize stability.',
      whyNeeded:
        'Alerting on raw CPU > 80% wakes engineers up at 3 AM when users experience zero impact, breeding alert fatigue. Alerting on SLO burn rate pages humans ONLY when user-facing reliability is genuinely threatened. Structured JSON logging with Loki/Fluent Bit keeps storage costs 5–10x lower than indexing every free-text log line inside massive Elasticsearch clusters.',
      howItWorksInternally:
        'Lightweight log shippers like **Fluent Bit** (C-based, ~10 MB RAM) tail container stdout (`/var/log/containers/*.log`), enrich JSON lines with Kubernetes metadata (`namespace`, `pod`, `container`), and forward either to **ELK** (Logstash/Elasticsearch/Kibana — full-text indexing, powerful search, higher RAM/cost) or **Grafana Loki** (indexes ONLY low-cardinality metadata labels like `app`/`env` and compresses raw log chunks in S3/Blob storage — drastically cheaper and integrates natively inside Grafana alongside Prometheus!).',
      architecture:
        'Container JSON stdout → Fluent Bit / Promtail → Loki (object storage chunks) or ELK (Elasticsearch + Kibana) | Cloud-Native: AWS CloudWatch Logs/Alarms & Azure Monitor / Log Analytics Workspace (KQL) → SLO Burn-Rate Alert → On-Call Pager + Runbook → Blameless Postmortem.',
      components: [
        { name: 'AWS CloudWatch', role: 'Native AWS metrics, Logs Insights query language, Container Insights, Alarms, and EventBridge triggers.' },
        { name: 'Azure Monitor & Log Analytics', role: 'Unified Azure telemetry queried via KQL (Kusto Query Language) across VMs, AKS, and App Services.' },
        { name: 'ELK vs Loki + Fluent Bit', role: 'ELK excels at heavy full-text analytics; Loki excels at cost-efficient Grafana-integrated cloud-native logs.' },
        { name: 'SLI / SLO / Error Budget', role: 'Balances release velocity against customer reliability without aiming blindly for costly 100% uptime.' },
        { name: 'Runbooks & Blameless Postmortems', role: 'Step-by-step triage guides linked inside every alert, followed by root-cause systemic fixes (not blame).' },
      ],
      realWorldUseCases: [
        'Querying AWS CloudWatch Logs Insights for top 500-error paths across Lambda/EKS services during an outage.',
        'Running Azure Log Analytics KQL queries (`ContainerLogV2 | where LogLevel == "Error"`) to inspect AKS pod crashes.',
        'Linking a Git-hosted Markdown runbook URL directly inside every Prometheus `annotations.runbook_url` alert.',
        'Halting risky feature deploys when 30-day SLO error budget drops below 10%.',
      ],
      detailedExplanation:
        'Know the exact math behind availability SLOs—it comes up constantly in senior DevOps and SRE interviews:\n- **99.0% ("two nines")**: ~7.2 hours downtime / month\n- **99.9% ("three nines")**: ~43.2 minutes downtime / month\n- **99.95%**: ~21.6 minutes downtime / month\n- **99.99% ("four nines")**: ~4.3 minutes downtime / month\n\n**Incident Response Lifecycle (P1/P2):**\n1. **Detect & Acknowledge**: On-call paged by actionable SLO alert (not noise).\n2. **Triage & Stabilize (Mitigate First!)**: Roll back the latest deploy, scale up, or fail over—restore customer service *before* deep forensics.\n3. **Communicate**: Update internal incident channel and customer status page every 15–30 minutes.\n4. **Resolve & Verify**: Confirm metrics/SLIs return cleanly to baseline.\n5. **Blameless Postmortem**: Document timeline, root cause, contributing factors, what went well, and tracked preventive action items (tests, alerts, runbook updates).',
      practicalImplementation:
        'Emit single-line JSON logs to stdout from every containerized app (`{"ts":"...","level":"error","route":"/checkout","status":500,"latency_ms":420,"trace_id":"abc"}`). Never log passwords, bearer tokens, or PII. Set retention policies explicitly in CloudWatch (e.g., 14–30 days for non-prod) because default "Never expire" quietly generates surprise monthly bills!',
      commands: [
        {
          command: 'aws logs tail /aws/eks/cloudpulse/app --since 15m --follow',
          description: 'Stream live logs from an AWS CloudWatch Log Group in the terminal.',
          explanation: 'Fast CLI triage during deployments without clicking through the console.',
          expectedOutput: '2026-12-25T15:00:00Z {"level":"info","msg":"server listening","port":8080}',
        },
        {
          command: 'az monitor log-analytics query -w <workspace-id> --analytics-query "Heartbeat | summarize count() by Computer"',
          description: 'Run a KQL query against Azure Monitor Log Analytics directly from the CLI.',
          explanation: 'Verifies agent heartbeats across Azure VMs and AKS nodes.',
          expectedOutput: 'JSON table showing heartbeat counts per host.',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS CloudWatch Logs Insights & Azure KQL Equivalents',
          filename: 'observability-queries.txt',
          language: 'text',
          code: `# AWS CloudWatch Logs Insights — count 5xx errors by route (last 1h)
fields @timestamp, status, route, msg
| filter status >= 500
| stats count(*) as errors by route
| sort errors desc
| limit 10

# Azure Monitor Log Analytics (KQL) — same query on ContainerLogV2
ContainerLogV2
| where TimeGenerated > ago(1h)
| where LogMessage contains '"status":5'
| summarize errors = count() by PodName
| top 10 by errors desc`,
          explanation: 'Side-by-side multi-cloud log analytics queries showing how JSON structured logs unlock instant root-cause aggregation in both AWS and Azure.',
        },
      ],
      commonErrors: [
        {
          error: 'CloudWatch bill spiked unexpectedly after enabling Container Insights',
          cause: 'Log retention left at "Never expire" and verbose DEBUG logs shipped from high-traffic pods.',
          fix: 'Enforce 14–30 day retention via Terraform (`retention_in_days`), set `LOG_LEVEL=info` in prod, and filter health-check noise in Fluent Bit.',
        },
        {
          error: 'Engineers ignore PagerDuty alerts ("alert fatigue")',
          cause: 'Paging humans for transient spikes, CPU usage alone, or non-actionable warnings.',
          fix: 'Page ONLY on symptom-based SLO/user-impact alerts with a `for:` grace window and an attached runbook URL; move informational alerts to Slack/tickets.',
        },
      ],
      troubleshooting: [
        'Always verify log timestamp UTC alignment across services during distributed outage triage.',
        'Check Fluent Bit buffer metrics if logs lag behind real time during traffic bursts.',
        'Test alert routing and Slack/PagerDuty integration quarterly with a synthetic drill.',
      ],
      securityBestPractices: [
        'Scrub PII, passwords, Authorization headers, and credit cards inside Fluent Bit or app loggers before ingestion.',
        'Restrict log group read/delete permissions with IAM/RBAC and enable immutable audit log retention for compliance.',
        'Separate operational app logs from security audit logs (CloudTrail / Azure Activity Log).',
      ],
      awsExamples: {
        title: 'CloudWatch Alarm + SNS + Log Retention via Terraform',
        description: 'Pair CloudWatch Metric Alarms with SNS notifications and explicit log retention periods to prevent surprise storage bills.',
        example: `resource "aws_cloudwatch_log_group" "app" {\n  name              = "/ecs/cloudpulse"\n  retention_in_days = 14\n}`,
      },
      azureEquivalents: {
        title: 'Azure Monitor Action Group + Log Analytics Workspace',
        description: 'Configure retention and KQL-based Scheduled Query Alert rules targeting Action Groups (email/webhook/Teams).',
        example: `az monitor log-analytics workspace create -g rg-cloudpulse -n law-cloudpulse --retention-time 30`,
      },
      interviewQuestions: [
        {
          question: 'Compare Grafana Loki and Elasticsearch (ELK) for Kubernetes log aggregation.',
          answer: 'ELK indexes full text of every log message, offering fast complex search analytics at the expense of high RAM, JVM tuning, and storage cost. Loki indexes only small metadata labels (`app`, `namespace`, `env`) and compresses raw chunks in object storage (S3/Blob), costing significantly less and correlating directly with Prometheus inside Grafana.',
        },
        {
          question: 'You have a 99.9% monthly SLO. How much downtime is your error budget, and what happens if you burn it in week 1?',
          answer: '99.9% leaves ~43.2 minutes of allowable downtime per 30 days. If a bad release burns the entire budget in week 1, you trigger an error-budget policy: freeze non-critical feature launches and dedicate engineering time to reliability fixes, automated tests, and canary rollouts.',
        },
      ],
      practicalAssignment: {
        title: 'Write an Incident Runbook Template',
        objective: 'Draft a crisp Markdown runbook linked to your `HighErrorRate` Prometheus alert.',
        steps: [
          'Define Alert Trigger & Severity (`HighErrorRate > 5% for 2m`).',
          'Add 3 copy-paste diagnostic commands (`kubectl logs`, `promtool`/PromQL query, `curl /healthz`).',
          'Add immediate mitigation (rollback command) and escalation contacts.',
        ],
        deliverable: 'Completed `runbooks/high-error-rate.md` file ready for the Day 15 capstone.',
        estimatedMinutes: 15,
      },
    },
  ],
  lab: {
    id: 'day14-lab',
    dayNumber: 14,
    title: 'Local DevSecOps & Monitoring Stack (Trivy + Prometheus + Alertmanager + Grafana)',
    objective:
      'Launch a complete, $0 local observability stack with Docker Compose monitoring a real Node.js sample app (`/metrics` + `/healthz` + simulated 500 error endpoint) alongside `node_exporter`, Prometheus alert rules, Alertmanager, and a pre-provisioned Grafana dashboard—and scan the app image & config with Trivy.',
    environmentNote: 'Windows 10/11 + Ubuntu WSL2 + Docker Desktop (WSL2 backend) + 16 GB RAM. Total memory footprint is ~500 MB.',
    prerequisites: [
      'Docker Desktop / Docker Engine active inside WSL2.',
      'Trivy CLI installed (or run via `docker run --rm aquasec/trivy`).',
      'Ports `3000`, `8080`, `9090`, `9093`, `9100` free on localhost.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create Lab Directory Structure',
        instruction: 'Initialize the project folder inside native WSL2 storage.',
        command: 'mkdir -p ~/devops-labs/day14-devsecops-monitoring/{app,monitoring/grafana/provisioning/datasources,monitoring/grafana/provisioning/dashboards} && cd ~/devops-labs/day14-devsecops-monitoring',
        expectedOutput: '(exit code 0)',
        explanation: 'Separates application code from observability configs cleanly just like production repos.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Add Sample App, Prometheus, Alertmanager & Grafana Provisioning Files',
        instruction: 'Save all starter files from the Project section below into their exact paths.',
        command: 'ls -R ~/devops-labs/day14-devsecops-monitoring',
        expectedOutput: 'Lists `app/server.js`, `app/Dockerfile`, `docker-compose.yml`, `monitoring/prometheus.yml`, `monitoring/alert-rules.yml`, `monitoring/alertmanager.yml`, and Grafana provisioning files.',
        explanation: 'Provisioning files let Grafana start pre-connected to Prometheus with a live dashboard automatically.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 3,
        title: 'Build & Scan the Sample App Container with Trivy BEFORE Running',
        instruction: 'Build the image and run both vulnerability and Dockerfile misconfiguration scans plus CycloneDX SBOM export.',
        command: 'docker build -t cloudpulse-demo:1.0 ./app && trivy config ./app/Dockerfile && trivy image --severity HIGH,CRITICAL --ignore-unfixed cloudpulse-demo:1.0 && trivy image --format cyclonedx --output sbom.cdx.json cloudpulse-demo:1.0',
        expectedOutput: 'Zero HIGH/CRITICAL unpatched issues (minimal Alpine non-root build) and `sbom.cdx.json` created.',
        explanation: 'Enforces shift-left container security before deploying locally or pushing to ECR/ACR.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 4,
        title: 'Start the Complete Monitoring Stack',
        instruction: 'Launch `sample-app`, `node-exporter`, `prometheus`, `alertmanager`, and `grafana` via Docker Compose.',
        command: 'docker compose up -d --build && docker compose ps',
        expectedOutput: 'All 5 containers report status `Up`.',
        explanation: 'Runs the full Prometheus + Grafana + Alertmanager architecture locally at zero cloud cost.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 5,
        title: 'Verify Raw App Metrics & Prometheus Scrape Health',
        instruction: 'Hit `/healthz`, check `/metrics`, and verify Prometheus reports all targets `up`.',
        command: 'curl -s http://localhost:8080/healthz && curl -s http://localhost:9090/api/v1/targets | jq \'.data.activeTargets[] | {job: .labels.job, health: .health}\'',
        expectedOutput: '{"status":"ok"} and all targets (`sample-app`, `node-exporter`, `prometheus`) show `"health": "up"`.',
        explanation: 'Confirms service discovery DNS resolution inside the Docker Compose network works properly.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 6,
        title: 'Generate Traffic & Trigger a Simulated 5xx Alert',
        instruction: 'Send normal requests and simulated `/error` requests so Prometheus counters climb and the `HighErrorRate` alert moves Pending → Firing.',
        command: 'for i in $(seq 1 20); do curl -s http://localhost:8080/api/orders >/dev/null; done && for i in $(seq 1 10); do curl -s http://localhost:8080/error >/dev/null; done',
        expectedOutput: '(requests complete in <1s)',
        explanation: 'Simulates a real production regression so you observe alert state transitions in Prometheus (`http://localhost:9090/alerts`) and Alertmanager (`http://localhost:9093`).',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 7,
        title: 'Inspect Provisioned Grafana Dashboard',
        instruction: 'Open `http://localhost:3000` (default `admin` / `admin123` set in Compose) and open the CloudPulse Overview dashboard.',
        command: 'curl -s http://localhost:3000/api/health | jq .',
        expectedOutput: '{\n  "database": "ok",\n  "version": "..."\n}',
        explanation: 'Visualizes live request rate, 5xx error percentage, and host resource metrics.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 8,
        title: 'Clean Up Stack & Reclaim RAM',
        instruction: 'Shut down and delete ephemeral containers/volumes when done.',
        command: 'docker compose down -v',
        expectedOutput: 'Removed containers, network, and volumes cleanly.',
        explanation: 'Keeps your 16 GB Windows/WSL2 laptop snappy for Day 15’s capstone.',
        environment: 'DOCKER',
      },
    ],
    verificationSteps: [
      {
        check: 'Trivy SBOM created and Dockerfile scanned',
        command: 'ls -lh sbom.cdx.json',
        expected: 'Non-empty CycloneDX JSON file exists',
      },
      {
        check: 'All Prometheus scrape targets UP',
        command: 'curl -s http://localhost:9090/api/v1/targets | grep -o \'"health":"up"\' | wc -l',
        expected: '3',
      },
      {
        check: 'Grafana healthy and accessible on :3000',
        command: 'curl -s http://localhost:3000/api/health',
        expected: '"database": "ok"',
      },
      {
        check: 'Alert rule transitions during /error traffic',
        command: 'curl -s http://localhost:9090/api/v1/alerts | jq \'.data.alerts[].labels.alertname\'',
        expected: '"HighErrorRate"',
      },
    ],
    commonFailures: [
      {
        error: 'Port 3000 or 9090 already in use',
        cause: 'Another local dev server or leftover container is bound to port 3000/9090.',
        fix: 'Stop the conflicting process or change host port mapping in `docker-compose.yml` (e.g., `"3001:3000"`).',
      },
      {
        error: 'Prometheus target shows `DOWN` (`connection refused`)',
        cause: 'Used `localhost:8080` instead of Docker service name `sample-app:8080` in `prometheus.yml`.',
        fix: 'Use Compose service DNS names (`sample-app:8080`, `node-exporter:9100`).',
      },
      {
        error: 'Grafana shows no dashboard',
        cause: 'Provisioning YAML path mismatch or invalid dashboard JSON schema.',
        fix: 'Inspect `docker compose logs grafana | grep -i error` to pinpoint exact provisioning path issue.',
      },
    ],
    troubleshooting: [
      'Validate Prometheus config changes quickly with `docker exec prometheus promtool check config /etc/prometheus/prometheus.yml`.',
      'Remember `HighErrorRate` has `for: 1m`—wait 60–90 seconds after generating `/error` traffic before expecting `firing` state.',
      'Check container memory footprint anytime with `docker stats --no-stream`.',
    ],
    checklist: [
      { id: 'd14-c1', text: 'Built `cloudpulse-demo:1.0` non-root Alpine image' },
      { id: 'd14-c2', text: 'Scanned image and Dockerfile with Trivy and generated `sbom.cdx.json`' },
      { id: 'd14-c3', text: 'Verified all 3 Prometheus scrape targets report `UP`' },
      { id: 'd14-c4', text: 'Triggered `HighErrorRate` alert using `/error` traffic' },
      { id: 'd14-c5', text: 'Viewed live PromQL panels inside Grafana (`http://localhost:3000`)' },
      { id: 'd14-c6', text: 'Ran `docker compose down -v` to reclaim memory after completion' },
    ],
    downloadableFiles: [
      {
        filename: 'trivy-scan.sh',
        language: 'bash',
        description: 'Reusable CI-ready Trivy security gate script (secret, IaC, image CVE, SBOM).',
        content: `#!/usr/bin/env bash
set -euo pipefail
IMAGE="\${1:-cloudpulse-demo:1.0}"

echo "1/4 Scanning repository for leaked secrets..."
trivy fs --scanners secret --exit-code 1 .

echo "2/4 Scanning Dockerfile misconfigurations..."
trivy config --severity HIGH,CRITICAL --exit-code 1 ./app/Dockerfile

echo "3/4 Scanning container image CVEs..."
trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 "$IMAGE"

echo "4/4 Exporting CycloneDX SBOM..."
trivy image --format cyclonedx --output sbom.cdx.json "$IMAGE"
echo "All DevSecOps Trivy gates passed!"`,
      },
    ],
  },
  project: {
    title: 'Application Security & Full-Stack Observability Stack (Trivy + Prometheus + Grafana)',
    summary:
      'Build a self-contained DevSecOps + Observability platform locally: a zero-dependency Node.js microservice emitting Prometheus metrics and structured JSON logs, hardened with a non-root Alpine Dockerfile, gated by Trivy scanning + SBOM export, and monitored by Prometheus, Alertmanager, Node Exporter, and auto-provisioned Grafana dashboards.',
    estimatedMinutes: 75,
    deliverables: [
      'Non-root Alpine container image passing `trivy config` and `trivy image` gates plus CycloneDX SBOM.',
      'Working 5-container Docker Compose stack (`sample-app`, `node-exporter`, `prometheus`, `alertmanager`, `grafana`).',
      'Alert rules detecting `TargetDown` and `HighErrorRate` (>5% 5xx) verified with simulated error traffic.',
      'Provisioned Grafana datasource & JSON dashboard loading automatically on fresh startup.',
    ],
    repositoryStructure: `day14-devsecops-monitoring/
├── docker-compose.yml
├── trivy-scan.sh
├── app/
│   ├── Dockerfile
│   └── server.js
└── monitoring/
    ├── prometheus.yml
    ├── alert-rules.yml
    ├── alertmanager.yml
    └── grafana/
        └── provisioning/
            ├── datasources/
            │   └── prometheus.yml
            └── dashboards/
                ├── dashboard.yml
                └── cloudpulse.json`,
    instructions: [
      'Save all starter files below into `~/devops-labs/day14-devsecops-monitoring`.',
      'Make `trivy-scan.sh` executable (`chmod +x trivy-scan.sh`), build `cloudpulse-demo:1.0`, and run `./trivy-scan.sh cloudpulse-demo:1.0`.',
      'Launch the full stack with `docker compose up -d --build`.',
      'Generate mixed `/api/orders` and `/error` requests and watch Prometheus transitions (`Pending` → `Firing`) and Grafana graphs.',
      'Verify structured JSON logs with `docker compose logs -f sample-app`.',
      'Clean up with `docker compose down -v`.',
    ],
    starterFiles: [
      {
        filename: 'app/server.js',
        language: 'javascript',
        description: 'Zero-dependency Node.js HTTP microservice with `/healthz`, `/api/orders`, `/error`, `/metrics` (Prometheus exposition), and structured JSON logs.',
        content: `const http = require('node:http');

const PORT = Number(process.env.PORT || 8080);
const counters = new Map();

function inc(method, route, status) {
  const key = \`\${method}|\${route}|\${status}\`;
  counters.set(key, (counters.get(key) || 0) + 1);
}

function logJson(level, route, status, msg) {
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    level,
    service: 'cloudpulse-demo',
    route,
    status,
    msg,
  }));
}

const server = http.createServer((req, res) => {
  const url = (req.url || '/').split('?')[0];
  let status = 200;

  if (url === '/metrics') {
    const lines = [
      '# HELP http_requests_total Total HTTP requests processed',
      '# TYPE http_requests_total counter',
    ];
    for (const [k, v] of counters.entries()) {
      const [method, route, code] = k.split('|');
      lines.push(\`http_requests_total{method="\${method}",route="\${route}",status="\${code}"} \${v}\`);
    }
    res.writeHead(200, { 'Content-Type': 'text/plain; version=0.0.4' });
    res.end(lines.join('\\n') + '\\n');
    return;
  }

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Content-Type', 'application/json');

  if (url === '/healthz') {
    res.writeHead(200);
    res.end(JSON.stringify({ status: 'ok' }));
  } else if (url === '/api/orders') {
    res.writeHead(200);
    res.end(JSON.stringify({ orders: 42, service: 'cloudpulse-demo' }));
  } else if (url === '/error') {
    status = 500;
    res.writeHead(500);
    res.end(JSON.stringify({ error: 'simulated upstream failure' }));
    logJson('error', url, status, 'Simulated 500 response');
  } else {
    status = 404;
    res.writeHead(404);
    res.end(JSON.stringify({ error: 'not found' }));
  }

  inc(req.method || 'GET', url, status);
  if (url !== '/healthz' && status < 500) {
    logJson('info', url, status, 'request completed');
  }
});

server.listen(PORT, '0.0.0.0', () => {
  logJson('info', '/', 200, \`listening on port \${PORT}\`);
});`,
      },
      {
        filename: 'app/Dockerfile',
        language: 'dockerfile',
        description: 'Minimal hardened non-root Alpine Node.js Dockerfile with HEALTHCHECK.',
        content: `FROM node:22-alpine
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
WORKDIR /app
COPY --chown=appuser:appgroup server.js ./server.js
USER appuser
EXPOSE 8080
HEALTHCHECK --interval=15s --timeout=3s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
CMD ["node", "server.js"]`,
      },
      {
        filename: 'docker-compose.yml',
        language: 'yaml',
        description: 'Full local observability stack: sample app, Node Exporter, Prometheus, Alertmanager, and Grafana.',
        content: `services:
  sample-app:
    build: ./app
    image: cloudpulse-demo:1.0
    container_name: sample-app
    ports:
      - "8080:8080"
    networks: [monitoring]

  node-exporter:
    image: prom/node-exporter:v1.8.2
    container_name: node-exporter
    ports:
      - "9100:9100"
    networks: [monitoring]

  prometheus:
    image: prom/prometheus:v2.55.0
    container_name: prometheus
    command:
      - "--config.file=/etc/prometheus/prometheus.yml"
      - "--storage.tsdb.retention.time=2d"
    volumes:
      - ./monitoring/prometheus.yml:/etc/prometheus/prometheus.yml:ro
      - ./monitoring/alert-rules.yml:/etc/prometheus/alert-rules.yml:ro
    ports:
      - "9090:9090"
    networks: [monitoring]

  alertmanager:
    image: prom/alertmanager:v0.27.0
    container_name: alertmanager
    volumes:
      - ./monitoring/alertmanager.yml:/etc/alertmanager/alertmanager.yml:ro
    ports:
      - "9093:9093"
    networks: [monitoring]

  grafana:
    image: grafana/grafana:11.3.0
    container_name: grafana
    environment:
      - GF_SECURITY_ADMIN_USER=admin
      - GF_SECURITY_ADMIN_PASSWORD=admin123
      - GF_USERS_ALLOW_SIGN_UP=false
    volumes:
      - ./monitoring/grafana/provisioning:/etc/grafana/provisioning:ro
    ports:
      - "3000:3000"
    depends_on: [prometheus]
    networks: [monitoring]

networks:
  monitoring:
    driver: bridge`,
      },
      {
        filename: 'monitoring/prometheus.yml',
        language: 'yaml',
        description: 'Prometheus scrape config and Alertmanager linkage.',
        content: `global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - /etc/prometheus/alert-rules.yml

alerting:
  alertmanagers:
    - static_configs:
        - targets: ["alertmanager:9093"]

scrape_configs:
  - job_name: prometheus
    static_configs:
      - targets: ["localhost:9090"]

  - job_name: sample-app
    metrics_path: /metrics
    static_configs:
      - targets: ["sample-app:8080"]

  - job_name: node-exporter
    static_configs:
      - targets: ["node-exporter:9100"]`,
      },
      {
        filename: 'monitoring/alert-rules.yml',
        language: 'yaml',
        description: 'Actionable SLO-aligned alerting rules for target availability and HTTP 5xx ratio.',
        content: `groups:
  - name: cloudpulse_rules
    rules:
      - alert: TargetDown
        expr: up == 0
        for: 1m
        labels:
          severity: critical
        annotations:
          summary: "Target {{ $labels.instance }} is unreachable"

      - alert: HighErrorRate
        expr: |
          (sum(rate(http_requests_total{status=~"5.."}[2m])) / clamp_min(sum(rate(http_requests_total[2m])), 0.001)) * 100 > 5
        for: 1m
        labels:
          severity: warning
        annotations:
          summary: "HTTP 5xx error rate exceeded 5%"
          description: "Current 5xx rate is {{ $value | printf \"%.2f\" }}%."`,
      },
      {
        filename: 'monitoring/alertmanager.yml',
        language: 'yaml',
        description: 'Alertmanager grouping and local webhook/log receiver template.',
        content: `global:
  resolve_timeout: 5m

route:
  group_by: ["alertname", "severity"]
  group_wait: 10s
  group_interval: 1m
  repeat_interval: 1h
  receiver: local-log

receivers:
  - name: local-log`,
      },
      {
        filename: 'monitoring/grafana/provisioning/datasources/prometheus.yml',
        language: 'yaml',
        description: 'Auto-provisions Prometheus as the default Grafana datasource.',
        content: `apiVersion: 1
datasources:
  - name: Prometheus
    type: prometheus
    access: proxy
    url: http://prometheus:9090
    isDefault: true
    editable: false`,
      },
      {
        filename: 'monitoring/grafana/provisioning/dashboards/dashboard.yml',
        language: 'yaml',
        description: 'Auto-loads dashboards from the mounted provisioning folder.',
        content: `apiVersion: 1
providers:
  - name: CloudPulse
    folder: DevOps Academy
    type: file
    options:
      path: /etc/grafana/provisioning/dashboards`,
      },
      {
        filename: 'monitoring/grafana/provisioning/dashboards/cloudpulse.json',
        language: 'json',
        description: 'Ready-to-use Grafana dashboard displaying Request Rate, 5xx Ratio, and Target Health.',
        content: `{
  "title": "CloudPulse Overview",
  "uid": "cloudpulse-overview",
  "schemaVersion": 39,
  "refresh": "10s",
  "panels": [
    {
      "id": 1,
      "type": "stat",
      "title": "Targets UP",
      "gridPos": { "h": 5, "w": 6, "x": 0, "y": 0 },
      "targets": [{ "expr": "count(up == 1)" }]
    },
    {
      "id": 2,
      "type": "timeseries",
      "title": "HTTP Request Rate (req/s)",
      "gridPos": { "h": 8, "w": 12, "x": 0, "y": 5 },
      "targets": [{ "expr": "sum by (route) (rate(http_requests_total[1m]))", "legendFormat": "{{route}}" }]
    },
    {
      "id": 3,
      "type": "timeseries",
      "title": "HTTP 5xx Error Ratio (%)",
      "gridPos": { "h": 8, "w": 12, "x": 12, "y": 5 },
      "targets": [{ "expr": "100 * sum(rate(http_requests_total{status=~\\"5..\\"}[2m])) / clamp_min(sum(rate(http_requests_total[2m])), 0.001)", "legendFormat": "5xx %" }]
    }
  ]
}`,
      },
    ],
    evaluationCriteria: [
      'Non-root Alpine container passes `trivy config` and `trivy image --ignore-unfixed` with zero HIGH/CRITICAL issues.',
      'All 3 Prometheus targets (`sample-app`, `node-exporter`, `prometheus`) show `UP`.',
      '`HighErrorRate` alert fires after injecting `/error` traffic.',
      'Grafana automatically opens with Prometheus datasource and CloudPulse Overview dashboard pre-loaded.',
      'Structured JSON logs are visible via `docker compose logs sample-app`.',
    ],
  },
  assessment: {
    dayNumber: 14,
    passingScore: 70,
    mcqs: [
      {
        id: 'd14-mcq-1',
        topic: 'DevSecOps',
        question: 'What does "shift-left security" mean in DevSecOps?',
        options: [
          'Running penetration tests only after production deployment',
          'Moving automated security checks earlier into coding, PR, and build stages',
          'Giving every developer AdministratorAccess',
          'Disabling unit tests to ship faster',
        ],
        correctIndex: 1,
        explanation: 'Shifting left finds secrets, bugs, CVEs, and IaC misconfigurations early when fixes are cheapest and fastest.',
      },
      {
        id: 'd14-mcq-2',
        topic: 'IAM & OIDC',
        question: 'What is the primary security advantage of GitHub Actions OIDC federation with AWS/Azure?',
        options: [
          'Faster Docker layer compression',
          'Replaces long-lived static cloud access keys with short-lived scoped tokens',
          'Removes the need for IAM roles entirely',
          'Encrypts Dockerfile comments',
        ],
        correctIndex: 1,
        explanation: 'OIDC exchanges a signed JWT for temporary STS/Entra credentials strictly scoped to a repo/branch/environment.',
      },
      {
        id: 'd14-mcq-3',
        topic: 'Secrets',
        question: 'Which open-source tool encrypts only YAML/JSON *values* inside Git so PR diffs stay readable?',
        options: ['Trivy', 'Mozilla SOPS', 'Prometheus', 'Node Exporter'],
        correctIndex: 1,
        explanation: 'SOPS leaves YAML key names unencrypted while encrypting values with KMS, Azure Key Vault, or `age`.',
      },
      {
        id: 'd14-mcq-4',
        topic: 'Secrets',
        question: 'A developer accidentally commits an AWS secret key to Git and deletes it in the next commit. What is step 1?',
        options: [
          'Ignore it since the file is gone in HEAD',
          'Rotate/revoke the exposed AWS key immediately',
          'Add `.env` to `.gitignore` and do nothing else',
          'Restart the EC2 instance',
        ],
        correctIndex: 1,
        explanation: 'Deleted secrets remain visible in Git history forever; immediate credential rotation is critical.',
      },
      {
        id: 'd14-mcq-5',
        topic: 'Trivy',
        question: 'Which Trivy subcommand scans Terraform HCL and Kubernetes YAML for misconfigurations?',
        options: ['`trivy image`', '`trivy config`', '`trivy repo-log`', '`trivy alert`'],
        correctIndex: 1,
        explanation: '`trivy config` runs built-in OPA/Rego policies against Terraform, Dockerfiles, Helm, and K8s manifests.',
      },
      {
        id: 'd14-mcq-6',
        topic: 'Trivy',
        question: 'What does `--ignore-unfixed --exit-code 1` achieve in a CI Trivy image scan?',
        options: [
          'Skips scanning completely',
          'Fails the CI build only on vulnerabilities that have an available upstream fix',
          'Auto-patches the Dockerfile on disk',
          'Ignores CRITICAL vulnerabilities',
        ],
        correctIndex: 1,
        explanation: 'Prevents alert fatigue from unfixable upstream packages while strictly gating actionable CVEs.',
      },
      {
        id: 'd14-mcq-7',
        topic: 'SBOM',
        question: 'Which format is a standard machine-readable SBOM output supported by Trivy?',
        options: ['CycloneDX (`cyclonedx`)', 'CSV', 'JPEG', 'MP4'],
        correctIndex: 0,
        explanation: 'Trivy supports CycloneDX and SPDX SBOM formats for supply-chain auditing.',
      },
      {
        id: 'd14-mcq-8',
        topic: 'SAST',
        question: 'What does SonarQube evaluate to decide pass/fail for a pull request?',
        options: ['Alertmanager Silences', 'Quality Gate', 'Scrape Interval', 'Node Exporter'],
        correctIndex: 1,
        explanation: 'Quality Gates enforce conditions on bugs, vulnerabilities, hotspots, coverage, and duplication.',
      },
      {
        id: 'd14-mcq-9',
        topic: 'DAST',
        question: 'How does DAST (OWASP ZAP) differ from SAST (SonarQube)?',
        options: [
          'DAST reads static source code; SAST probes live URLs',
          'DAST dynamically probes a running HTTP application from outside without source code',
          'DAST only scans Terraform files',
          'DAST replaces Prometheus',
        ],
        correctIndex: 1,
        explanation: 'DAST performs black-box runtime HTTP testing (headers, cookies, injection probes) against staging apps.',
      },
      {
        id: 'd14-mcq-10',
        topic: 'Prometheus',
        question: 'Which data collection model does Prometheus use by default?',
        options: ['Push-only over UDP', 'Pull-based HTTP scraping of `/metrics` endpoints', 'Email polling', 'SNMP traps exclusively'],
        correctIndex: 1,
        explanation: 'Prometheus scrapes targets periodically via HTTP GET, immediately detecting unreachable targets (`up == 0`).',
      },
      {
        id: 'd14-mcq-11',
        topic: 'Prometheus',
        question: 'Which Prometheus metric type is strictly monotonically increasing (only resets on restart)?',
        options: ['Gauge', 'Counter', 'Histogram bucket label', 'Log line'],
        correctIndex: 1,
        explanation: 'Counters track totals like `http_requests_total` and should always be queried using `rate()` or `increase()`.',
      },
      {
        id: 'd14-mcq-12',
        topic: 'PromQL',
        question: 'Which PromQL function computes the p95 latency from a Histogram metric?',
        options: ['`avg_over_time()`', '`histogram_quantile(0.95, ...)`', '`delta()`', '`changes()`'],
        correctIndex: 1,
        explanation: '`histogram_quantile(0.95, sum by (le) (rate(..._bucket[5m])))` computes the 95th percentile latency.',
      },
      {
        id: 'd14-mcq-13',
        topic: 'Prometheus',
        question: 'Why should you NEVER put `user_id` or `request_id` in a Prometheus metric label?',
        options: [
          'Prometheus blocks numbers in labels',
          'High cardinality creates millions of time series and can OOM-crash Prometheus',
          'Grafana cannot render strings',
          'It breaks HTTPS',
        ],
        correctIndex: 1,
        explanation: 'Store unbounded high-cardinality IDs inside logs/traces (Loki/ELK/Tempo), not TSDB metric labels.',
      },
      {
        id: 'd14-mcq-14',
        topic: 'Alertmanager',
        question: 'What is the purpose of the `for: 2m` clause in a Prometheus alerting rule?',
        options: [
          'Deletes the metric after 2 minutes',
          'Requires the condition to stay true for 2 minutes before firing (reduces flapping)',
          'Waits 2 minutes before scraping',
          'Mutes Slack permanently',
        ],
        correctIndex: 1,
        explanation: 'Alerts stay in `Pending` until the condition persists continuously for the `for:` duration.',
      },
      {
        id: 'd14-mcq-15',
        topic: 'Alertmanager',
        question: 'Which component groups, deduplicates, silences, and routes firing Prometheus alerts to Slack/PagerDuty?',
        options: ['Node Exporter', 'Alertmanager', 'SonarQube', 'Fluent Bit'],
        correctIndex: 1,
        explanation: 'Alertmanager prevents alert storms and manages escalation routes and maintenance silences.',
      },
      {
        id: 'd14-mcq-16',
        topic: 'Exporters',
        question: 'Which exporter provides Linux CPU, RAM, disk, and network host metrics?',
        options: ['`blackbox_exporter`', '`node_exporter`', '`trivy_exporter`', '`sops_exporter`'],
        correctIndex: 1,
        explanation: '`node_exporter` exposes OS/hardware telemetry on port `9100` by default.',
      },
      {
        id: 'd14-mcq-17',
        topic: 'Logging',
        question: 'Why is Grafana Loki often cheaper than Elasticsearch (ELK) at scale?',
        options: [
          'Loki deletes logs after 1 minute',
          'Loki indexes only low-cardinality metadata labels and stores compressed log chunks in object storage',
          'Loki does not support Kubernetes',
          'ELK cannot read JSON logs',
        ],
        correctIndex: 1,
        explanation: 'Avoiding full-text inverted indexes dramatically lowers RAM, CPU, and disk requirements.',
      },
      {
        id: 'd14-mcq-18',
        topic: 'Cloud Monitoring',
        question: 'Which query language is used in Azure Monitor Log Analytics?',
        options: ['PromQL', 'KQL (Kusto Query Language)', 'HCL', 'GraphQL'],
        correctIndex: 1,
        explanation: 'Azure Monitor Log Analytics queries telemetry using KQL (`where`, `summarize`, `top`).',
      },
      {
        id: 'd14-mcq-19',
        topic: 'SLOs',
        question: 'Approximately how much monthly downtime corresponds to a 99.9% SLO?',
        options: ['~4.3 minutes', '~43.2 minutes', '~7.2 hours', '~24 hours'],
        correctIndex: 1,
        explanation: '0.1% of 30 days (43,200 minutes) equals 43.2 minutes.',
      },
      {
        id: 'd14-mcq-20',
        topic: 'Incident Response',
        question: 'What is the #1 priority during a P1 production outage?',
        options: [
          'Find out which engineer to blame',
          'Mitigate/restore customer service first (e.g., rollback), then conduct deep forensics',
          'Rewrite documentation before fixing',
          'Disable all alerts',
        ],
        correctIndex: 1,
        explanation: 'Restore availability immediately, communicate clearly, then hold a blameless postmortem afterward.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd14-tq-1',
        topic: 'DevSecOps',
        question: 'List the automated security gates you would embed in a modern CI/CD pipeline from commit to staging.',
        modelAnswer: '1) Pre-commit/PR secret scan (`trivy fs --scanners secret` / `gitleaks`), 2) SAST + Quality Gate (SonarQube), 3) SCA/IaC scan (`trivy config` for Terraform/K8s/Dockerfile), 4) Build minimal non-root image, 5) Container CVE gate (`trivy image --ignore-unfixed --exit-code 1`) + CycloneDX SBOM generation, 6) DAST baseline scan (OWASP ZAP) against staging URL.',
        keyPoints: ['Secret scan', 'SAST + Quality Gate', 'IaC + Image CVE + SBOM', 'DAST on staging'],
      },
      {
        id: 'd14-tq-2',
        topic: 'Secrets',
        question: 'Compare AWS Secrets Manager, Azure Key Vault, HashiCorp Vault, and Mozilla SOPS.',
        modelAnswer: 'AWS Secrets Manager provides native AWS rotation (RDS) and IAM/KMS integration. Azure Key Vault unifies secrets/keys/certs with Entra ID RBAC and Managed Identities. HashiCorp Vault provides multi-cloud parity and dynamic short-lived credentials. Mozilla SOPS encrypts YAML/JSON values in-place for GitOps repositories with readable key diffs.',
        keyPoints: ['Managed cloud vaults (rotation/RBAC)', 'Vault for multi-cloud dynamic secrets', 'SOPS for GitOps value encryption'],
      },
      {
        id: 'd14-tq-3',
        topic: 'OIDC',
        question: 'Walk through the exact steps of how GitHub Actions OIDC authenticates to AWS without static keys.',
        modelAnswer: '1) Job sets `permissions: id-token: write`. 2) Runner requests a signed JWT from GitHub OIDC containing `aud` and `sub` claims (org/repo/branch). 3) AWS IAM Role trust policy trusts `token.actions.githubusercontent.com` and verifies `aud` + `sub`. 4) AWS STS `AssumeRoleWithWebIdentity` issues short-lived temporary credentials directly to the runner.',
        keyPoints: ['`id-token: write`', 'Signed JWT with `sub`/`aud` claims', 'STS `AssumeRoleWithWebIdentity`'],
      },
      {
        id: 'd14-tq-4',
        topic: 'PromQL',
        question: 'Explain why wrapping Counters in `rate()` is mandatory and contrast `rate()` vs `irate()`.',
        modelAnswer: 'Counters only increase until restart, so plotting raw values yields a useless upward staircase. `rate([5m])` averages per-second increase smoothly over the full window (ideal for alerts and trends) and handles counter resets gracefully. `irate([5m])` calculates instant rate from only the last two samples (more responsive for volatile graphs, too spiky for alerts).',
        keyPoints: ['Raw counters reset/climb endlessly', '`rate()` = smooth average for alerts', '`irate()` = last two samples for spiky graphs'],
      },
      {
        id: 'd14-tq-5',
        topic: 'Cardinality',
        question: 'How do you recognize and prevent Prometheus cardinality explosions?',
        modelAnswer: 'Monitor `prometheus_tsdb_head_series` and inspect top label series via TSDB status UI. Never attach unbounded labels (`user_id`, `email`, `request_id`, raw URLs with IDs). Normalize route templates (`/users/:id`) and keep unique identifiers inside structured logs or traces.',
        keyPoints: ['Monitor `head_series`', 'Normalize route labels', 'Keep IDs in logs/traces'],
      },
      {
        id: 'd14-tq-6',
        topic: 'Golden Signals',
        question: 'Define the Four Golden Signals of monitoring and map each to a concrete metric.',
        modelAnswer: 'Latency (p95/p99 HTTP duration histogram), Traffic (requests/sec counter rate), Errors (5xx response percentage), and Saturation (CPU/RAM/disk/queue depth utilization).',
        keyPoints: ['Latency', 'Traffic', 'Errors', 'Saturation'],
      },
      {
        id: 'd14-tq-7',
        topic: 'Logging',
        question: 'Compare ELK vs Loki + Fluent Bit for a 50-microservice Kubernetes cluster.',
        modelAnswer: 'Fluent Bit collects and enriches container stdout logs with minimal RAM (~10 MB). ELK indexes full message text for rich ad-hoc analytics but demands large JVM clusters and higher cost. Loki indexes only labels (`app`, `env`, `namespace`) and stores compressed log chunks in S3/Blob storage, offering major cost savings and native Grafana correlation.',
        keyPoints: ['Fluent Bit lightweight shipper', 'ELK full-text indexing & higher cost', 'Loki label-only index & object storage'],
      },
      {
        id: 'd14-tq-8',
        topic: 'CloudWatch / Azure Monitor',
        question: 'How do you prevent runaway logging costs in AWS CloudWatch and Azure Monitor?',
        modelAnswer: 'Set explicit log retention policies (14–30 days for non-prod instead of "Never expire"), run `LOG_LEVEL=info` in production, drop noisy `/healthz` access logs at Fluent Bit or Nginx, and avoid emitting excessive high-cardinality custom metrics.',
        keyPoints: ['Explicit retention policies', 'Drop `/healthz` noise', 'Control `LOG_LEVEL` & custom metrics'],
      },
      {
        id: 'd14-tq-9',
        topic: 'SLO / Error Budget',
        question: 'Why is SLO-based alerting better than paging on CPU > 85%?',
        modelAnswer: 'High CPU does not automatically mean users are hurt (e.g., efficient batch processing), causing alert fatigue. Conversely, a service can return 100% HTTP 500s at 5% CPU! SLO burn-rate alerts page engineers strictly when customer-facing error or latency budgets are actively depleting.',
        keyPoints: ['Symptom-based vs cause-based alerts', 'Prevents alert fatigue', 'Catches low-CPU outages'],
      },
      {
        id: 'd14-tq-10',
        topic: 'Postmortems',
        question: 'What belongs in a strong blameless postmortem document?',
        modelAnswer: 'Executive summary & customer impact, exact UTC timeline, detection/mitigation/resolution durations (MTTD/MTTR), root cause and contributing factors (never blaming individuals), what went well, and owner-assigned preventive action items with deadlines.',
        keyPoints: ['Customer impact + timeline', 'MTTD/MTTR', 'Systemic root cause (blameless)', 'Tracked action items'],
      },
    ],
    commandTasks: [
      {
        id: 'd14-cmd-1',
        topic: 'Trivy Image Gate',
        prompt: 'Scan Docker image `cloudpulse:1.0` with Trivy, failing (`--exit-code 1`) only on fixable HIGH/CRITICAL vulnerabilities.',
        expectedCommand: 'trivy image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 1 cloudpulse:1.0',
        acceptedPatterns: ['trivy image.*--severity (HIGH,CRITICAL|CRITICAL,HIGH).*--ignore-unfixed.*--exit-code 1 cloudpulse:1\\.0', 'trivy image.*--exit-code 1.*--ignore-unfixed.*cloudpulse:1\\.0'],
        explanation: 'Standard production CI container security gate command.',
        hint: 'Use `trivy image`, `--severity`, `--ignore-unfixed`, and `--exit-code 1`.',
      },
      {
        id: 'd14-cmd-2',
        topic: 'Trivy SBOM',
        prompt: 'Generate a CycloneDX JSON SBOM named `sbom.cdx.json` for image `cloudpulse:1.0`.',
        expectedCommand: 'trivy image --format cyclonedx --output sbom.cdx.json cloudpulse:1.0',
        acceptedPatterns: ['trivy image.*--format cyclonedx.*(--output|-o) sbom\\.cdx\\.json cloudpulse:1\\.0'],
        explanation: 'Outputs a standard CycloneDX Software Bill of Materials.',
        hint: 'Use `--format cyclonedx --output sbom.cdx.json`.',
      },
      {
        id: 'd14-cmd-3',
        topic: 'Trivy IaC',
        prompt: 'Scan Terraform configuration files in `./infra/terraform` for misconfigurations.',
        expectedCommand: 'trivy config ./infra/terraform',
        acceptedPatterns: ['trivy config (\\./)?infra/terraform'],
        explanation: 'Runs built-in policy checks against Terraform HCL templates.',
        hint: 'Use `trivy config`.',
      },
      {
        id: 'd14-cmd-4',
        topic: 'Promtool',
        prompt: 'Validate `monitoring/prometheus.yml` syntax and referenced rule files.',
        expectedCommand: 'promtool check config monitoring/prometheus.yml',
        acceptedPatterns: ['promtool check config monitoring/prometheus\\.yml'],
        explanation: 'Catches YAML and scrape/rule syntax issues before reloading Prometheus.',
        hint: 'Use `promtool check config`.',
      },
      {
        id: 'd14-cmd-5',
        topic: 'Secrets',
        prompt: 'Scan the current directory for accidentally hardcoded secrets using Trivy.',
        expectedCommand: 'trivy fs --scanners secret .',
        acceptedPatterns: ['trivy fs.*--scanners secret.*\\.'],
        explanation: 'Detects leaked tokens, passwords, and private keys before commit/push.',
        hint: 'Use `trivy fs --scanners secret .`.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd14-tr-1',
        topic: 'Prometheus Targets',
        symptom: 'Grafana displays "No data" on all panels for `sample-app`.',
        question: 'How do you isolate whether the problem is in the app, Prometheus, or Grafana?',
        rootCause: 'Most often `prometheus.yml` uses `localhost:8080` instead of Docker DNS `sample-app:8080`, or the app `/metrics` endpoint fails.',
        resolutionSteps: [
          'Verify `curl http://localhost:8080/metrics` returns Prometheus text exposition.',
          'Check Prometheus targets API (`http://localhost:9090/api/v1/targets`) to confirm `health: "up"`.',
          'Test the exact PromQL expression inside Prometheus UI (`:9090/graph`) before inspecting Grafana datasource URL (`http://prometheus:9090`).',
        ],
      },
      {
        id: 'd14-tr-2',
        topic: 'Prometheus Memory',
        symptom: 'Prometheus pod gets OOMKilled repeatedly right after a new microservice release.',
        question: 'What is the most likely cause and fix?',
        rootCause: 'High-cardinality metric label (such as `request_id`, `user_id`, or unnormalized URL path `/orders/12345`) exploded active series count.',
        resolutionSteps: [
          'Inspect TSDB head series cardinality via Prometheus Status → TSDB Status.',
          'Identify the offending metric/label and drop or aggregate it temporarily via `metric_relabel_configs`.',
          'Fix the app instrumentation to use bounded route templates (`/orders/:id`).',
        ],
      },
      {
        id: 'd14-tr-3',
        topic: 'Trivy False Blocker',
        symptom: 'A release pipeline is blocked by a CRITICAL CVE with Status `will_not_fix` / no upstream patch.',
        question: 'How should you resolve this responsibly without turning off Trivy?',
        rootCause: 'Missing `--ignore-unfixed` policy or outdated base image carrying unpatched libraries.',
        resolutionSteps: [
          'First verify whether upgrading to a newer Alpine/distroless base image eliminates the library entirely.',
          'Confirm exploitability against actual app usage.',
          'If genuinely unfixable and non-exploitable, record a time-bounded entry in `.trivyignore` with justification and `exp:YYYY-MM-DD`.',
        ],
      },
      {
        id: 'd14-tr-4',
        topic: 'SonarQube',
        symptom: 'SonarQube Docker container crashes immediately with `vm.max_map_count [65530] is too low`.',
        question: 'Why does SonarQube fail on startup inside WSL2?',
        rootCause: 'Embedded Elasticsearch requires `vm.max_map_count >= 524288`.',
        resolutionSteps: [
          'Increase kernel limit via `sudo sysctl -w vm.max_map_count=524288` (or WSL2 root user).',
          'Restart SonarQube container and poll `http://localhost:9000/api/system/status`.',
        ],
      },
      {
        id: 'd14-tr-5',
        topic: 'OIDC CI Failure',
        symptom: 'GitHub Actions deploy fails with `Not authorized to perform sts:AssumeRoleWithWebIdentity`.',
        question: 'How do you pinpoint the trust policy mismatch?',
        rootCause: 'The JWT `sub` claim (`environment:prod`, `ref:refs/heads/main`, or repo name) does not match the IAM trust condition string.',
        resolutionSteps: [
          'Verify `permissions: id-token: write` exists in the workflow.',
          'Check exact `repo:<org>/<repo>:ref:refs/heads/<branch>` or `environment:<env>` syntax against AWS IAM trust policy.',
          'Confirm `aud` equals `sts.amazonaws.com`.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd14-sc-1',
        topic: 'Alert Storm',
        title: '500 PagerDuty Alerts During a Single Database Failover',
        scenario: 'When the primary PostgreSQL database restarted for 90 seconds, 12 microservices fired 500 separate alerts waking up the entire engineering org.',
        question: 'How would you redesign Alertmanager and Prometheus rules to turn 500 alerts into 1 actionable page?',
        modelSolution: 'Configure Alertmanager `group_by: ["cluster", "service"]` and `group_wait: 30s`, add **inhibition rules** suppressing downstream API `HighErrorRate` pages whenever `PostgresPrimaryDown` (`severity: critical`) is already firing, tune `for:` clauses appropriately, and page on SLO burn rate rather than individual pod flaps.',
        tradeoffs: ['Eliminates alert storms and fatigue', 'Requires careful inhibition rule testing so unrelated outages aren’t silently suppressed', 'Adds 30s `group_wait` latency before notification'],
      },
      {
        id: 'd14-sc-2',
        topic: 'Zero-Day Response',
        title: 'New Critical Zero-Day CVE Announced in OpenSSL',
        scenario: 'Security leadership asks within 30 minutes: "Which of our 60 production containers are vulnerable right now?"',
        question: 'How does a mature DevSecOps pipeline answer this in minutes?',
        modelSolution: 'Query the centralized catalog of CycloneDX SBOMs stored alongside every ECR/ACR release to identify exact impacted image digests instantly. Check continuous ECR Enhanced Scanning / Defender for Containers findings, bump base images, verify clean `trivy image` CI gates, roll out patched images gradually, and track remediation to 100% completion.',
        tradeoffs: ['Requires enforcing SBOM archival on every build upfront', 'Turns frantic manual triage into deterministic queries', 'Continuous registry scanning catches forgotten legacy services'],
      },
      {
        id: 'd14-sc-3',
        topic: 'Cost Optimization',
        title: 'Observability Bill Exceeds Application Compute Bill',
        scenario: 'A startup’s Elasticsearch + CloudWatch bill reached $9,000/mo while their EKS compute bill is only $6,000/mo.',
        question: 'How do you cut observability spend by 60%+ without going blind?',
        modelSolution: 'Drop `/healthz` and `DEBUG` noise in Fluent Bit before shipping, set explicit CloudWatch log retention (`14 days` non-prod / `30 days` prod), migrate hot operational logs from Elasticsearch to **Grafana Loki** backed by S3/Blob storage (archiving compliance logs to Glacier), and audit Prometheus/CloudWatch high-cardinality custom metrics.',
        tradeoffs: ['Major recurring cost reduction', 'Slightly slower full-text regex search on cold Loki chunks', 'Requires disciplined structured JSON logging standards'],
      },
    ],
    miniProject: {
      title: 'Add a `Latency Histogram` Metric & Alert to CloudPulse',
      prompt: 'Extend `app/server.js` to emit a Prometheus Histogram metric `http_request_duration_seconds_bucket` (buckets `0.05, 0.1, 0.25, 0.5, 1.0`), add a p95 latency panel to Grafana, and add a `HighLatencyP95` alert rule.',
      requirements: [
        'Emit valid Prometheus Histogram `_bucket`, `_sum`, and `_count` lines on `/metrics`.',
        'Verify `histogram_quantile(0.95, ...)` renders inside Prometheus UI and Grafana.',
        'Validate `alert-rules.yml` using `promtool check rules`.',
      ],
      acceptanceCriteria: [
        '`curl http://localhost:8080/metrics` outputs Histogram buckets with `le="+Inf"`.',
        '`promtool check rules monitoring/alert-rules.yml` reports `SUCCESS`.',
      ],
      estimatedMinutes: 30,
    },
  },
  interviews: [
    {
      id: 'd14-int-1',
      dayNumber: 14,
      category: 'Beginner',
      topic: 'DevSecOps Basics',
      question: 'What is the difference between SAST, SCA, and DAST?',
      modelAnswer: 'SAST (e.g., SonarQube) analyzes your own source code statically without running it to catch logic bugs, injection risks, and security hotspots. SCA (e.g., Trivy) scans third-party dependencies, lockfiles, and container OS layers against CVE databases. DAST (e.g., OWASP ZAP) tests a live running application externally over HTTP to catch runtime flaws like missing security headers or auth issues.',
      keyTerms: ['SAST', 'SCA', 'DAST', 'SonarQube', 'Trivy', 'OWASP ZAP'],
      followUpQuestion: 'Why shouldn’t you run active DAST scans against production?',
      followUpAnswer: 'Active payloads send malicious inputs that can corrupt database records, create spam entries, degrade performance, or trip WAF blocks. Always run active DAST strictly against isolated staging environments.',
    },
    {
      id: 'd14-int-2',
      dayNumber: 14,
      category: 'Intermediate',
      topic: 'IAM & OIDC',
      question: 'How would you eliminate all hardcoded AWS and Azure credentials from your CI/CD pipelines?',
      modelAnswer: 'Configure OIDC federation (`token.actions.githubusercontent.com` in AWS IAM / Federated Identity Credentials in Azure Entra ID). Scope trust policies tightly to specific repositories, branches, or deployment environments. Grant the assumed role least-privilege permissions only (e.g., ECR push + EKS deploy), and pull application runtime secrets from AWS Secrets Manager or Azure Key Vault.',
      keyTerms: ['OIDC', 'AssumeRoleWithWebIdentity', 'Entra Federated Identity', 'least privilege', 'Secrets Manager'],
      followUpQuestion: 'What happens if a pull request from a fork tries to assume your production IAM role?',
      followUpAnswer: 'AWS rejects it because the fork’s JWT `sub` claim does not match the trust policy’s `repo:org/app:ref:refs/heads/main` condition.',
    },
    {
      id: 'd14-int-3',
      dayNumber: 14,
      category: 'Advanced',
      topic: 'Observability & SLOs',
      question: 'Design an observability and SLO alerting architecture for a payment API handling 5,000 RPS on Kubernetes.',
      modelAnswer: 'Instrument apps with Prometheus metrics (RED golden signals: Counter for req/status, Histogram for latency buckets) and structured JSON logs (including `trace_id`). Scrape with Prometheus Agent remote-writing to HA storage (AMP/Thanos/Azure Managed Prometheus). Ship logs via Fluent Bit to Loki/S3 for cost control. Define SLOs (e.g., 99.95% success rate, p95 < 300ms) and trigger Alertmanager multi-window burn-rate alerts with inhibition rules and linked runbooks.',
      keyTerms: ['RED method', 'Histogram', 'Fluent Bit', 'Loki', 'SLO burn-rate', 'Alertmanager'],
      followUpQuestion: 'Why keep `trace_id` inside logs instead of Prometheus labels?',
      followUpAnswer: 'Every request has a unique `trace_id`. Putting it into Prometheus causes catastrophic cardinality explosion and OOM crashes; Loki/traces handle high-cardinality identifiers cleanly.',
    },
    {
      id: 'd14-int-4',
      dayNumber: 14,
      category: 'Scenario',
      topic: 'Supply Chain Security',
      question: 'A production Docker image contains 120 CVEs in a Trivy scan. Developers complain their release is blocked. How do you solve this permanently?',
      modelAnswer: 'First switch from bloated OS images (`node:20` / `ubuntu`) to slim multi-stage Alpine or distroless builds—this typically drops CVEs by 80–90%. Configure CI to gate on `--severity HIGH,CRITICAL --ignore-unfixed --exit-code 1` so only actionable vulnerabilities block merges. Archive CycloneDX SBOMs per release, and enforce expiry dates (`exp:YYYY-MM-DD`) in `.trivyignore` for documented exceptions.',
      keyTerms: ['multi-stage', 'distroless/alpine', '--ignore-unfixed', 'SBOM', '.trivyignore'],
      followUpQuestion: 'What protects you against CVEs discovered two weeks after deployment?',
      followUpAnswer: 'Continuous registry scanning (AWS ECR Enhanced Scanning / Microsoft Defender for Containers) re-evaluates stored images daily against new CVE advisories.',
    },
    {
      id: 'd14-int-5',
      dayNumber: 14,
      category: 'Troubleshooting',
      topic: 'Prometheus Scrape Failures',
      question: 'Your app is serving traffic normally, yet Prometheus shows `up == 0` and Grafana shows "No data". What is your step-by-step triage?',
      modelAnswer: '1) Open Prometheus Targets UI/API to read the exact scrape error (`connection refused`, `context deadline exceeded`, or `404`). 2) Test `curl http://<pod-or-service>:<port>/metrics` from inside the network to verify DNS, NetworkPolicy/SecurityGroup, and exposition format. 3) Check `scrape_timeout` if `/metrics` is slow. 4) Confirm Grafana datasource URL and time range once target returns `up == 1`.',
      keyTerms: ['up == 0', 'Targets API', 'NetworkPolicy', 'scrape_timeout', 'PromQL'],
      followUpQuestion: 'What causes a `context deadline exceeded` scrape error?',
      followUpAnswer: 'Either firewall/NetworkPolicy drops packets silently or the target’s `/metrics` endpoint takes longer than `scrape_timeout` (default 10s) to respond.',
    },
    {
      id: 'd14-int-6',
      dayNumber: 14,
      category: 'Command',
      topic: 'Trivy & PromQL Commands',
      question: 'Write the PromQL query for 5xx error percentage over 5 minutes, and the Trivy command to generate a CycloneDX SBOM.',
      modelAnswer: 'PromQL: `100 * sum(rate(http_requests_total{status=~"5.."}[5m])) / clamp_min(sum(rate(http_requests_total[5m])), 0.001)`. Trivy: `trivy image --format cyclonedx --output sbom.cdx.json <image:tag>`.',
      keyTerms: ['rate()', 'clamp_min', 'regex matcher =~', 'cyclonedx'],
      followUpQuestion: 'Why include `clamp_min` in the denominator?',
      followUpAnswer: 'To prevent division-by-zero (`NaN`) gaps in graphs and alert rules during zero-traffic periods.',
    },
    {
      id: 'd14-int-7',
      dayNumber: 14,
      category: 'Incident',
      topic: 'Alert Storm & Production 5xx Spike',
      question: 'At 2:00 AM, `HighErrorRate` fires (28% 5xx) right after a release. Walk through your P1 response until the blameless postmortem.',
      modelAnswer: '1) Acknowledge alert immediately and open the linked runbook. 2) Check Grafana release annotations + recent deploy; since 5xx spiked right after deploy, **roll back first** (`kubectl rollout undo` or revert pipeline) to stop customer bleed. 3) Verify 5xx rate drops below 1% and communicate status updates. 4) Pull correlated JSON logs (CloudWatch/Loki) for the failing commit to diagnose root cause offline. 5) Run a blameless postmortem adding canary rollouts, smoke tests, and improved pre-deploy checks.',
      keyTerms: ['mitigate first', 'rollback', 'MTTR', 'structured logs', 'blameless postmortem'],
      followUpQuestion: 'Why shouldn’t you spend 30 minutes debugging in production before rolling back?',
      followUpAnswer: 'Every minute of a 28% outage hurts real customers and burns SLO error budget. Restore stability immediately via rollback, then debug safely in staging.',
    },
  ],
  resources: [
    {
      title: 'Trivy Official Documentation (Aqua Security)',
      type: 'Official Docs',
      url: 'https://aquasecurity.github.io/trivy/',
      description: 'Reference for container, filesystem, Terraform/IaC misconfiguration, secret scanning, and SBOM generation.',
      technology: 'DevSecOps',
    },
    {
      title: 'SonarQube Official Documentation',
      type: 'Official Docs',
      url: 'https://docs.sonarsource.com/sonarqube-server/latest/',
      description: 'Guide to SAST analysis, bugs, vulnerabilities, security hotspots, quality gates, and CI integration.',
      technology: 'DevSecOps',
    },
    {
      title: 'Prometheus Official Documentation',
      type: 'Official Docs',
      url: 'https://prometheus.io/docs/introduction/overview/',
      description: 'Architecture, PromQL reference, exporters, alerting rules, and Alertmanager configuration.',
      technology: 'Monitoring',
    },
    {
      title: 'Grafana Official Documentation',
      type: 'Official Docs',
      url: 'https://grafana.com/docs/grafana/latest/',
      description: 'Provisioning datasources/dashboards as code, panels, alerting, and Loki log correlation.',
      technology: 'Monitoring',
    },
    {
      title: 'AWS CloudWatch User Guide',
      type: 'Official Docs',
      url: 'https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html',
      description: 'Metrics, Logs Insights queries, Container Insights, alarms, and retention governance on AWS.',
      technology: 'AWS',
    },
    {
      title: 'Azure Monitor Documentation',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/azure-monitor/overview',
      description: 'KQL Log Analytics, managed Prometheus on AKS, Action Groups, and Azure alerting.',
      technology: 'Azure',
    },
  ],
};
