import type { DayCurriculum } from '../../../../shared/types.js';

export const day11: DayCurriculum = {
  dayNumber: 11,
  slug: 'azure-pipelines-and-github-actions',
  title: 'Azure Pipelines and GitHub Actions',
  subtitle: 'Master cloud-native YAML CI/CD with OIDC security, approvals, artifacts, and deployments to ECR, ACR, EKS, AKS, and App Service',
  phase: 'Phase 3: CI/CD & Automation',
  estimatedHours: 8,
  difficulty: 'Intermediate',
  skills: ['CI/CD', 'Azure', 'AWS', 'Docker', 'Kubernetes', 'Git', 'DevSecOps'],
  overview:
    'Day 11 elevates your CI/CD mastery from self-hosted Jenkins to the two dominant cloud-native automation platforms: Azure Pipelines and GitHub Actions. You will architect multi-stage YAML pipelines, compare classic vs YAML release workflows, manage Microsoft-hosted/GitHub-hosted and self-hosted agents, handle variables and secrets securely using Azure Key Vault, GitHub Secrets, and passwordless OIDC federation, govern promotions with environments and manual approvals, and ship container images to ECR, ACR, EKS, AKS, and Azure App Service.',
  objectives: [
    'Author multi-stage Azure DevOps YAML pipelines using trigger, pr, pool, stages, jobs, steps, templates, and conditions.',
    'Compare Classic Release Pipelines vs Multi-Stage YAML Pipelines and select the right governance pattern.',
    'Configure Microsoft-hosted vs self-hosted agent pools, Variable Groups, Azure Key Vault integration, and GitHub Environment Secrets.',
    'Build reusable GitHub Actions workflows with matrix strategies, dependency caching, artifacts, concurrency cancellation, and OIDC federation.',
    'Design passwordless deployment workflows pushing Docker images to Amazon ECR and Azure Container Registry (ACR) and rolling out to EKS, AKS, and App Service.',
    'Optimize CI/CD minutes and reliability within Azure DevOps (1,800 min/month free) and GitHub Actions (2,000 min/month private free / unlimited public) quotas.',
  ],
  costWarning: {
    level: 'FREE_TIER',
    summary:
      'Both platforms offer generous free tiers: GitHub Actions provides 2,000 free Linux minutes/month on private repositories and unlimited free minutes on public repositories. Azure DevOps offers 1,800 free CI/CD minutes/month on 1 Microsoft-hosted parallel job (for private projects) after submitting the free parallelism request form.',
    estimatedCost: '$0.00 within free tier limits (cloud targets billed only if created)',
    cleanupReminder:
      'Delete any test AKS/EKS clusters, ACR/ECR repositories, or App Service plans immediately after finishing optional cloud deployment steps. Use dry-run/validation checks locally first so you stay inside free tiers.',
    tips: [
      'Use public GitHub practice repositories for unlimited free GitHub Actions minutes.',
      'Add concurrency cancellation in GitHub Actions so pushing a new commit cancels stale runs on the same PR branch.',
      'Remember Windows runners consume 2x minutes and macOS runners consume 10x minutes on GitHub Actions—default to ubuntu-latest.',
      'Submit the Azure DevOps free parallelism grant form early if you create a brand-new organization, as approval takes 1-2 business days.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: Azure Pipelines YAML', duration: '90 min', focus: 'YAML schema hierarchy, stages/jobs/steps, templates, build vs release, Classic vs YAML' },
    { block: 'Block 2: Agents, Variables & Secrets', duration: '75 min', focus: 'Hosted vs self-hosted pools, Variable Groups, Key Vault, GitHub Secrets, OIDC' },
    { block: 'Block 3: Artifacts & Governance', duration: '60 min', focus: 'Pipeline artifacts, Environments, deployment jobs, approvals, checks, rollbacks' },
    { block: 'Block 4: GitHub Actions Deep Dive', duration: '90 min', focus: 'Workflow YAML, events, matrix builds, caching, reusable workflows, permissions' },
    { block: 'Block 5: Cloud Deployments & Lab', duration: '135 min', focus: 'ECR/ACR/EKS/AKS/App Service patterns + hands-on dual CI/CD lab' },
    { block: 'Block 6: Assessment & Interviews', duration: '30 min', focus: '20 MCQs, technical Q&A, command tasks, troubleshooting, and interview prep' },
  ],
  architectureDiagram: `
                        [Git Push / Pull Request]
                                    |
          +-------------------------+-------------------------+
          |                                                   |
          v                                                   v
 [Azure Pipelines YAML]                            [GitHub Actions Workflow]
  - trigger / pr / pool                             - on / permissions / concurrency
  - Variable Groups + Key Vault                     - Environment Secrets + OIDC JWT
  - Stages: Build -> Scan -> Deploy                 - Jobs: Matrix Test -> Build -> Deploy
          |                                                   |
          +--------------------+         +--------------------+
                               |         |
                  (Workload Identity / OIDC Federation - Zero Static Keys!)
                               |         |
                               v         v
             +--------------------------------------------+
             |  Container Registries: Azure ACR / AWS ECR |
             +--------------------------------------------+
                               |         |
            +------------------+         +------------------+
            v                                               v
  [Azure AKS / App Service]                      [AWS EKS / ECS Service]
  (Environment Approval Gate)                    (Environment Approval Gate)
`,
  lessons: [
    {
      id: 'day11-lesson1',
      dayNumber: 11,
      orderIndex: 1,
      title: 'Azure DevOps Pipelines YAML Architecture & Build Pipelines',
      summary:
        'Master the Azure Pipelines YAML hierarchy (trigger, pool, stages, jobs, steps), compare Classic vs Multi-Stage YAML, and design DRY templates with caching and runtime parameters.',
      durationMinutes: 60,
      skills: ['CI/CD', 'Azure', 'Git', 'Docker'],
      introduction:
        'Azure DevOps Pipelines is Microsoft\'s enterprise CI/CD service integrating seamlessly with Azure Repos, GitHub, Azure Kubernetes Service (AKS), App Service, and even AWS via official toolkit extensions. Like Jenkinsfiles, modern Azure Pipelines live in version-controlled YAML (`azure-pipelines.yml`) directly inside your Git repository so every pipeline update undergoes pull request review alongside application code.',
      definition:
        'An Azure Pipeline YAML file defines an ordered execution hierarchy: `stages` represent major lifecycle phases (Build, Test, DeployStaging, DeployProd); each stage contains one or more `jobs` executing in parallel on separate agents; each job contains sequential `steps` made of built-in `task@version` extensions or inline `bash`/`script`/`pwsh` commands. Runtime `parameters` let users customize runs safely, while `templates` share reusable YAML across repositories.',
      whyNeeded:
        'Legacy Classic Build and Release UI pipelines store configuration hidden inside Azure DevOps web forms—making diffs hard to audit, branch experimentation risky, and disaster recovery slow. Multi-stage YAML brings build and release definitions together under Git version control, enables atomic changes where code and pipeline evolve in the same PR, and unlocks reusable templates enforcing company security standards across dozens of microservices.',
      howItWorksInternally:
        'When a commit matches your `trigger:` branch filter (or PR matches `pr:` rules), Azure DevOps compiles the YAML AST in two phases: **compile-time** (expanding `parameters`, `templates`, and `${{ ... }}` expressions before assigning agents) and **runtime** (allocating an agent from `pool:`, evaluating `condition:` expressions and `$[ ... ]` variables, downloading source code, running each step inside the agent workspace, and uploading logs/artifacts back to Azure DevOps). This two-phase engine explains why `${{ parameters.env }}` resolves at queue time while `$(Build.BuildId)` expands during step execution.',
      architecture:
        'A clean enterprise Azure Pipelines layout stores `azure-pipelines.yml` at the app repo root, calling shared step/job/stage templates stored in a dedicated `platform-pipeline-templates` Git repository referenced via `resources.repositories`. Build stages compile, unit test, cache dependencies (`Cache@2`), scan vulnerabilities, and publish immutable artifacts (`publish:`). Subsequent deployment stages consume those artifacts across environments without rebuilding.',
      components: [
        { name: 'trigger / pr', role: 'Defines CI branch push filters, path filters (include/exclude), and PR validation rules.' },
        { name: 'pool', role: 'Selects Microsoft-hosted vmImage (e.g., ubuntu-latest) or a named self-hosted agent pool.' },
        { name: 'stages', role: 'Top-level lifecycle boundaries (Build, QA, Staging, Prod) supporting dependsOn and conditions.' },
        { name: 'jobs', role: 'Units of execution scheduled onto one agent; multiple jobs inside a stage run concurrently.' },
        { name: 'steps', role: 'Sequential tasks (`Docker@2`, `UseNode@1`), inline `bash`/`pwsh`, or artifact `publish`/`download` shortcuts.' },
        { name: 'parameters & templates', role: 'Typed compile-time inputs and reusable YAML fragments (`extends`, `template`).' },
        { name: 'Cache@2', role: 'Caches npm, pip, Maven, or NuGet folders keyed by lockfile hash to cut build times.' },
      ],
      realWorldUseCases: [
        'Monorepo path-filtered CI triggering only the `services/payments/**` pipeline when payment code changes.',
        'Security platform team authoring a central `extends` template enforcing Trivy scans on 60 application repositories.',
        'Running parallel backend unit tests, frontend builds, and Terraform `validate` jobs inside one Build stage.',
        'Using runtime `parameters` for manual hotfix pipelines letting engineers pick target region and rollback version safely.',
      ],
      detailedExplanation:
        'Understanding **Classic vs Multi-Stage YAML** is a classic interview question. Classic Build and Classic Release pipelines separate CI (build artifacts) from CD (visual drag-and-drop stages in the UI). Some operations teams appreciate Classic Releases for quick visual inspection and ad-hoc cloning, but Classic lacks Git history, branch-specific pipeline edits, and code review. **Multi-Stage YAML** unifies CI and CD in one versioned file, supports Environment approvals/checks, enforces `extends` compliance templates, and is Microsoft\'s recommended direction for all new workloads.\n\nNotice also Azure Pipelines\' three variable syntaxes—mixing them up causes hours of frustration! **Template expressions `${{ ... }}`** run at compile time before any job starts (required for parameters, conditional YAML insertion, and `dependsOn`). **Runtime expressions `$[ ... ]`** evaluate right before a job/stage starts (ideal for `condition:` and cross-job output variables). **Macro syntax `$(var)`** expands right before each step executes.',
      practicalImplementation:
        'Start every repo with `azure-pipelines.yml` pinning `vmImage: ubuntu-latest`, explicit `trigger.branches.include: [main]`, path filters excluding `docs/**` and `*.md` (to save free minutes!), `Cache@2` keyed on `package-lock.json`, explicit `task@version` pins (never unpinned versions), and clean artifact publishing. Always validate YAML syntax in Azure DevOps ("Validate" button) or via the REST preview API before committing.',
      commands: [
        {
          command: 'az extension add --name azure-devops && az pipelines list --organization https://dev.azure.com/MY_ORG --project MY_PROJECT --output table',
          description: 'Install Azure DevOps CLI extension and list pipelines in a project.',
          explanation: 'Lets engineers inspect and trigger Azure Pipelines directly from WSL2 terminal or automation scripts.',
          expectedOutput: 'ID    Name              Folder    Status\n----  ----------------  --------  --------\n4     orders-api-ci-cd  \\         enabled',
        },
        {
          command: 'az pipelines run --name orders-api-ci-cd --branch main --organization https://dev.azure.com/MY_ORG --project MY_PROJECT',
          description: 'Queue an Azure Pipeline run on branch main via CLI.',
          explanation: 'Useful for smoke testing pipeline updates or automating downstream triggers.',
          expectedOutput: '"status": "notStarted", "sourceBranch": "refs/heads/main", "buildNumber": "20261225.1"',
        },
        {
          command: 'az pipelines runs list --pipeline-ids 4 --top 5 --output table',
          description: 'Inspect the 5 most recent runs, status, and results for pipeline ID 4.',
          explanation: 'Provides fast terminal visibility into pass/fail history without leaving VS Code.',
          expectedOutput: 'ID    Number       Status     Result     Source Branch\n----  -----------  ---------  ---------  ---------------\n128   20261225.1   completed  succeeded  refs/heads/main',
        },
        {
          command: 'yamllint azure-pipelines.yml',
          description: 'Catch indentation, duplicate key, and formatting bugs locally in WSL2.',
          explanation: 'Eliminates trivial YAML syntax commits before pushing to Azure Repos or GitHub.',
          expectedOutput: '(Exit code 0 with zero errors)',
        },
      ],
      configurationExamples: [
        {
          title: 'Multi-Stage Azure Pipelines YAML with Caching & Parameters',
          filename: 'azure-pipelines.yml',
          language: 'yaml',
          code: `trigger:
  branches:
    include: [main]
  paths:
    exclude: ['docs/**', '*.md']

pr:
  branches:
    include: [main]

parameters:
  - name: deployEnvironment
    displayName: 'Target Environment'
    type: string
    default: 'staging'
    values: ['staging', 'prod']

variables:
  nodeVersion: '22.x'
  artifactName: 'app-dist'

pool:
  vmImage: 'ubuntu-latest'

stages:
  - stage: Build
    displayName: 'Build & Verify'
    jobs:
      - job: TestAndPackage
        displayName: 'Test, Cache & Publish'
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '\$(nodeVersion)'
            displayName: 'Use Node.js \$(nodeVersion)'

          - task: Cache@2
            inputs:
              key: 'npm | "\$(Agent.OS)" | package-lock.json'
              path: '\$(Pipeline.Workspace)/.npm'
            displayName: 'Cache npm packages'

          - bash: |
              npm ci --cache \$(Pipeline.Workspace)/.npm --prefer-offline
              npm test
            displayName: 'Install & Run Unit Tests'

          - publish: '\$(Build.SourcesDirectory)/dist'
            artifact: '\$(artifactName)'
            displayName: 'Publish Pipeline Artifact'

  - stage: Deploy
    displayName: 'Deploy to \${{ parameters.deployEnvironment }}'
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: DeployApp
        environment: '\${{ parameters.deployEnvironment }}'
        strategy:
          runOnce:
            deploy:
              steps:
                - bash: echo "Deploying build \$(Build.BuildId) to \${{ parameters.deployEnvironment }}"
                  displayName: 'Deploy Verified Artifact'`,
          explanation: 'Illustrates compile-time `${{ parameters }}`, runtime `condition:`, macro `$(var)`, path-filtered triggers, dependency caching, artifact publishing, and an environment-gated deployment job.',
        },
      ],
      commonErrors: [
        {
          error: 'No hosted parallelism has been purchased or granted',
          cause: 'New Azure DevOps organizations start with 0 Microsoft-hosted parallel jobs until the free grant is requested.',
          fix: 'Submit Microsoft\'s free parallelism request form (aka.ms/azpipelines-parallelism-request) or attach a self-hosted WSL2/VM agent.',
        },
        {
          error: 'Unrecognized value: parameters inside runtime condition',
          cause: 'Mixing compile-time `${{ }}` syntax incorrectly with runtime `$( )` syntax inside a condition expression.',
          fix: 'Remember `${{ parameters.x }}` expands at compile time, while runtime variables use `variables[\'x\']` inside `condition:` (without `$(...)`).',
        },
        {
          error: 'Stage Deploy runs on feature branches unexpectedly',
          cause: 'Missing `condition: and(succeeded(), eq(variables[\'Build.SourceBranch\'], \'refs/heads/main\'))` on the Deploy stage.',
          fix: 'Add an explicit branch condition on deployment stages or enforce Branch Control checks on the Azure DevOps Environment.',
        },
      ],
      troubleshooting: [
        'Use the "Download logs" zip or set system.debug = true (diagnostic checkbox on Run Pipeline) to inspect step-by-step variable expansion.',
        'Open the Azure DevOps YAML editor and click "More actions -> Download full YAML" to inspect the fully expanded post-template YAML compiled by the engine.',
        'Verify indentation strictly uses 2 spaces (never tabs) and quote strings starting with `$`, `*`, or `:`.',
      ],
      securityBestPractices: [
        'Use `extends` templates locked via Azure DevOps Checks so application repos cannot strip mandatory security scan stages.',
        'Never run `env` or `printenv` blindly in scripts—though secrets are masked, diagnostic dumps risk leaking non-secret config or tokens.',
        'Exclude markdown/docs paths from `trigger:` to avoid burning CI minutes and exposing agents unnecessarily.',
      ],
      awsExamples: {
        title: 'Azure Pipelines Deploying to AWS via AWS Toolkit',
        description: 'Install the "AWS Toolkit for Azure DevOps" marketplace extension to run tasks like `ECRPushImage@1` and `AWSShellScript@1` authenticated via an AWS Service Connection.',
        example: '- task: ECRPushImage@1\n  inputs:\n    awsCredentials: "aws-oidc-prod"\n    regionName: "ap-south-1"\n    imageSource: "imagename"\n    sourceImageName: "orders-api"\n    repositoryName: "orders-api"',
      },
      azureEquivalents: {
        title: 'Native Azure Pipelines -> Azure Cloud Integration',
        description: 'Azure Pipelines connects natively to Azure Resource Manager via `AzureCLI@2`, `Docker@2`, `AzureWebAppContainer@1`, and `KubernetesManifest@1` using Workload Identity Federation service connections.',
        example: '- task: AzureCLI@2\n  inputs:\n    azureSubscription: "azure-wif-prod"\n    scriptType: "bash"\n    inlineScript: "az acr login --name myacr && az aks get-credentials -g rg-prod -n aks-prod"',
      },
      interviewQuestions: [
        {
          question: 'Explain the difference between `${{ var }}`, `$[ var ]`, and `$(var)` in Azure Pipelines YAML.',
          answer: '`${{ ... }}` is compile-time template syntax resolved before agents start (used for parameters, templates, and conditional YAML blocks). `$[ ... ]` is runtime expression syntax evaluated at job/stage start (used for conditions and dynamic output vars). `$(var)` is macro syntax substituted just before each step runs.',
        },
        {
          question: 'Why do most teams prefer Multi-Stage YAML over Classic Release Pipelines?',
          answer: 'Multi-Stage YAML versions both build and deployment definitions in Git alongside app code, enables PR review and branch testing, eliminates UI drift, and supports `extends` compliance templates. Classic Release pipelines still appear in legacy enterprises for visual drag-and-drop simplicity.',
        },
      ],
      practicalAssignment: {
        title: 'Refactor a Build + Deploy Workflow to Multi-Stage YAML',
        objective: 'Write a valid `azure-pipelines.yml` separating CI Build and conditional CD Deploy stages.',
        steps: [
          'Author `azure-pipelines.yml` with path-filtered `trigger:`, `Cache@2`, `Build` stage, and `Deploy` stage guarded to `refs/heads/main`.',
          'Add a typed runtime parameter `deployEnvironment` with values `staging` and `prod`.',
          'Run `yamllint azure-pipelines.yml` locally and verify zero warnings or syntax errors.',
        ],
        deliverable: 'Validated `azure-pipelines.yml` ready to commit to Azure DevOps or GitHub.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day11-lesson2',
      dayNumber: 11,
      orderIndex: 2,
      title: 'Agents, Pools, Variables, Variable Groups & Secrets Security',
      summary:
        'Choose correctly between hosted and self-hosted agents, organize variables and Variable Groups, and eliminate static cloud keys using Azure Key Vault, GitHub Secrets, and OIDC federation.',
      durationMinutes: 60,
      skills: ['CI/CD', 'Azure', 'AWS', 'DevSecOps'],
      introduction:
        'Where your pipeline runs—and how it authenticates to cloud APIs—determines both performance and blast radius. Hosted runners give zero-maintenance fresh VMs, while self-hosted agents unlock private VPC/VNet access and GPU/custom hardware. Even more importantly, modern CI/CD replaces long-lived static secrets with **Workload Identity Federation (OIDC)**, issuing short-lived cryptographic tokens that expire minutes after a job finishes.',
      definition:
        'An **Agent Pool** groups worker machines sharing capabilities (`ubuntu-latest` Microsoft-hosted/GitHub-hosted or custom self-hosted Linux VMs/containers). **Variable Groups** centralize reusable key-value pairs and secrets in Azure DevOps Library across multiple pipelines and can link directly to **Azure Key Vault**. **OIDC (OpenID Connect) Federation** lets GitHub Actions or Azure Pipelines exchange a signed short-lived JWT identity token directly for temporary AWS IAM STS credentials or Microsoft Entra ID access tokens—zero static passwords or client secrets stored anywhere.',
      whyNeeded:
        'Static AWS access keys (`AKIA...`) and Azure Service Principal client secrets stored in CI/CD expire unexpectedly, cause outages during rotation, and remain valid if leaked in logs. OIDC removes static secrets entirely. Meanwhile, self-hosted agents solve private-network deployment requirements (e.g., deploying to a private EKS/AKS endpoint unreachable from public internet runners).',
      howItWorksInternally:
        'When a pipeline authenticates via **OIDC**, the runner requests a signed JWT from the CI provider\'s OIDC issuer (e.g., `token.actions.githubusercontent.com` or `vstoken.dev.azure.com`). Claims inside the JWT encode the exact repository, branch, environment, or service connection (`sub: repo:myorg/myapi:environment:prod`). The runner posts that JWT to AWS STS (`AssumeRoleWithWebIdentity`) or Microsoft Entra ID. The cloud provider validates the signature against the issuer\'s public JWKS endpoint and verifies your trust policy strictly matches `sub`/`aud` before returning a short-lived token valid for ~15-60 minutes.',
      architecture:
        'Combine agent isolation and identity hygiene: use **hosted runners** for public builds, linting, and pushing to public/cloud endpoints; use **self-hosted ephemeral runners** inside private subnets (Azure VMSS or AWS EC2/EKS ARC runners) for private database migrations and private cluster deploys. Store non-sensitive config in YAML/Variable Groups, store rotating app secrets in Azure Key Vault / AWS Secrets Manager, and authenticate CI/CD itself exclusively via **OIDC / Workload Identity Federation** scoped per environment (`staging` vs `prod`).',
      components: [
        { name: 'Microsoft-hosted / GitHub-hosted Runners', role: 'Fresh ephemeral VMs provisioned per job, auto-patched, torn down afterward (zero idle cost).' },
        { name: 'Self-hosted Agents / VMSS / ARC', role: 'Customer-managed Linux/Windows workers inside private VNets/VPCs with warm caches or custom hardware.' },
        { name: 'Variable Groups (Azure DevOps)', role: 'Shared sets of pipeline variables stored in Library, optionally synced live from Azure Key Vault.' },
        { name: 'Service Connections', role: 'Authorized bindings connecting Azure Pipelines to Azure (WIF/OIDC), AWS, ACR, or Kubernetes.' },
        { name: 'GitHub Secrets & Environment Secrets', role: 'Encrypted secrets scoped at Repo, Org, or Environment level (environment secrets unlock only after approvals).' },
        { name: 'OIDC / Workload Identity Federation', role: 'Passwordless JWT-to-STS/Entra token exchange eliminating long-lived static cloud credentials.' },
      ],
      realWorldUseCases: [
        'Linking an Azure Key Vault directly to an Azure DevOps Variable Group so rotating a Redis password requires zero pipeline edits.',
        'Configuring GitHub Actions OIDC trust policies so only the `main` branch inside the `prod` Environment can assume the AWS Prod Deploy Role.',
        'Deploying self-hosted Azure Pipelines agents inside an Azure VNet private subnet to run `kubectl apply` against a Private AKS API server.',
        'Running Actions Runner Controller (ARC) on EKS so GitHub Actions self-hosted pods autoscale dynamically with Spot capacity.',
      ],
      detailedExplanation:
        'Understand the **secret mapping trap** in both platforms! In Azure Pipelines, secret variables inside Variable Groups or Key Vault are **NOT** automatically mapped into child bash/script environment variables for security reasons—you must explicitly declare `env: { MY_SECRET: $(mySecret) }` on the step using it. Similarly, in GitHub Actions, secrets are not automatically exported into `run:` shell processes unless mapped via `env:`. \n\nWhen scoping secrets, remember the **least-privilege hierarchy**: prefer **Environment Secrets** (bound to `staging` or `prod` protection rules) over Repository Secrets, and **never expose production secrets or OIDC deploy roles to fork pull requests**. On GitHub Actions, `pull_request` events from forks intentionally withhold secrets and grant read-only `GITHUB_TOKEN` permissions—avoid using `pull_request_target` with unchecked PR code checkout, which is a notorious CI/CD supply-chain exploit vector.',
      practicalImplementation:
        'In Azure DevOps, create a Service Connection using **Workload identity federation (automatic)** rather than Service Principal (manual secret). In GitHub, create an IAM OIDC Identity Provider for `token.actions.githubusercontent.com` in AWS (or Federated Credential in Azure Entra ID) with a tight subject filter like `repo:ORG/REPO:environment:prod`. Pass only non-secret identifiers (`AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AWS_ROLE_ARN`) as repo variables or secrets—no private keys required.',
      commands: [
        {
          command: 'az pipelines variable-group create --name shared-staging-vars --authorize false --variables ENV=staging REGION=centralindia --output table',
          description: 'Create an Azure DevOps Variable Group without blindly authorizing all pipelines.',
          explanation: 'Setting `--authorize false` enforces explicit pipeline approval before any job can read the Variable Group.',
          expectedOutput: 'ID    Name                 Type    Description\n----  -------------------  ------  -------------\n7     shared-staging-vars  Vsts',
        },
        {
          command: 'aws iam list-open-id-connect-providers --output table',
          description: 'Verify whether GitHub Actions OIDC identity provider is already registered in AWS IAM.',
          explanation: 'Required once per AWS account before GitHub Actions workflows can assume IAM roles passwordlessly.',
          expectedOutput: 'arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com',
        },
        {
          command: 'az ad app federated-credential list --id <APP_CLIENT_ID> --output table',
          description: 'Inspect Entra ID federated credentials allowing GitHub Actions or Azure Pipelines OIDC logins.',
          explanation: 'Audits which exact repository branches or environments are trusted to assume an Azure identity.',
          expectedOutput: 'Name             Issuer                                        Subject\n---------------  --------------------------------------------  ----------------------------------\ngha-prod-deploy  https://token.actions.githubusercontent.com   repo:myorg/app:environment:prod',
        },
        {
          command: 'gh secret set API_ENDPOINT --env staging --body "https://staging.example.com" --repo myorg/myrepo',
          description: 'Store an Environment-scoped secret securely in GitHub Actions via GitHub CLI.',
          explanation: 'Scopes the secret strictly to jobs targeting `environment: staging` rather than every branch workflow.',
          expectedOutput: '✓ Set Actions secret API_ENDPOINT for myorg/myrepo',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS IAM OIDC Trust Policy for GitHub Actions (Environment-Locked)',
          filename: 'aws-oidc-trust-policy.json',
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
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:myorg/orders-api:environment:prod"
        }
      }
    }
  ]
}`,
          explanation: 'Restricts AWS STS role assumption strictly to GitHub Actions runs executing inside the protected `prod` environment of `myorg/orders-api`—blocking forks, feature branches, and other repos.',
        },
        {
          title: 'Azure DevOps Key Vault Variable Group + Explicit Secret Mapping',
          filename: 'azure-kv-stage.yml',
          language: 'yaml',
          code: `variables:
  - group: 'kv-orders-prod'   # Linked directly to Azure Key Vault in Library

steps:
  - bash: |
      set -euo pipefail
      echo "Connecting to DB using injected secret (length: \${#DB_PASSWORD})"
    env:
      DB_PASSWORD: \$(db-password-secret)
    displayName: 'Use Key Vault Secret Safely'`,
          explanation: 'Shows explicit `env:` mapping required for secret variables in Azure Pipelines bash steps so they remain masked and scoped.',
        },
      ],
      commonErrors: [
        {
          error: 'Could not assume role with OIDC: Not authorized to perform sts:AssumeRoleWithWebIdentity',
          cause: 'Mismatch in JWT `sub` claim (e.g., trust policy expects `ref:refs/heads/main` while workflow declares `environment: prod`).',
          fix: 'Note that when a job declares `environment:`, GitHub changes the `sub` claim to `repo:ORG/REPO:environment:<name>`. Update the trust policy condition to match exactly.',
        },
        {
          error: 'Bash script sees empty string for secret variable from Azure Key Vault / Variable Group',
          cause: 'Azure Pipelines does not auto-expose secret variables into shell script environments.',
          fix: 'Explicitly map it under `env:` on the script/bash step (`MY_SECRET: $(mySecret)`).',
        },
        {
          error: 'Self-hosted agent shows "Offline" after VM restart',
          cause: 'Agent was started interactively with `./run.sh` instead of installed as a systemd service.',
          fix: 'Install it as a service via `sudo ./svc.sh install && sudo ./svc.sh start` so it survives reboots automatically.',
        },
      ],
      troubleshooting: [
        'In GitHub Actions, set repository secret `ACTIONS_STEP_DEBUG=true` only briefly to trace OIDC/step issues, then delete it.',
        'Verify your Azure Key Vault firewall allows Azure DevOps hosted agent IPs or use a self-hosted agent inside the VNet with a Private Endpoint.',
        'Never store a wildcard `"token.actions.githubusercontent.com:sub": "repo:myorg/*:*"` in production IAM trust policies—pin exact org, repo, and environment.',
      ],
      securityBestPractices: [
        'Always grant minimal `permissions:` in GitHub Actions workflows (e.g., `contents: read`, `id-token: write` only on the deploy job).',
        'Enable "Require approval for all pipelines" on Azure DevOps Service Connections and Variable Groups.',
        'Run self-hosted agents on ephemeral single-use VMs/pods for public repositories so untrusted PRs cannot persist malware between runs.',
        'Rotate any legacy Service Principal secrets while migrating every pipeline to Workload Identity Federation (OIDC).',
      ],
      awsExamples: {
        title: 'GitHub Actions -> AWS OIDC (aws-actions/configure-aws-credentials@v4)',
        description: 'Official AWS action exchanging the GitHub OIDC JWT for short-lived STS credentials automatically when `id-token: write` permission is granted.',
        example: '- uses: aws-actions/configure-aws-credentials@v4\n  with:\n    role-to-assume: arn:aws:iam::123456789012:role/gha-ecr-deploy\n    aws-region: ap-south-1',
      },
      azureEquivalents: {
        title: 'GitHub Actions -> Azure OIDC (azure/login@v2)',
        description: 'Authenticates passwordlessly to Microsoft Entra ID using federated credentials with `client-id`, `tenant-id`, and `subscription-id`—zero `creds` JSON secret required.',
        example: '- uses: azure/login@v2\n  with:\n    client-id: ${{ vars.AZURE_CLIENT_ID }}\n    tenant-id: ${{ vars.AZURE_TENANT_ID }}\n    subscription-id: ${{ vars.AZURE_SUBSCRIPTION_ID }}',
      },
      interviewQuestions: [
        {
          question: 'How does OIDC federation improve CI/CD security compared to static AWS access keys or Azure client secrets?',
          answer: 'OIDC eliminates long-lived credentials stored in CI/CD entirely. Instead, the CI provider mints a short-lived signed JWT encoding repo/branch/environment claims; AWS STS or Entra ID validates the signature and trust policy and returns temporary credentials expiring in under an hour. Even if a log leaks, there is no reusable key to steal or rotate.',
        },
        {
          question: 'What is the subtle trap with GitHub\'s OIDC `sub` claim when you add `environment: prod` to a job?',
          answer: 'Adding `environment: prod` switches the JWT `sub` claim from `repo:org/repo:ref:refs/heads/main` to `repo:org/repo:environment:prod`. If your IAM trust policy or Entra federated credential still matches the branch ref, STS/Entra rejects the login until updated.',
        },
      ],
      practicalAssignment: {
        title: 'Design an OIDC-First Secret Matrix',
        objective: 'Map every secret and identity across staging and production without using a single static cloud key.',
        steps: [
          'Write an AWS IAM OIDC trust policy locked to `environment: staging` and another locked to `environment: prod`.',
          'Document which values belong in plain variables, Key Vault/Secrets Manager, and Environment Secrets.',
          'List exact GitHub Actions `permissions:` blocks needed for Build job vs Deploy job.',
        ],
        deliverable: 'Markdown security specification `oidc-secret-matrix.md` plus valid `aws-oidc-trust-policy.json`.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day11-lesson3',
      dayNumber: 11,
      orderIndex: 3,
      title: 'Multi-Stage Release Pipelines, Artifacts, Environments & Approvals',
      summary:
        'Promote immutable artifacts safely from Build to Production using Pipeline Artifacts, deployment jobs, rolling/canary strategies, manual approvals, branch controls, and automated checks.',
      durationMinutes: 55,
      skills: ['CI/CD', 'Azure', 'DevSecOps'],
      introduction:
        'Building software quickly means little if a bad release takes down production on Friday afternoon. Release engineering separates **artifact creation** ("build once") from **controlled promotion** ("deploy many") using immutable artifacts, Environment boundaries, automated checks, manual sign-off gates, and safe rollout strategies.',
      definition:
        'A **Pipeline Artifact** is a versioned, immutable bundle (tarball, compiled binary, Helm chart, Terraform plan, or container image digest) passed between stages without rebuilding. An **Environment** in Azure DevOps or GitHub Actions is a logical deployment target (`dev`, `staging`, `prod`) with audit deployment history, exclusive locks, and protection rules (**Approvals**, **Branch Control**, **Business Hours**, **Required Wait Timer**, and **REST API health gates**).',
      whyNeeded:
        'Rebuilding source code separately for staging and production breaks parity: a newly published npm dependency or patched base image can silently alter prod bits after staging passed. Environments + Approvals also satisfy SOC2/ISO27001 separation-of-duties audits by proving an authorized peer reviewed every production release and logging exact commit, approver, timestamp, and artifact version.',
      howItWorksInternally:
        'In Azure Pipelines, declaring a **`deployment:` job** (instead of a regular `job:`) binds that stage to an Environment resource. Before allocating an agent for the deployment job, Azure DevOps evaluates every configured **Approval & Check**: checks pause execution without consuming agent minutes! Once approved, the deployment job auto-downloads pipeline artifacts into `$(Pipeline.Workspace)/<artifact-name>` and runs lifecycle hooks (`preDeploy`, `deploy`, `routeTraffic`, `postRouteTraffic`, `on.failure`, `on.success`) matching your strategy (`runOnce`, `rolling`, or `canary`).',
      architecture:
        'Model promotion as a strict directed chain: `Build` (produces immutable image tag/digest or tarball) -> `Dev` (auto-deploy + smoke tests) -> `Staging` (auto-deploy + integration/load tests) -> `Prod` (Environment gate: Branch Control `refs/heads/main` + Exclusive Lock + Manual Approver + Business Hours check -> Canary 20% -> Smoke Check -> 100%). On failure, `on.failure` triggers automated rollback to the previous known-good revision.',
      components: [
        { name: 'Pipeline Artifacts vs Build Artifacts', role: 'Pipeline Artifacts are newer, faster, deduplicated, and recommended for inter-stage passing in Azure Pipelines.' },
        { name: 'deployment: Job', role: 'Special Azure Pipelines job linking to an Environment, recording history, and auto-downloading artifacts.' },
        { name: 'Deployment Strategies', role: '`runOnce` (standard deploy), `rolling` (batch VM updates), and `canary` (gradual % traffic validation).' },
        { name: 'Approvals & Checks', role: 'Manual reviewers, Branch Control, Business Hours, Exclusive Lock, Invoke REST API, and Required Template checks.' },
        { name: 'GitHub Environment Protection', role: 'Required reviewers, wait timer (0-43,200 min), and deployment branch/tag policies.' },
        { name: 'Exclusive Lock Check', role: 'Prevents two concurrent pipeline runs from deploying simultaneously to the same environment.' },
      ],
      realWorldUseCases: [
        'Preventing race conditions during Terraform applies or Kubernetes Helm upgrades using Exclusive Lock checks.',
        'Restricting Production deployments to Mon-Thu 09:00-17:00 IST using Azure DevOps Business Hours checks.',
        'Gating a production GitHub Actions deploy on 2 SRE reviewers plus a 10-minute wait timer after staging passes.',
        'Auto-invoking a ServiceNow change ticket REST API check before approving regulated fintech deployments.',
      ],
      detailedExplanation:
        'Remember that **Classic Release Pipelines** vs **Multi-Stage YAML** differ sharply on artifacts and rollback UI: Classic Releases offer a one-click "Redeploy previous release" matrix view across Dev/QA/Prod, whereas Multi-Stage YAML gives superior Git traceability, `extends` compliance templates, and unified CI+CD PR validation. On Azure DevOps, you achieve instant rollback in YAML either by re-running a previous green pipeline run (triggering just the `Prod` stage against the old artifact!) or by passing a pinned `imageTag` parameter to a fast Helm/App Service rollback workflow.\n\nA huge operational bonus of Environment **Approvals** on both Azure DevOps and GitHub Actions is **zero wasted agent minutes**: paused approval gates do NOT hold an agent VM running (unlike putting a manual `input{}` inside a Jenkins `agent` block!).',
      practicalImplementation:
        'Always create `staging` and `prod` Environments before writing your first deployment job. On `prod`, enable: (1) Allowed branches: `refs/heads/main` only; (2) Required reviewers (at least 1 peer); (3) Exclusive lock (latest-only queue) so two rapid merges never collide mid-rollout. Publish build outputs once in the Build stage and verify deployment stages download the artifact without running `npm build` again.',
      commands: [
        {
          command: 'gh api -X PUT repos/MY_ORG/MY_REPO/environments/prod -f wait_timer=5',
          description: 'Create or configure a GitHub Environment named `prod` with a 5-minute wait timer.',
          explanation: 'Automates consistent environment protection setup across repositories via GitHub REST API.',
          expectedOutput: '{"name":"prod","protection_rules":[{"type":"wait_timer","wait_timer":5}]}',
        },
        {
          command: 'az pipelines runs artifact list --run-id 128 --output table',
          description: 'List published artifacts attached to an Azure Pipelines run.',
          explanation: 'Verifies immutable bundles exist and checks container/artifact names before debugging download failures.',
          expectedOutput: 'Name       Resource Type\n---------  --------------\napp-dist   PipelineArtifact',
        },
        {
          command: 'gh run download 987654321 --name app-dist --dir ./downloaded-artifact',
          description: 'Download a GitHub Actions workflow artifact locally in WSL2 for inspection.',
          explanation: 'Lets engineers inspect exact compiled bundles or Trivy SARIF reports generated in CI.',
          expectedOutput: '(Downloads extracted artifact contents into ./downloaded-artifact)',
        },
      ],
      configurationExamples: [
        {
          title: 'Azure DevOps Canary Deployment Strategy with Lifecycle Hooks',
          filename: 'azure-canary-deploy.yml',
          language: 'yaml',
          code: `- stage: DeployProd
  displayName: 'Production Canary Rollout'
  dependsOn: DeployStaging
  jobs:
    - deployment: ProdCanary
      environment: 'prod'
      strategy:
        canary:
          increments: [20, 100]
          preDeploy:
            steps:
              - bash: echo "Snapshot current prod revision before canary"
          deploy:
            steps:
              - bash: echo "Deploying \$(strategy.increment)% traffic for build \$(Build.BuildId)"
          postRouteTraffic:
            steps:
              - bash: echo "Running synthetic health check against canary endpoint..."
          on:
            failure:
              steps:
                - bash: echo "ALERT: Rolling back prod to previous healthy revision!"
            success:
              steps:
                - bash: echo "Canary rollout completed cleanly!"`,
          explanation: 'Executes a staged 20% -> 100% canary deployment bound to the `prod` Environment with automated health validation and explicit failure rollback hook.',
        },
      ],
      commonErrors: [
        {
          error: 'Could not find artifact named "drop" during download step',
          cause: 'Artifact name mismatch between `publish:` (`artifact: app-dist`) and `download:` step.',
          fix: 'Verify exact case-sensitive artifact name and check that the upstream Build stage actually succeeded and published non-empty files.',
        },
        {
          error: 'Production deployment approved but immediately failed Branch Control check',
          cause: 'Engineer manually triggered the pipeline from a feature branch instead of `main`.',
          fix: 'Merge the change to `main` first so the Environment\'s `refs/heads/main` Branch Control policy passes.',
        },
        {
          error: 'Two simultaneous commits corrupted deployment state during rollout',
          cause: 'Missing Exclusive Lock check / concurrency group on the production Environment.',
          fix: 'Enable Exclusive Lock in Azure DevOps Environment Checks (or `concurrency: { group: deploy-prod, cancel-in-progress: false }` in GitHub Actions).',
        },
      ],
      troubleshooting: [
        'Inspect Azure DevOps Environments -> `prod` -> Approvals and checks logs to see which check paused or rejected a run.',
        'Remember `concurrency: cancel-in-progress: true` is great for PR CI builds, but set `cancel-in-progress: false` for production deployments so active deploys never get killed halfway!',
        'Verify artifact retention days in project settings so you can always inspect or redeploy recent releases.',
      ],
      securityBestPractices: [
        'Always pair manual Production approval with Branch Control (`main` only) so no one approves an unreviewed feature branch by mistake.',
        'Disapprove self-approval ("Allow approvers to approve their own runs" = OFF) in regulated production environments.',
        'Sign or checksum published artifacts (or use container image SHA256 digests) to guarantee tamper-proof promotion.',
      ],
      awsExamples: {
        title: 'AWS CodePipeline Manual Approval & CodeDeploy Canary',
        description: 'AWS CodePipeline inserts a Manual Approval Action (with SNS email/Slack notifications) between Staging and Prod, triggering CodeDeploy `Linear10PercentEvery1Minute` or `Canary10Percent5Minutes` with automatic CloudWatch alarm rollback.',
        example: 'CodePipeline Stage (Prod): Manual Approval -> CodeDeploy ECS Canary10Percent5Minutes -> CloudWatch Alarm Auto-Rollback.',
      },
      azureEquivalents: {
        title: 'Azure DevOps Environments + Deployment Slots',
        description: 'Pair Azure DevOps `prod` Environment approval gates with Azure App Service Deployment Slots (`staging` -> `swap` -> `production`) for zero-downtime swaps and instant reverse-swap rollback.',
        example: 'Deploy container to App Service slot "staging" -> Smoke test slot URL -> Approval Gate -> Swap staging <-> production.',
      },
      interviewQuestions: [
        {
          question: 'Why should `cancel-in-progress` be `true` for PR CI checks but `false` for Production deployments?',
          answer: 'Canceling an outdated PR test run saves CI minutes and gives faster feedback on the latest commit. Killing a production deployment mid-flight leaves half-applied Helm releases, locked Terraform state, or mismatched DB schemas—so production concurrency must queue (`cancel-in-progress: false`) rather than abort.',
        },
        {
          question: 'Does waiting for a manual approval inside an Azure DevOps or GitHub Actions Environment burn free CI/CD minutes?',
          answer: 'No. Approvals and checks are evaluated by the platform control plane before an agent VM is allocated, so waiting hours or days for sign-off costs zero runner minutes.',
        },
      ],
      practicalAssignment: {
        title: 'Configure Environment Gates & Artifact Promotion',
        objective: 'Create staging and prod Environments enforcing branch lock, approval, and artifact reuse without rebuilding.',
        steps: [
          'Define a two-stage artifact promotion flow where Stage 1 builds/publishes `app-dist` and Stage 2 downloads it.',
          'Configure `prod` Environment protection rules: allowed branch `main`, 1 reviewer, exclusive lock / concurrency.',
          'Verify a simulated failure runs the rollback step cleanly.',
        ],
        deliverable: 'YAML snippet documenting Environment rules and rollback hook.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day11-lesson4',
      dayNumber: 11,
      orderIndex: 4,
      title: 'GitHub Actions Workflows, Events, Matrix Builds & Reusable Actions',
      summary:
        'Build fast, secure GitHub Actions workflows using event triggers, least-privilege permissions, concurrency groups, matrix testing, caching, artifacts, composite actions, and reusable workflows.',
      durationMinutes: 65,
      skills: ['CI/CD', 'Git', 'Docker', 'DevSecOps'],
      introduction:
        'GitHub Actions turns every GitHub repository into a complete CI/CD platform triggered by pushes, pull requests, releases, schedules, issues, or manual dispatch. With thousands of community actions in the Marketplace, generous free tiers (unlimited public / 2,000 private minutes/month), and seamless OIDC federation to AWS and Azure, GitHub Actions is the fastest-growing CI/CD tool for modern cloud-native teams.',
      definition:
        'A **Workflow** is a YAML file under `.github/workflows/*.yml` containing event triggers (`on:`), token `permissions:`, `concurrency:` limits, and one or more `jobs:` executing on `runs-on:` runners. Each job executes `steps:` invoking prebuilt marketplace or custom **Actions** (`uses:`) or shell commands (`run:`). **Matrix builds** fan out a single job across combinations of OS, language versions, or cloud regions. **Reusable workflows** (`workflow_call`) let one repository invoke standardized CI/CD pipelines across an entire organization.',
      whyNeeded:
        'Copy-pasting 150 lines of YAML across 30 microservices creates configuration drift and inconsistent security checks. GitHub Actions solves this with composite actions (reusable steps) and reusable workflows (reusable multi-job pipelines), while `matrix`, `actions/cache`, and `concurrency` maximize developer velocity and stretch free-tier minutes dramatically.',
      howItWorksInternally:
        'GitHub monitors repository events and queues matching workflow files from the target branch\'s `.github/workflows/` folder. For each job, GitHub spins up a clean ephemeral runner VM (or dispatches to a self-hosted runner matching `runs-on` labels), mints a scoped short-lived `GITHUB_TOKEN` respecting your `permissions:` block, checks out code via `actions/checkout`, restores cached dependencies from GitHub\'s object cache (`actions/cache`), executes steps in isolated shell invocations, streams live ANSI logs, and destroys the VM completely at job completion.',
      architecture:
        'Organize workflows by concern: `ci.yml` (runs on `pull_request` and `push` to `main`—lint, matrix unit test, Trivy scan, Docker build test); `cd.yml` (runs on `push` to `main` or `v*` tag—OIDC auth, push immutable image to ECR/ACR, deploy `staging` -> `prod` with Environment approval); and `reusable-docker.yml` (`on: workflow_call` shared centrally). Always pin third-party actions to full 40-char commit SHAs in security-sensitive repos to defend against supply-chain tag hijacking.',
      components: [
        { name: 'on: (Events)', role: 'Triggers: `push`, `pull_request`, `workflow_dispatch`, `schedule` (cron), `release`, and `workflow_call`.' },
        { name: 'permissions:', role: 'Applies least-privilege scopes to `GITHUB_TOKEN` (default to `contents: read`).' },
        { name: 'concurrency:', role: 'Groups runs by workflow/ref to cancel superseded PR builds or serialize prod deploys.' },
        { name: 'strategy.matrix', role: 'Fans out jobs across OS/runtime matrices (e.g., Node 20/22) with optional `fail-fast: false`.' },
        { name: 'actions/cache & upload-artifact', role: 'Speeds dependency installs via lockfile hashes and passes build outputs between jobs.' },
        { name: 'Composite Action / Reusable Workflow', role: 'Encapsulates shared steps (`action.yml`) or entire multi-job pipelines (`workflow_call`).' },
      ],
      realWorldUseCases: [
        'Testing a CLI or library simultaneously across `ubuntu-latest`, `windows-latest`, and Node 20/22 using a matrix strategy.',
        'Cutting private repo minutes by 60% using `concurrency.cancel-in-progress: true` on PR branches and `actions/cache@v4`.',
        'Enforcing organization-wide container build, SBOM generation, and Trivy scanning via one versioned `workflow_call` template.',
        'Testing workflows locally on WSL2 before pushing using `nektos/act` (Docker-backed GitHub Actions runner).',
      ],
      detailedExplanation:
        'Knowing when to choose a **Composite Action** vs a **Reusable Workflow** is essential. Use a **Composite Action** (`action.yml` with `using: composite`) to bundle a reusable sequence of *steps* inside a single job (e.g., "install Terraform + run tflint + checkov"). Use a **Reusable Workflow** (`on: workflow_call`) to share entire *jobs* with their own runners, environments, secrets, and dependencies (e.g., "Build, Scan, Push to ECR, and Deploy to EKS").\n\nPay close attention to **supply-chain security** in GitHub Actions: mutable major tags like `@v4` can theoretically be repointed if an upstream maintainer account is compromised. High-security organizations pin third-party actions to full commit SHAs (`uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683 # v4.2.2`) combined with Dependabot `github-actions` updates to stay current cleanly. Also beware **script injection**: never interpolate untrusted GitHub contexts like `${{ github.event.pull_request.title }}` directly inside `run:` shell commands—map them through `env:` first so bash treats them purely as strings!',
      practicalImplementation:
        'Set `permissions: contents: read` at the workflow root, add `concurrency` cancellation for PRs, use `actions/checkout@v4` with `actions/setup-node@v4` (`cache: npm` handles caching automatically!), run matrix tests, pass compiled output via `actions/upload-artifact@v4`, and test workflows locally in WSL2 using `actionlint` to catch subtle expression and schema bugs in milliseconds.',
      commands: [
        {
          command: 'actionlint .github/workflows/ci-cd.yml',
          description: 'Run static type-checking and schema validation on GitHub Actions YAML locally in WSL2.',
          explanation: 'Catches invalid expression contexts, missing outputs, shellcheck warnings, and runner typos before pushing.',
          expectedOutput: '(Exit code 0 with zero diagnostics)',
        },
        {
          command: 'gh workflow list --repo myorg/myrepo',
          description: 'List active GitHub Actions workflows in a repository.',
          explanation: 'Quickly verifies workflow discovery and active/disabled states from the terminal.',
          expectedOutput: 'CI/CD Pipeline   active   12345678',
        },
        {
          command: 'gh workflow run ci-cd.yml --ref main -f environment=staging',
          description: 'Manually trigger a `workflow_dispatch` workflow with inputs via GitHub CLI.',
          explanation: 'Enables fast scripted rollouts and manual staging triggers without opening the browser.',
          expectedOutput: '✓ Created workflow_dispatch event for ci-cd.yml at main',
        },
        {
          command: 'gh run watch --exit-status',
          description: 'Stream live status updates for the running workflow and exit non-zero on failure.',
          explanation: 'Lets developers monitor CI directly inside VS Code WSL2 terminal.',
          expectedOutput: '✓ main CI/CD Pipeline · 987654321 (Completed in 1m42s)',
        },
      ],
      configurationExamples: [
        {
          title: 'GitHub Actions CI/CD Workflow (Matrix + Cache + Concurrency + Artifact)',
          filename: '.github/workflows/ci-cd.yml',
          language: 'yaml',
          code: `name: CI/CD Pipeline

on:
  push:
    branches: [main]
    paths-ignore: ['docs/**', '**.md']
  pull_request:
    branches: [main]
  workflow_dispatch:
    inputs:
      deploy_env:
        description: 'Target environment'
        type: choice
        options: [staging, prod]
        default: staging

permissions:
  contents: read

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    name: Test (Node \${{ matrix.node }})
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        node: ['20', '22']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
          cache: 'npm'
      - run: npm ci
      - run: npm test

  package:
    name: Build & Upload Artifact
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: |
          mkdir -p dist
          echo "sha=\${{ github.sha }}" > dist/version.txt
          tar -czf dist/app-\${{ github.run_number }}.tar.gz dist/version.txt
      - uses: actions/upload-artifact@v4
        with:
          name: app-bundle
          path: dist/*.tar.gz
          retention-days: 7

  deploy:
    name: Deploy to Environment
    needs: package
    if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: \${{ inputs.deploy_env || 'staging' }}
    concurrency:
      group: deploy-\${{ inputs.deploy_env || 'staging' }}
      cancel-in-progress: false
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: app-bundle
          path: ./release
      - name: Deploy release bundle
        env:
          TARGET_ENV: \${{ inputs.deploy_env || 'staging' }}
        run: |
          ls -lh ./release
          echo "Deploying verified artifact to \${TARGET_ENV}"`,
          explanation: 'Combines least-privilege permissions, smart concurrency cancellation, Node 20/22 matrix builds with automatic npm caching, artifact passing, and environment-locked deployment.',
        },
        {
          title: 'Reusable Workflow Signature (workflow_call)',
          filename: '.github/workflows/reusable-scan.yml',
          language: 'yaml',
          code: `on:
  workflow_call:
    inputs:
      image_ref:
        required: true
        type: string
jobs:
  trivy:
    runs-on: ubuntu-latest
    steps:
      - uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: \${{ inputs.image_ref }}
          severity: 'CRITICAL,HIGH'
          exit-code: '1'`,
          explanation: 'Provides a centralized container vulnerability gate callable from any repository using `uses: org/platform/.github/workflows/reusable-scan.yml@v1`.',
        },
      ],
      commonErrors: [
        {
          error: 'Resource not accessible by integration (HTTP 403)',
          cause: 'Job tried to write packages, PR comments, or OIDC tokens without granting explicit `permissions:`.',
          fix: 'Grant only the required scope on that specific job (e.g., `permissions: { contents: read, id-token: write, packages: write }`).',
        },
        {
          error: 'GitHub Actions script injection vulnerability warning',
          cause: 'Untrusted `${{ github.event.pull_request.title }}` interpolated straight inside a `run:` bash line.',
          fix: 'Map the context to an `env:` variable first (`PR_TITLE: ${{ github.event.pull_request.title }}`) and reference `"$PR_TITLE"` in bash.',
        },
        {
          error: 'Artifact not found during deploy job',
          cause: 'Mismatched `name:` between `upload-artifact` and `download-artifact`, or job ran across separate workflow runs.',
          fix: 'Match exact artifact names and connect jobs using `needs: package`.',
        },
      ],
      troubleshooting: [
        'Run `actionlint` locally in WSL2 to catch expression typos and ShellCheck bugs instantly.',
        'Check GitHub -> Repo -> Settings -> Actions -> General to confirm Workflow Permissions and Reusable Workflow access rules.',
        'Inspect GitHub Actions billing minutes in Account/Org Settings -> Billing to track free-tier consumption.',
      ],
      securityBestPractices: [
        'Set top-level `permissions: contents: read` so every job follows least privilege by default.',
        'Pin third-party actions to full 40-char commit SHAs in production pipelines and automate updates with Dependabot.',
        'Never execute untrusted PR code inside `pull_request_target` workflows that possess repository secrets.',
        'Map all `${{ github.event.* }}` strings through `env:` before passing to shell scripts.',
      ],
      awsExamples: {
        title: 'GitHub Actions + AWS ECR/EKS Deployment',
        description: 'Pair `aws-actions/configure-aws-credentials@v4` (OIDC) with `aws-actions/amazon-ecr-login@v2` and `kubectl set image` / `helm upgrade` to deploy zero-secret container updates to EKS.',
        example: 'steps: [configure-aws-credentials (OIDC), amazon-ecr-login, docker build/push, aws eks update-kubeconfig, helm upgrade --install]',
      },
      azureEquivalents: {
        title: 'GitHub Actions + Azure ACR/AKS/App Service',
        description: 'Pair `azure/login@v2` (OIDC) with `azure/docker-login@v2` and `azure/k8s-deploy@v5` or `azure/webapps-deploy@v3` to ship containers directly into AKS or App Service.',
        example: 'steps: [azure/login (OIDC), az acr login, docker build/push, azure/webapps-deploy@v3 (images: myacr.azurecr.io/app:${{ github.sha }})]',
      },
      interviewQuestions: [
        {
          question: 'When should you create a Composite Action vs a Reusable Workflow in GitHub Actions?',
          answer: 'Use a Composite Action to reuse a set of *steps* inside an existing job (same runner, fast, lightweight). Use a Reusable Workflow (`workflow_call`) to share complete *jobs* with their own runners, Environments, approvals, outputs, and secret scopes across repositories.',
        },
        {
          question: 'Explain why `pull_request_target` can be dangerous in public repositories.',
          answer: '`pull_request_target` runs in the context of the base repository with access to repository secrets and a write-capable token. If a workflow then runs `actions/checkout` checking out `github.event.pull_request.head.sha` and executes attacker-controlled tests or build scripts, the attacker can steal every secret in the repo.',
        },
      ],
      practicalAssignment: {
        title: 'Author & Lint a Complete GitHub Actions Workflow',
        objective: 'Create a production-grade `.github/workflows/ci-cd.yml` with matrix testing, caching, artifacts, and OIDC-ready deploy job.',
        steps: [
          'Create `.github/workflows/ci-cd.yml` with `permissions: contents: read`, smart `concurrency`, Node 20/22 matrix, `upload-artifact`, and guarded `deploy` job.',
          'Validate it locally with `actionlint` (or yamllint if actionlint is not installed).',
          'Push to a public GitHub repo and confirm all jobs run green for free.',
        ],
        deliverable: 'Link or screenshot of passing GitHub Actions workflow run with matrix + deploy stage.',
        estimatedMinutes: 30,
      },
    },
    {
      id: 'day11-lesson5',
      dayNumber: 11,
      orderIndex: 5,
      title: 'Cloud Deployment Patterns: ECR/ACR, EKS/AKS & Azure App Service',
      summary:
        'Connect CI builds to real AWS and Azure production targets: pushing immutable images to ECR and ACR, deploying via Helm/kubectl to EKS and AKS, and zero-downtime swaps on Azure App Service.',
      durationMinutes: 60,
      skills: ['CI/CD', 'AWS', 'Azure', 'Docker', 'Kubernetes'],
      introduction:
        'CI finishes with a tested, scanned container image; CD delivers that image safely to cloud runtime platforms with zero downtime and instant rollback. In multi-cloud DevOps teams, the same Docker image pattern targets **Amazon ECR + EKS** on AWS and **Azure ACR + AKS / App Service** on Azure—differing mainly in identity federation, registry login, and deployment CLI commands.',
      definition:
        '**Amazon ECR** and **Azure Container Registry (ACR)** are private, IAM/RBAC-protected OCI Docker registries with built-in vulnerability scanning and lifecycle cleanup policies. **Amazon EKS** and **Azure Kubernetes Service (AKS)** are managed Kubernetes control planes running containerized microservices. **Azure App Service (for Containers)** is a PaaS hosting web APIs/containers with built-in TLS, autoscaling, and zero-downtime Deployment Slots—ideal when full Kubernetes is overkill.',
      whyNeeded:
        'Mastering both AWS and Azure deployment pipelines makes you immediately productive in real-world hybrid and multi-cloud organizations. Automating image push, manifest updates, readiness probe checks, and rollback prevents manual `kubectl edit` disasters and ensures every production rollout is auditable and repeatable.',
      howItWorksInternally:
        'End-to-end cloud deployment follows a clean 5-step sequence inside your CD job: (1) Acquire short-lived cloud identity via **OIDC**; (2) Authenticate Docker daemon to **ECR** (`ecr:GetAuthorizationToken`) or **ACR** (`az acr login` or `azure/docker-login`); (3) Build/re-tag or promote the verified image with immutable tag `${GITHUB_SHA::7}` (or full SHA digest); (4) Update the runtime target—either `helm upgrade --install --atomic --timeout 5m` on **EKS/AKS** (which automatically waits for Readiness Probes and rolls back on failure!) or `az webapp config container set` + slot swap on **App Service**; (5) Run a post-deploy HTTP smoke test against the live endpoint.',
      architecture:
        'Standardize the container contract across clouds: listen on `PORT` env var, run as non-root UID, expose `/healthz` (liveness) and `/readyz` (readiness), and emit structured JSON logs to stdout. Tag images strictly with immutable Git SHA or SemVer+SHA, enforce ECR/ACR lifecycle rules deleting untagged images older than 14 days (saving storage cost), and keep Kubernetes manifests/Helm charts synced alongside the pipeline.',
      components: [
        { name: 'Amazon ECR / Azure ACR', role: 'Private managed container registries storing immutable SHA-tagged images with scan & lifecycle policies.' },
        { name: 'aws eks update-kubeconfig', role: 'Generates short-lived EKS kubeconfig authenticating via AWS IAM/OIDC.' },
        { name: 'az aks get-credentials', role: 'Fetches AKS cluster context; pair with `kubelogin` for Entra ID passwordless RBAC.' },
        { name: 'helm upgrade --atomic', role: 'Declaratively deploys Kubernetes charts and auto-rolls back if pods fail readiness probes.' },
        { name: 'Azure App Service Slots', role: 'Deploys new containers to a `staging` slot, smoke-tests, then atomically swaps into `production`.' },
        { name: 'Post-Deploy Smoke Test', role: 'Executes HTTP `/healthz` checks verifying the live endpoint serves traffic after rollout.' },
      ],
      realWorldUseCases: [
        'Deploying stateless Node.js/Python APIs to Azure App Service with deployment slots for zero-downtime releases without Kubernetes ops overhead.',
        'Rolling out 25 microservices to Amazon EKS via Helm with `--atomic` rollback whenever new pods hit CrashLoopBackOff.',
        'Multi-region active-active delivery pushing one image digest to replicated ACR Premium or ECR Cross-Region Replication.',
        'Scanning every image inside ECR (Enhanced Scanning) or Microsoft Defender for Containers on push and blocking critical CVEs.',
      ],
      detailedExplanation:
        'Choosing between **App Service**, **ECS/Container Apps**, and **EKS/AKS** is a frequent architecture interview topic. Reach for **Azure App Service** (or AWS App Runner / Azure Container Apps) when shipping a small number of web apps/APIs with minimal ops headcount—you avoid managing ingress controllers, node upgrades, and CoreDNS. Reach for **EKS/AKS** when running large polyglot microservice meshes requiring custom networking, DaemonSets, GPU scheduling, service meshes, or strict cloud portability.\n\nNotice also the huge safety difference between `kubectl apply` and `helm upgrade --atomic --wait`: a plain `kubectl apply` exits `0` immediately even if the new pod crashes with `ImagePullBackOff`! Always pair `kubectl set image` with `kubectl rollout status deployment/app --timeout=180s` (or `helm upgrade --atomic --timeout 5m`) so CI actually fails and alerts—or rolls back automatically—when a deployment is unhealthy.',
      practicalImplementation:
        'Keep one clean deployment template per target. For EKS/AKS, pass `--set image.tag=${SHORT_SHA}` to Helm and add `--atomic --wait --timeout 5m`. For App Service, deploy to a `staging` slot, curl `https://<app>-staging.azurewebsites.net/health`, and only then run `az webapp deployment slot swap`. Enable ECR/ACR image lifecycle policies right away so hundreds of CI images never inflate monthly storage bills.',
      commands: [
        {
          command: 'aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.ap-south-1.amazonaws.com',
          description: 'Authenticate Docker to Amazon ECR using a short-lived 12-hour authorization token.',
          explanation: 'Standard step inside both AWS-hosted and GitHub Actions/Azure Pipelines jobs targeting ECR.',
          expectedOutput: 'Login Succeeded',
        },
        {
          command: 'aws eks update-kubeconfig --region ap-south-1 --name prod-eks && helm upgrade --install orders-api ./charts/orders-api --namespace prod --set image.tag=a1b2c3d --atomic --timeout 5m',
          description: 'Update kubeconfig for EKS and deploy safely with automatic Helm rollback on failure.',
          explanation: 'Ensures the pipeline blocks until pods pass readiness probes and reverts automatically if rollout fails.',
          expectedOutput: 'Release "orders-api" has been upgraded. Happy Helming!',
        },
        {
          command: 'az acr login --name myacademyacr && az aks get-credentials --resource-group rg-prod --name aks-prod --overwrite-existing',
          description: 'Authenticate to Azure Container Registry and fetch AKS kubeconfig.',
          explanation: 'Prepares the runner to push container images to ACR and execute Helm/kubectl commands against AKS.',
          expectedOutput: 'Login Succeeded\nMerged "aks-prod" as current context in ~/.kube/config',
        },
        {
          command: 'az webapp deployment slot swap --resource-group rg-prod --name my-orders-app --slot staging --target-slot production',
          description: 'Perform a zero-downtime staging-to-production swap on Azure App Service.',
          explanation: 'Warms up the new container before flipping load-balancer traffic; instant rollback is simply swapping back.',
          expectedOutput: '(Exit code 0; traffic atomically routed to new revision)',
        },
      ],
      configurationExamples: [
        {
          title: 'GitHub Actions Deploy Job: ECR + EKS (OIDC)',
          filename: 'deploy-aws-eks.yml',
          language: 'yaml',
          code: `deploy-eks:
  runs-on: ubuntu-latest
  environment: prod
  permissions:
    id-token: write
    contents: read
  steps:
    - uses: actions/checkout@v4
    - uses: aws-actions/configure-aws-credentials@v4
      with:
        role-to-assume: \${{ secrets.AWS_DEPLOY_ROLE_ARN }}
        aws-region: ap-south-1
    - id: ecr
      uses: aws-actions/amazon-ecr-login@v2
    - name: Build & Push Immutable Image
      env:
        REGISTRY: \${{ steps.ecr.outputs.registry }}
        REPO: orders-api
        TAG: \${{ github.sha }}
      run: |
        docker build -t "\$REGISTRY/\$REPO:\$TAG" .
        docker push "\$REGISTRY/\$REPO:\$TAG"
    - name: Deploy to EKS with Atomic Rollback
      run: |
        aws eks update-kubeconfig --name prod-eks --region ap-south-1
        helm upgrade --install orders-api ./chart -n prod --create-namespace \\
          --set image.repository="\${{ steps.ecr.outputs.registry }}/orders-api" \\
          --set image.tag="\${{ github.sha }}" \\
          --atomic --timeout 5m`,
          explanation: 'End-to-end passwordless AWS deployment using OIDC, ECR immutable SHA tags, and Helm `--atomic` rollback safety.',
        },
        {
          title: 'Azure Pipelines Deploy Stage: ACR + App Service',
          filename: 'deploy-azure-appservice.yml',
          language: 'yaml',
          code: `- stage: DeployAzure
  jobs:
    - deployment: AppServiceDeploy
      environment: 'prod'
      pool: { vmImage: 'ubuntu-latest' }
      strategy:
        runOnce:
          deploy:
            steps:
              - task: AzureCLI@2
                displayName: 'Build, Push ACR & Deploy App Service'
                inputs:
                  azureSubscription: 'azure-wif-prod'
                  scriptType: 'bash'
                  inlineScript: |
                    set -euo pipefail
                    IMAGE="myacademyacr.azurecr.io/orders-api:\$(Build.SourceVersion)"
                    az acr login --name myacademyacr
                    docker build -t "\$IMAGE" .
                    docker push "\$IMAGE"
                    az webapp config container set -g rg-prod -n orders-api-app --slot staging --docker-custom-image-name "\$IMAGE"
                    az webapp deployment slot swap -g rg-prod -n orders-api-app --slot staging --target-slot production`,
          explanation: 'Passwordless Azure deployment leveraging Workload Identity Federation (`azure-wif-prod`), ACR, and zero-downtime App Service slot swap.',
        },
      ],
      commonErrors: [
        {
          error: 'kubectl apply returned exit 0 but production crashed with ImagePullBackOff',
          cause: 'Missing `kubectl rollout status` or `helm --atomic`, or EKS/AKS node identity lacks `ecr:Pull` / `AcrPull` role.',
          fix: 'Attach `AcrPull` (AKS) or `AmazonEC2ContainerRegistryReadOnly` (EKS node role), and always wait on rollout status / `--atomic`.',
        },
        {
          error: 'az aks get-credentials succeeds but kubectl fails with Unauthorized / Private IP timeout',
          cause: 'AKS cluster has Private API server enabled while pipeline uses a public Microsoft-hosted agent.',
          fix: 'Run the deploy job on a self-hosted agent inside a peered VNet subnet, or use `az aks command invoke`.',
        },
        {
          error: 'Azure App Service swap fails or serves 502 after swap',
          cause: 'App listens on port 3000 while App Service expects `WEBSITES_PORT=3000` (default probe checks 80/8080).',
          fix: 'Set App Setting `WEBSITES_PORT=3000` (or match app port) and configure Health Check path `/health`.',
        },
      ],
      troubleshooting: [
        'Run `kubectl describe pod <pod> -n prod` and `kubectl get events -n prod --sort-by=.lastTimestamp` immediately for EKS/AKS rollout errors.',
        'For App Service containers, inspect live container boot logs with `az webapp log tail -g rg-prod -n orders-api-app`.',
        'Verify registry image tags match exact `IMAGE_TAG` emitted by the build step—never rely on `:latest`.',
      ],
      securityBestPractices: [
        'Enable immutable image tags on ECR/ACR repositories so no build can silently overwrite a previously released tag.',
        'Configure ECR/ACR retention policies to auto-expire untagged/stale dev images and keep security scan findings clean.',
        'Never give CI/CD `cluster-admin` globally when namespace-scoped RBAC suffices.',
      ],
      awsExamples: {
        title: 'AWS App Runner / ECS Alternative',
        description: 'For simpler containerized APIs without EKS complexity, push to ECR and trigger `aws ecs update-service --force-new-deployment` or AWS App Runner auto-deploy.',
        example: 'aws ecs update-service --cluster prod-ecs --service orders-api --force-new-deployment',
      },
      azureEquivalents: {
        title: 'Azure Container Apps (ACA) Serverless Alternative',
        description: 'ACA combines Kubernetes-backed autoscaling (scale-to-zero with KEDA) and built-in revision splitting without managing AKS nodes.',
        example: 'az containerapp update -n orders-api -g rg-prod --image myacr.azurecr.io/orders-api:${SHORT_SHA}',
      },
      interviewQuestions: [
        {
          question: 'Why is `helm upgrade --atomic --timeout 5m` safer than `kubectl apply -f` inside a CI/CD pipeline?',
          answer: '`kubectl apply` only submits YAML to the API server and exits 0 immediately—even if pods crash with ImagePullBackOff or fail health probes. `helm upgrade --atomic` waits for all resources to become Ready within the timeout and automatically rolls back to the last healthy revision if deployment fails.',
        },
        {
          question: 'When deploying containers to Azure App Service, what causes sudden 502 errors right after deployment?',
          answer: 'The most common cause is a port mismatch: Azure App Service defaults to probing port 80/8080 unless `WEBSITES_PORT` matches the container\'s listening port (e.g., 3000), or the app starts too slowly without a proper health check path.',
        },
      ],
      practicalAssignment: {
        title: 'Draft Dual Cloud Deployment Specs',
        objective: 'Author production-ready CD snippets targeting both AWS (ECR+EKS) and Azure (ACR+App Service).',
        steps: [
          'Review both `deploy-aws-eks.yml` and `deploy-azure-appservice.yml` and substitute your own naming conventions.',
          'Add a post-deploy `curl -sf --retry 5` smoke check verifying HTTP 200 on `/health`.',
          'Write a 3-line rollback command for each cloud target.',
        ],
        deliverable: 'Two linted YAML deployment specs plus rollback cheat-sheet.',
        estimatedMinutes: 25,
      },
    },
  ],
  lab: {
    id: 'day11-lab',
    dayNumber: 11,
    title: 'Dual Cloud-Native CI/CD Lab: GitHub Actions + Azure Pipelines YAML & Local Validation',
    objective:
      'Build a containerized microservice on Ubuntu WSL2, author both `.github/workflows/ci-cd.yml` (free unlimited on public repos) and `azure-pipelines.yml`, validate both locally with `actionlint`/`yamllint`, and execute a live green GitHub Actions matrix + artifact + environment-gated pipeline.',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu WSL2 + VS Code + Docker Desktop + free GitHub account (optional free Azure DevOps org). Zero cloud charges incurred.',
    prerequisites: [
      'Git, Node.js 20/22, Docker Desktop, and GitHub CLI (`gh`) or browser access to GitHub.',
      'Free GitHub account (use a public repo for unlimited free GitHub Actions minutes).',
      'Optional: Free Azure DevOps organization for importing `azure-pipelines.yml`.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create Day 11 workspace and initialize Git repo',
        instruction: 'Create a clean project directory in Ubuntu WSL2 with `.github/workflows/` ready.',
        command: 'mkdir -p ~/devops-academy/day11-lab/.github/workflows ~/devops-academy/day11-lab/src && cd ~/devops-academy/day11-lab && git init -b main',
        expectedOutput: 'Initialized empty Git repository in /home/antigravity/devops-academy/day11-lab/.git/',
        explanation: 'GitHub Actions automatically discovers every YAML file inside `.github/workflows/`.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Add sample microservice, tests, and Dockerfile',
        instruction: 'Create `package.json`, `src/app.js`, `src/app.test.js`, and `Dockerfile` from the downloadable files below, then test locally.',
        command: 'cd ~/devops-academy/day11-lab && npm test && docker build -t day11-orders-api:local .',
        expectedOutput: 'pass 1\n# writing image sha256:... naming to docker.io/library/day11-orders-api:local',
        explanation: 'Verifying tests and Docker build locally prevents wasting CI minutes on obvious failures.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Create both `.github/workflows/ci-cd.yml` and `azure-pipelines.yml`',
        instruction: 'Place both downloadable YAML files into your repo so you experience side-by-side platform syntax.',
        command: 'ls -la ~/devops-academy/day11-lab/.github/workflows/ci-cd.yml ~/devops-academy/day11-lab/azure-pipelines.yml',
        expectedOutput: '-rw-r--r-- ... .github/workflows/ci-cd.yml\n-rw-r--r-- ... azure-pipelines.yml',
        explanation: 'Keeping both definitions lets you compare triggers, caching, artifacts, and environments directly.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 4,
        title: 'Lint both YAML pipelines locally before pushing',
        instruction: 'Validate YAML formatting with Python/yamllint (and `actionlint` if installed).',
        command: 'python3 -c "import yaml,sys; [yaml.safe_load(open(f)) for f in [\'.github/workflows/ci-cd.yml\',\'azure-pipelines.yml\']]; print(\'YAML syntax OK\')"',
        expectedOutput: 'YAML syntax OK',
        explanation: 'Confirms zero indentation errors or malformed keys before committing.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 5,
        title: 'Push to a public GitHub repository and watch the matrix workflow',
        instruction: 'Create a public GitHub repo (unlimited free minutes), add remote `origin`, push `main`, and observe `test (Node 20)`, `test (Node 22)`, `package`, and `deploy` jobs in the Actions tab.',
        command: 'git add . && git commit -m "feat: add dual CI/CD pipelines" && git push -u origin main',
        expectedOutput: 'To https://github.com/<user>/day11-cicd-lab.git\n * [new branch] main -> main',
        explanation: 'Triggers GitHub Actions immediately on push to `main`.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 6,
        title: 'Add a `prod` GitHub Environment with Required Reviewer',
        instruction: 'In GitHub -> Repo Settings -> Environments -> New environment `prod`, enable Required reviewers (add yourself). Trigger `workflow_dispatch` targeting `prod` and approve the paused deployment.',
        command: 'echo "Verify in GitHub Actions UI: job pauses at Waiting for review without using runner minutes"',
        expectedOutput: 'Waiting for review -> Approved -> Green check on prod deployment',
        explanation: 'Demonstrates audit-ready release governance with zero idle compute billing.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 7,
        title: 'Clean up local test Docker image',
        instruction: 'Remove temporary local Docker image built during testing.',
        command: 'docker rmi day11-orders-api:local',
        expectedOutput: 'Untagged: day11-orders-api:local',
        explanation: 'Keeps WSL2 SSD tidy with zero leftover artifacts.',
        environment: 'DOCKER',
      },
    ],
    verificationSteps: [
      { check: 'Local Node unit test passes', command: 'cd ~/devops-academy/day11-lab && npm test', expected: 'pass 1' },
      { check: 'Both YAML files parse cleanly', command: 'python3 -c "import yaml; yaml.safe_load(open(\'azure-pipelines.yml\')); yaml.safe_load(open(\'.github/workflows/ci-cd.yml\')); print(\'OK\')"', expected: 'OK' },
      { check: 'GitHub Actions matrix and deploy jobs green', command: 'gh run list --limit 1', expected: 'completed  success' },
    ],
    commonFailures: [
      {
        error: 'Azure Pipelines queue fails with "No hosted parallelism"',
        cause: 'New Azure DevOps organization has not received the free 1,800-min parallelism grant yet.',
        fix: 'Submit the free grant form and continue practicing immediately on GitHub Actions public repo (unlimited free minutes).',
      },
      {
        error: 'GitHub Actions job fails at `actions/setup-node` cache step',
        cause: '`cache: npm` requires `package-lock.json` committed in the repository.',
        fix: 'Run `npm install` locally to generate `package-lock.json`, commit it, and push (or omit `cache: npm` when lockfile is absent).',
      },
    ],
    troubleshooting: [
      'If GitHub Actions workflow does not trigger, confirm file path is `.github/workflows/ci-cd.yml` (leading dot!) and file is committed on the default branch.',
      'Check GitHub Repo -> Settings -> Actions -> General -> Ensure "Allow all actions" is enabled.',
    ],
    checklist: [
      { id: 'd11-c1', text: 'Sample microservice unit tests and Dockerfile pass locally in WSL2' },
      { id: 'd11-c2', text: 'Both `azure-pipelines.yml` and `.github/workflows/ci-cd.yml` pass YAML validation' },
      { id: 'd11-c3', text: 'GitHub Actions Node 20/22 matrix + artifact + deploy jobs completed green' },
      { id: 'd11-c4', text: 'GitHub `prod` Environment reviewer gate paused and approved manually' },
      { id: 'd11-c5', text: 'Workflow declares least-privilege `permissions: contents: read`' },
    ],
    downloadableFiles: [
      {
        filename: '.github/workflows/ci-cd.yml',
        language: 'yaml',
        description: 'Complete GitHub Actions CI/CD workflow with matrix, artifact passing, concurrency, and Environment gate.',
        content: `name: Day 11 CI/CD
on:
  push:
    branches: [main]
    paths-ignore: ['**.md']
  pull_request:
    branches: [main]
  workflow_dispatch:
    inputs:
      target_env:
        type: choice
        options: [staging, prod]
        default: staging

permissions:
  contents: read

concurrency:
  group: \${{ github.workflow }}-\${{ github.ref }}
  cancel-in-progress: \${{ github.event_name == 'pull_request' }}

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix:
        node: ['20', '22']
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node }}
      - run: node --version
      - run: npm test

  build-artifact:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: |
          mkdir -p dist
          cp package.json src/app.js dist/
          echo "sha=\${{ github.sha }}" > dist/build.txt
          tar -czf dist/release-\${{ github.run_number }}.tar.gz -C dist .
      - uses: actions/upload-artifact@v4
        with:
          name: release-bundle
          path: dist/release-*.tar.gz
          retention-days: 7

  deploy:
    needs: build-artifact
    if: github.event_name != 'pull_request' && github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: \${{ inputs.target_env || 'staging' }}
    concurrency:
      group: deploy-\${{ inputs.target_env || 'staging' }}
      cancel-in-progress: false
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: release-bundle
          path: ./deploy-pkg
      - env:
          TARGET_ENV: \${{ inputs.target_env || 'staging' }}
        run: |
          ls -lh ./deploy-pkg
          echo "Simulated cloud deployment succeeded for \${TARGET_ENV}!"`,
      },
      {
        filename: 'azure-pipelines.yml',
        language: 'yaml',
        description: 'Equivalent multi-stage Azure DevOps Pipelines YAML with parameters, artifacts, and Environment gate.',
        content: `trigger:
  branches:
    include: [main]
  paths:
    exclude: ['*.md']

parameters:
  - name: targetEnv
    type: string
    default: staging
    values: [staging, prod]

pool:
  vmImage: 'ubuntu-latest'

stages:
  - stage: Build
    jobs:
      - job: TestAndPackage
        steps:
          - task: NodeTool@0
            inputs:
              versionSpec: '22.x'
          - bash: |
              npm test
              mkdir -p dist
              cp package.json src/app.js dist/
              echo "build=\$(Build.BuildId)" > dist/build.txt
            displayName: 'Test & Package'
          - publish: '\$(Build.SourcesDirectory)/dist'
            artifact: 'release-bundle'

  - stage: Deploy
    dependsOn: Build
    condition: and(succeeded(), eq(variables['Build.SourceBranch'], 'refs/heads/main'))
    jobs:
      - deployment: CloudDeploy
        environment: '\${{ parameters.targetEnv }}'
        strategy:
          runOnce:
            deploy:
              steps:
                - bash: |
                    ls -la \$(Pipeline.Workspace)/release-bundle
                    echo "Deployed to \${{ parameters.targetEnv }}!"`,
      },
      {
        filename: 'package.json',
        language: 'json',
        description: 'Zero-dependency Node.js ES module package using native test runner.',
        content: `{
  "name": "day11-orders-api",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node src/app.js",
    "test": "node --test src/app.test.js"
  }
}`,
      },
      {
        filename: 'src/app.js',
        language: 'javascript',
        description: 'Cloud-ready HTTP service listening on PORT with /health endpoint.',
        content: `import http from 'node:http';
const port = Number(process.env.PORT || 3000);
export const createHandler = () => (req, res) => {
  res.writeHead(200, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ status: 'ok', service: 'orders-api' }));
};
if (import.meta.url === \`file://\${process.argv[1]}\`) {
  http.createServer(createHandler()).listen(port, () => console.log(\`Listening on \${port}\`));
}`,
      },
      {
        filename: 'src/app.test.js',
        language: 'javascript',
        description: 'Node built-in unit test verifying service health payload.',
        content: `import test from 'node:test';
import assert from 'node:assert/strict';
import { createHandler } from './app.js';

test('handler returns ok status', () => {
  let code, body;
  createHandler()({}, { writeHead: (c) => (code = c), end: (b) => (body = b) });
  assert.equal(code, 200);
  assert.deepEqual(JSON.parse(body), { status: 'ok', service: 'orders-api' });
});`,
      },
      {
        filename: 'Dockerfile',
        language: 'dockerfile',
        description: 'Lightweight non-root Node 22 container image ready for ECR/ACR.',
        content: `FROM node:22-alpine
WORKDIR /app
COPY package.json src/app.js ./
RUN addgroup -S app && adduser -S app -G app
USER app
EXPOSE 3000
CMD ["node", "app.js"]`,
      },
    ],
  },
  project: {
    title: 'Automated Cloud Deployment Pipeline Project',
    summary:
      'Deliver a dual-cloud CI/CD blueprint deploying a containerized API with zero static credentials (OIDC), container vulnerability scanning, environment approvals, immutable image tags, and atomic rollback.',
    estimatedMinutes: 90,
    deliverables: [
      'Working GitHub repository with passing `.github/workflows/ci-cd.yml` (matrix + scan + artifact + approval-gated deploy).',
      'Matching `azure-pipelines.yml` with Variable Group/Key Vault references and `canary` or `runOnce` deployment strategy.',
      'OIDC IAM trust policy JSON (AWS) and Federated Credential spec (Azure Entra ID) locked strictly to `environment: prod`.',
      'Deployment & rollback runbook covering ECR+EKS, ACR+AKS, and Azure App Service slots.',
    ],
    repositoryStructure: `cloud-cicd-project/
├── .github/workflows/
│   ├── ci-cd.yml
│   └── deploy-aws-eks.yml
├── azure-pipelines.yml
├── iam/
│   └── aws-oidc-trust-policy.json
├── src/
│   ├── app.js
│   └── app.test.js
├── Dockerfile
├── package.json
└── README.md`,
    instructions: [
      'Set up the repository with the microservice, unit tests, and non-root Dockerfile.',
      'Implement `.github/workflows/ci-cd.yml` enforcing least-privilege `permissions:`, concurrency cancellation on PRs, matrix testing, artifact upload, and Environment approval.',
      'Add `iam/aws-oidc-trust-policy.json` scoped strictly to `repo:<YOUR_USER>/<REPO>:environment:prod`—zero static `AKIA` keys.',
      'Author `azure-pipelines.yml` demonstrating equivalent Build/Deploy stages, Variable Group reference, and `staging`/`prod` parameter.',
      'Document exact commands for ECR/ACR push, EKS/AKS `helm upgrade --atomic`, App Service slot swap, and instant rollback in README.md.',
    ],
    starterFiles: [
      {
        filename: 'iam/aws-oidc-trust-policy.json',
        language: 'json',
        description: 'Environment-locked AWS OIDC trust policy eliminating static access keys.',
        content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::<ACCOUNT_ID>:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
          "token.actions.githubusercontent.com:sub": "repo:<OWNER>/<REPO>:environment:prod"
        }
      }
    }
  ]
}`,
      },
      {
        filename: 'README.md',
        language: 'markdown',
        description: 'Project documentation template with rollback commands.',
        content: `# Cloud CI/CD Deployment Pipeline

## Targets
- **AWS**: Amazon ECR + EKS (\`helm upgrade --atomic --timeout 5m\`)
- **Azure**: Azure ACR + App Service (Deployment Slot Swap) / AKS

## Zero-Secret Auth
- GitHub Actions -> AWS STS via OIDC (\`id-token: write\`)
- Azure Pipelines -> Entra ID via Workload Identity Federation

## Emergency Rollback
- EKS/AKS: \`helm rollback orders-api 0 -n prod\`
- App Service: \`az webapp deployment slot swap -g rg-prod -n orders-api --slot production --target-slot staging\``,
      },
    ],
    evaluationCriteria: [
      'Zero static cloud credentials anywhere in YAML or code.',
      'GitHub Actions workflow runs green with least-privilege permissions and Environment approval gate.',
      'Azure Pipelines YAML validates cleanly and separates Build from conditional Deploy stage.',
      'OIDC trust policy strictly matches repo AND `environment: prod` (no wildcards).',
      'Rollback procedures verified for both Kubernetes (`helm --atomic` / `rollback`) and App Service slots.',
    ],
  },
  assessment: {
    dayNumber: 11,
    passingScore: 75,
    mcqs: [
      {
        id: 'd11-mcq1',
        topic: 'Azure Pipelines YAML',
        question: 'What is the correct top-to-bottom hierarchy inside an Azure DevOps YAML pipeline?',
        options: [
          'Jobs -> Stages -> Steps -> Pools',
          'Stages -> Jobs -> Steps',
          'Steps -> Tasks -> Stages -> Jobs',
          'Workflows -> Actions -> Runners',
        ],
        correctIndex: 1,
        explanation: 'Azure Pipelines nest Jobs inside Stages, and sequential Steps inside Jobs.',
      },
      {
        id: 'd11-mcq2',
        topic: 'Azure Pipelines YAML',
        question: 'When are compile-time template expressions `${{ parameters.env }}` evaluated in Azure Pipelines?',
        options: [
          'After deployment completes',
          'Right before the pipeline assigns agents (compile time)',
          'Inside the bash shell during step execution',
          'Only when a job fails',
        ],
        correctIndex: 1,
        explanation: 'Template expressions `${{ ... }}` expand at compile time before runtime execution begins.',
      },
      {
        id: 'd11-mcq3',
        topic: 'Classic vs YAML',
        question: 'Which advantage does Multi-Stage YAML hold over Classic Release Pipelines?',
        options: [
          'Runs without agents',
          'Version-controlled in Git with PR review, branch testing, and `extends` security templates',
          'Only works on Windows agents',
          'Bypasses approval checks automatically',
        ],
        correctIndex: 1,
        explanation: 'YAML pipelines live alongside code, enabling peer review, diffing, rollback, and compliance templates.',
      },
      {
        id: 'd11-mcq4',
        topic: 'Free Tier Quotas',
        question: 'How many free monthly Linux CI/CD minutes does GitHub Actions provide for private repositories?',
        options: ['500 minutes', '1,000 minutes', '2,000 minutes', '10,000 minutes'],
        correctIndex: 2,
        explanation: 'GitHub Actions grants 2,000 free minutes/month on private repos (Linux 1x) and unlimited free minutes on public repos.',
      },
      {
        id: 'd11-mcq5',
        topic: 'Free Tier Quotas',
        question: 'On GitHub Actions, how do runner minute multipliers compare across OSes?',
        options: [
          'Linux 1x, Windows 1x, macOS 1x',
          'Linux 1x, Windows 2x, macOS 10x',
          'Linux 2x, Windows 1x, macOS 5x',
          'All runners are unlimited',
        ],
        correctIndex: 1,
        explanation: 'Windows consumes 2x and macOS consumes 10x minutes compared to Linux runners.',
      },
      {
        id: 'd11-mcq6',
        topic: 'Azure Pipelines Secrets',
        question: 'Why might a bash step inside Azure Pipelines see an empty string for a secret variable stored in a Variable Group?',
        options: [
          'Variable Groups do not support secrets',
          'Secret variables are NOT auto-mapped to shell env vars; you must declare them explicitly in `env:`',
          'Secrets only work in PowerShell',
          'Azure Key Vault deletes secrets after read',
        ],
        correctIndex: 1,
        explanation: 'Explicit `env:` mapping prevents accidental leakage of unused secrets into arbitrary scripts.',
      },
      {
        id: 'd11-mcq7',
        topic: 'OIDC Security',
        question: 'What is the primary security advantage of OIDC / Workload Identity Federation over static cloud keys?',
        options: [
          'Faster Docker pulls',
          'Eliminates long-lived static secrets by exchanging signed JWTs for short-lived STS/Entra tokens',
          'Removes the need for IAM roles',
          'Allows anonymous deploys from forks',
        ],
        correctIndex: 1,
        explanation: 'OIDC removes stored secret rotation risk and restricts access tightly using signed JWT claims.',
      },
      {
        id: 'd11-mcq8',
        topic: 'OIDC Security',
        question: 'When a GitHub Actions job declares `environment: prod`, what happens to the OIDC JWT `sub` claim?',
        options: [
          'It stays identical to the branch ref',
          'It changes to `repo:OWNER/REPO:environment:prod`',
          'It becomes blank',
          'It uses the user\'s email address',
        ],
        correctIndex: 1,
        explanation: 'IAM trust policies and Entra federated credentials must match `:environment:prod` when jobs use Environments.',
      },
      {
        id: 'd11-mcq9',
        topic: 'GitHub Actions Permissions',
        question: 'Which permission is mandatory on a GitHub Actions job to request an OIDC JWT token?',
        options: ['contents: write', 'packages: write', 'id-token: write', 'actions: write'],
        correctIndex: 2,
        explanation: '`id-token: write` authorizes the job to fetch a signed OIDC token from GitHub\'s issuer.',
      },
      {
        id: 'd11-mcq10',
        topic: 'Environments & Approvals',
        question: 'Do manual approval waits inside Azure DevOps or GitHub Actions Environments consume free runner minutes?',
        options: [
          'Yes, billed per hour',
          'No—approvals are evaluated before allocating any agent VM',
          'Only on Linux runners',
          'Only after 24 hours',
        ],
        correctIndex: 1,
        explanation: 'The control plane holds the approval pause with zero agent VM allocated.',
      },
      {
        id: 'd11-mcq11',
        topic: 'Concurrency Control',
        question: 'How should `cancel-in-progress` be configured for a Production deployment concurrency group?',
        options: ['true', 'false', 'auto', 'Always omit concurrency in prod'],
        correctIndex: 1,
        explanation: 'Set `cancel-in-progress: false` in prod so rapid merges queue cleanly instead of killing an active rollout mid-flight.',
      },
      {
        id: 'd11-mcq12',
        topic: 'GitHub Actions Reuse',
        question: 'Which trigger turns a GitHub Actions workflow into a Reusable Workflow callable across repositories?',
        options: ['on: reusable', 'on: workflow_dispatch', 'on: workflow_call', 'on: repository_dispatch'],
        correctIndex: 2,
        explanation: '`on: workflow_call` exposes typed inputs, secrets, and outputs to calling workflows.',
      },
      {
        id: 'd11-mcq13',
        topic: 'Azure Pipelines Agents',
        question: 'When must you deploy a self-hosted agent instead of a Microsoft-hosted/GitHub-hosted runner?',
        options: [
          'For every Node.js project',
          'When deploying to private VPC/VNet endpoints unreachable from the public internet or requiring custom hardware',
          'Whenever using YAML files',
          'To use Docker images',
        ],
        correctIndex: 1,
        explanation: 'Self-hosted agents live inside private networks and support custom GPUs, OS images, or warm local caches.',
      },
      {
        id: 'd11-mcq14',
        topic: 'Security',
        question: 'Why should you avoid checking out untrusted fork code inside a `pull_request_target` workflow?',
        options: [
          'It runs slower',
          'It executes untrusted code with base repo write tokens and secrets—a critical supply-chain exploit',
          'Forks cannot run unit tests',
          'GitHub bans `pull_request_target` completely',
        ],
        correctIndex: 1,
        explanation: '`pull_request_target` carries privileged secrets and base-repo context; running PR code exposes them.',
      },
      {
        id: 'd11-mcq15',
        topic: 'Security',
        question: 'How do you defend against script injection when referencing `${{ github.event.pull_request.title }}`?',
        options: [
          'Wrap it in single quotes inside `run:`',
          'Map it to an `env:` variable first and reference `"$VAR"` in bash',
          'Base64 encode it manually',
          'Disable bash strict mode',
        ],
        correctIndex: 1,
        explanation: 'Mapping through `env:` prevents crafted titles containing `$(...)` or `;` from executing as shell commands.',
      },
      {
        id: 'd11-mcq16',
        topic: 'Kubernetes Deployments',
        question: 'Why is `helm upgrade --atomic --timeout 5m` recommended over plain `kubectl apply` in CI/CD?',
        options: [
          'It skips readiness probes',
          'It waits for pods to become healthy and auto-rolls back on failure',
          'It works without kubeconfig',
          'It pushes Docker images automatically',
        ],
        correctIndex: 1,
        explanation: 'Helm `--atomic` detects failed rollouts and reverts automatically to the previous healthy release.',
      },
      {
        id: 'd11-mcq17',
        topic: 'Azure App Service',
        question: 'Which Azure App Service setting tells the platform which port a custom Docker container listens on?',
        options: ['APP_PORT', 'WEBSITES_PORT', 'DOCKER_LISTEN_PORT', 'CONTAINER_BIND'],
        correctIndex: 1,
        explanation: 'Setting `WEBSITES_PORT` (e.g., 3000) prevents 502 startup probe failures when apps do not bind port 80.',
      },
      {
        id: 'd11-mcq18',
        topic: 'Artifacts',
        question: 'What is the core principle behind passing Pipeline Artifacts between Build and Deploy stages?',
        options: [
          'Rebuild faster in every environment',
          'Build once, deploy many—ensuring prod runs the exact verified bits tested in staging',
          'Avoid using Git tags',
          'Delete test results early',
        ],
        correctIndex: 1,
        explanation: 'Promoting immutable artifacts prevents dependency drift between staging verification and production.',
      },
      {
        id: 'd11-mcq19',
        topic: 'Azure Pipelines Checks',
        question: 'Which Azure DevOps Environment check prevents two pipelines from modifying the same environment concurrently?',
        options: ['Business Hours', 'Exclusive Lock', 'Branch Control', 'Required Template'],
        correctIndex: 1,
        explanation: 'Exclusive Lock serializes deployments so concurrent releases never collide.',
      },
      {
        id: 'd11-mcq20',
        topic: 'Supply Chain Security',
        question: 'What is the strongest way to pin third-party GitHub Actions in production workflows?',
        options: [
          '@main',
          '@latest',
          '@v4',
          'Full 40-character commit SHA (with comment noting version)',
        ],
        correctIndex: 3,
        explanation: 'Major tags like `@v4` are mutable; pinning to a full commit SHA prevents malicious tag hijacking.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd11-tq1',
        topic: 'Azure Pipelines YAML',
        question: 'Explain compile-time `${{ }}`, runtime `$[ ]`, and macro `$( )` variable expansion in Azure Pipelines.',
        modelAnswer: '`${{ ... }}` evaluates at compile time before agents are assigned (parameters, templates, conditional YAML). `$[ ... ]` evaluates at runtime right before a job or stage begins (conditions, cross-job outputs). `$(var)` macro syntax substitutes values immediately before each step executes.',
        keyPoints: ['Two-phase pipeline engine', 'Compile-time vs runtime', 'Use variables[x] in conditions', 'Macro expands per step'],
      },
      {
        id: 'd11-tq2',
        topic: 'Classic vs YAML',
        question: 'Compare Azure DevOps Classic Release Pipelines with Multi-Stage YAML Pipelines.',
        modelAnswer: 'Classic separates UI-configured build and release definitions with a visual stage matrix and easy ad-hoc cloning, but lacks Git history, branch testing, and PR review. Multi-Stage YAML unites CI and CD in version-controlled code, supports Environment approvals/checks, and enforces org security via `extends` templates.',
        keyPoints: ['Git versioning & PR review', 'Visual matrix vs code', 'extends templates', 'Unified CI/CD'],
      },
      {
        id: 'd11-tq3',
        topic: 'OIDC Federation',
        question: 'Walk through the step-by-step flow of GitHub Actions OIDC authentication to AWS IAM or Azure Entra ID.',
        modelAnswer: 'With `id-token: write`, the job requests a signed JWT from GitHub\'s OIDC issuer containing repo, branch, and environment claims. The action sends this JWT to AWS STS (`AssumeRoleWithWebIdentity`) or Entra ID. The cloud provider validates the signature against GitHub\'s JWKS and checks the trust policy `sub`/`aud` claim before issuing short-lived credentials expiring in under an hour.',
        keyPoints: ['id-token: write', 'Signed JWT claims', 'JWKS verification', 'Short-lived credentials, zero static keys'],
      },
      {
        id: 'd11-tq4',
        topic: 'Agents & Pools',
        question: 'How do you decide between hosted runners and self-hosted agents in AWS/Azure?',
        modelAnswer: 'Default to hosted runners for fast, isolated, zero-maintenance public/standard builds. Switch to self-hosted agents (ideally ephemeral VMs via VMSS or Kubernetes ARC pods) when pipelines must access private VPC/VNet endpoints (private AKS/EKS/RDS), require GPU/custom OS tooling, or benefit from very large warm caches.',
        keyPoints: ['Private network access', 'Zero maintenance vs warm cache', 'Ephemeral vs persistent security', 'Spot autoscaling'],
      },
      {
        id: 'd11-tq5',
        topic: 'GitHub Actions Reuse',
        question: 'Compare Composite Actions vs Reusable Workflows in GitHub Actions.',
        modelAnswer: 'A Composite Action bundles multiple *steps* running inside a single caller job on the caller\'s runner. A Reusable Workflow (`on: workflow_call`) shares full *jobs* with their own runners, Environments, approvals, outputs, and isolated secret scopes—ideal for standardized org-wide build/scan/deploy pipelines.',
        keyPoints: ['Steps vs Jobs', 'Caller runner vs own runner', 'Environment/secret scoping', 'workflow_call'],
      },
      {
        id: 'd11-tq6',
        topic: 'Environments & Approvals',
        question: 'Describe how Environments enforce separation of duties and prevent broken production rollouts.',
        modelAnswer: 'Environments bind protection rules—required peer reviewers (self-approval disabled), Branch Control (`main` only), Business Hours windows, Wait Timers, and Exclusive Locks—before granting access to Environment Secrets or OIDC deploy roles. Deployment history records exact approver, timestamp, commit, and artifact.',
        keyPoints: ['Self-approval disabled', 'Branch Control', 'Exclusive Lock', 'Zero runner minutes consumed while paused'],
      },
      {
        id: 'd11-tq7',
        topic: 'Cloud Deployment',
        question: 'Explain why immutable image tags and `helm upgrade --atomic` are critical for reliable EKS/AKS pipelines.',
        modelAnswer: 'Immutable SHA tags guarantee prod runs the exact tested image and make rollback unambiguous. `helm upgrade --atomic` waits for readiness probes to succeed within `--timeout` and automatically rolls back to the prior healthy release if pods fail—unlike plain `kubectl apply` which succeeds immediately even on CrashLoopBackOff.',
        keyPoints: ['SHA-tagged immutability', 'Readiness probe gating', 'Automatic rollback', 'Avoid :latest'],
      },
      {
        id: 'd11-tq8',
        topic: 'Azure App Service',
        question: 'How do Deployment Slots provide zero-downtime releases and instant rollback on Azure App Service?',
        modelAnswer: 'The pipeline deploys the new container image to a `staging` slot, warms up the container, and runs smoke tests against its isolated URL. After approval, an atomic slot swap exchanges VIP routing between `staging` and `production` with zero dropped connections. Rolling back simply swaps the slots back in seconds.',
        keyPoints: ['Warm-up before traffic cutover', 'Isolated smoke test URL', 'Atomic VIP swap', 'Reverse swap rollback'],
      },
      {
        id: 'd11-tq9',
        topic: 'Security',
        question: 'List four critical security controls for GitHub Actions workflows in an enterprise organization.',
        modelAnswer: 'Enforce least-privilege `permissions: contents: read` at workflow root, pin third-party actions to full 40-char commit SHAs, map untrusted `${{ github.event.* }}` contexts through `env:` before shell scripts (preventing injection), and forbid executing fork PR code inside `pull_request_target` workflows.',
        keyPoints: ['Least-privilege GITHUB_TOKEN', 'SHA pinning', 'No inline untrusted contexts', 'Avoid unsafe pull_request_target'],
      },
      {
        id: 'd11-tq10',
        topic: 'Cost Optimization',
        question: 'How can a startup stay comfortably inside free CI/CD tiers on GitHub Actions and Azure DevOps?',
        modelAnswer: 'Use `ubuntu-latest` (1x multiplier vs 2x Windows / 10x macOS), add `paths-ignore` for docs/markdown, enable `concurrency` cancellation on PR branches, cache dependencies with `actions/cache` / `Cache@2`, set job `timeout-minutes`, and keep learning/open-source repos public for unlimited GitHub Actions minutes.',
        keyPoints: ['1x Linux runners', 'Path filters', 'PR concurrency cancel', 'Dependency caching & timeouts'],
      },
    ],
    commandTasks: [
      {
        id: 'd11-cmd1',
        topic: 'Azure CLI Pipeline Trigger',
        prompt: 'Queue the Azure Pipeline named `orders-api-ci-cd` on branch `main` using Azure CLI.',
        expectedCommand: 'az pipelines run --name orders-api-ci-cd --branch main',
        acceptedPatterns: ['az pipelines run.*--name orders-api-ci-cd.*--branch main'],
        explanation: 'Queues an immediate run against the specified branch via the azure-devops CLI extension.',
        hint: 'Use az pipelines run with --name and --branch.',
      },
      {
        id: 'd11-cmd2',
        topic: 'GitHub Actions Local Lint',
        prompt: 'Lint `.github/workflows/ci-cd.yml` locally in WSL2 using `actionlint`.',
        expectedCommand: 'actionlint .github/workflows/ci-cd.yml',
        acceptedPatterns: ['actionlint .github/workflows/ci-cd.yml', 'actionlint'],
        explanation: 'Catches schema errors, bad contexts, and ShellCheck issues before pushing.',
        hint: 'Invoke actionlint with the workflow file path.',
      },
      {
        id: 'd11-cmd3',
        topic: 'GitHub Environment Secret',
        prompt: 'Set an Environment-scoped secret named `API_ENDPOINT` for environment `staging` with value `https://staging.example.com` using GitHub CLI.',
        expectedCommand: 'gh secret set API_ENDPOINT --env staging --body "https://staging.example.com"',
        acceptedPatterns: ['gh secret set API_ENDPOINT.*--env staging'],
        explanation: 'Scopes the secret strictly to jobs targeting `environment: staging`.',
        hint: 'Use gh secret set with --env staging and --body.',
      },
      {
        id: 'd11-cmd4',
        topic: 'App Service Slot Swap',
        prompt: 'Swap slot `staging` into `production` for Azure App Service `my-orders-app` in resource group `rg-prod`.',
        expectedCommand: 'az webapp deployment slot swap --resource-group rg-prod --name my-orders-app --slot staging --target-slot production',
        acceptedPatterns: ['az webapp deployment slot swap.*rg-prod.*my-orders-app.*staging.*production', 'az webapp deployment slot swap'],
        explanation: 'Atomically flips traffic to the warmed staging slot for zero-downtime release.',
        hint: 'Use az webapp deployment slot swap with --slot and --target-slot.',
      },
      {
        id: 'd11-cmd5',
        topic: 'Helm Atomic Deploy',
        prompt: 'Upgrade or install Helm release `orders-api` from `./chart` in namespace `prod` with image tag `a1b2c3d` and automatic rollback.',
        expectedCommand: 'helm upgrade --install orders-api ./chart -n prod --set image.tag=a1b2c3d --atomic --timeout 5m',
        acceptedPatterns: ['helm upgrade --install orders-api.*--atomic', 'helm upgrade.*orders-api.*--set image.tag=a1b2c3d.*--atomic'],
        explanation: '`--atomic` waits for readiness probes and rolls back automatically on failure.',
        hint: 'Use helm upgrade --install with --set image.tag=... and --atomic.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd11-tr1',
        topic: 'OIDC Authentication',
        symptom: 'GitHub Actions fails with `Not authorized to perform sts:AssumeRoleWithWebIdentity` right after adding `environment: prod`.',
        question: 'Why did OIDC suddenly stop working and how do you fix it?',
        rootCause: 'Adding `environment: prod` changed the JWT `sub` claim from `repo:org/repo:ref:refs/heads/main` to `repo:org/repo:environment:prod`, mismatching the IAM trust policy.',
        resolutionSteps: [
          'Update the IAM trust policy `StringEquals` condition to match `repo:org/repo:environment:prod`.',
          'Confirm `permissions: id-token: write` is set on the deploy job.',
          'Re-run the deploy job and confirm temporary STS credentials issue cleanly.',
        ],
      },
      {
        id: 'd11-tr2',
        topic: 'Azure Pipelines Parallelism',
        symptom: 'First pipeline run in a brand-new Azure DevOps organization fails immediately with "No hosted parallelism has been purchased or granted".',
        question: 'Why does this occur and what are the two ways to unblock?',
        rootCause: 'Microsoft requires a manual free parallelism request on new organizations to deter crypto-mining abuse.',
        resolutionSteps: [
          'Submit the official free parallelism request form for your organization URL.',
          'While awaiting approval (1-2 days), register a temporary self-hosted agent on WSL2/VM so work proceeds unblocked.',
        ],
      },
      {
        id: 'd11-tr3',
        topic: 'Azure Key Vault Secrets',
        symptom: 'Azure Pipelines job linked to Key Vault Variable Group passes an empty string to a bash script.',
        question: 'What caused the blank variable and how do you fix it?',
        rootCause: 'Azure Pipelines intentionally omits secret variables from implicit bash environment variables.',
        resolutionSteps: [
          'Add an explicit `env:` block on the `bash:` step mapping `MY_SECRET: $(keyVaultSecretName)`.',
          'Verify Key Vault access policy/RBAC grants Get/List to the Service Connection identity.',
        ],
      },
      {
        id: 'd11-tr4',
        topic: 'Private AKS Deploy',
        symptom: 'Hosted agent runs `az aks get-credentials` successfully, then `kubectl` times out connecting to port 443.',
        question: 'Why does `kubectl` time out and how should you resolve it?',
        rootCause: 'The AKS API server is private (RFC1918 IP inside a VNet) and unreachable from public Microsoft-hosted runners.',
        resolutionSteps: [
          'Deploy a self-hosted Azure Pipelines agent inside the AKS VNet or peered subnet.',
          'Alternatively, use `az aks command invoke` for lightweight operations.',
        ],
      },
      {
        id: 'd11-tr5',
        topic: 'GitHub Token 403',
        symptom: 'A GitHub Actions job fails with `HTTP 403: Resource not accessible by integration` when trying to push to GHCR or comment on a PR.',
        question: 'How do you fix this without over-granting permissions?',
        rootCause: 'Repository or workflow defaults `GITHUB_TOKEN` to read-only (`contents: read`).',
        resolutionSteps: [
          'Keep top-level `permissions: contents: read`.',
          'Add job-level `permissions:` granting only the exact missing scope (e.g., `packages: write` or `pull-requests: write`).',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd11-sc1',
        topic: 'Multi-Cloud Delivery',
        title: 'Standardize CI/CD Across AWS EKS and Azure AKS',
        scenario: 'An acquired startup runs GitHub Actions deploying to AWS EKS, while the parent company runs Azure DevOps deploying to Azure AKS. Both teams maintain duplicate Dockerfile builds and static cloud keys.',
        question: 'Propose a secure, minimal-toil architecture unifying standards across both clouds.',
        modelSolution: 'Keep each team\'s native CI tool where it fits best, but mandate one shared container contract (non-root, `/healthz`, SHA-tagged immutable images) and central reusable scan/build workflows. Replace every static AWS key and Azure client secret with OIDC/Workload Identity Federation locked to `environment: prod`, require manual reviewer approvals + Branch Control, and standardize deployments on `helm upgrade --atomic`.',
        tradeoffs: ['Dual CI tools mean platform engineers understand both YAML dialects.', 'OIDC requires initial trust-policy governance per repo but slashes breach/rotation risk.'],
      },
      {
        id: 'd11-sc2',
        topic: 'Quota Exhaustion',
        title: 'Private Repo Exhausts 2,000 Monthly GitHub Actions Minutes by Day 15',
        scenario: 'A 12-person startup hits 100% of its free GitHub Actions private repo quota halfway through the month. Every PR runs macOS + Windows + Linux builds on every single commit push—even README typo edits.',
        question: 'How do you bring usage comfortably back under 2,000 minutes/month without slowing development?',
        modelSolution: 'Move PR CI strictly to `ubuntu-latest` (1x vs 10x macOS / 2x Windows), run macOS/Windows matrices only nightly or on release tags, add `paths-ignore` for docs/markdown, enable `concurrency.cancel-in-progress: true` on PRs, enable dependency caching, and set strict `timeout-minutes: 15`.',
        tradeoffs: ['Platform-specific Windows/macOS regressions may surface nightly instead of on every PR commit.'],
      },
      {
        id: 'd11-sc3',
        topic: 'Broken Concurrent Deploy',
        title: 'Two Rapid Merges Leave Production Half-Deployed',
        scenario: 'Two developers merged PRs to `main` 20 seconds apart. Both GitHub Actions pipelines triggered simultaneously, racing two `helm upgrade` commands against the same production namespace and leaving the release stuck in `pending-upgrade`.',
        question: 'How do you recover immediately and prevent this permanently?',
        modelSolution: 'Immediately inspect `helm history`, verify active pods, run `helm rollback orders-api <last-good-rev> -n prod` to restore healthy state. Permanently add a production `concurrency: { group: deploy-prod, cancel-in-progress: false }` block (or Azure DevOps Exclusive Lock check) plus `helm upgrade --atomic --timeout 5m` so deployments execute strictly one at a time.',
        tradeoffs: ['Queued prod deploys wait slightly longer during merge bursts, trading raw speed for guaranteed state integrity.'],
      },
    ],
    miniProject: {
      title: 'Passwordless Dual-Cloud CI/CD Blueprint Mini-Project',
      prompt: 'Author a complete, validated repository containing both `.github/workflows/ci-cd.yml` and `azure-pipelines.yml` targeting a containerized API with OIDC trust policies and Environment approval gates.',
      requirements: [
        'Zero static cloud access keys or passwords anywhere in repo files.',
        'GitHub Actions workflow implements least-privilege `permissions:`, smart `concurrency`, matrix tests, artifact passing, and `prod` Environment.',
        'Azure Pipelines YAML uses multi-stage Build -> Deploy, typed runtime parameters, and explicit `env:` mapping for any secret.',
        'AWS OIDC trust policy restricts access strictly to `repo:<owner>/<repo>:environment:prod`.',
      ],
      acceptanceCriteria: [
        'All YAML and JSON files pass local syntax validation (`actionlint`/YAML/JSON).',
        'GitHub Actions run completes green on a public repo with Node 20/22 matrix.',
        'Manual `prod` Environment reviewer gate pauses execution without error.',
      ],
      estimatedMinutes: 45,
    },
  },
  interviews: [
    {
      id: 'd11-int1',
      dayNumber: 11,
      category: 'Beginner',
      topic: 'Platform Comparison',
      question: 'How do Azure Pipelines and GitHub Actions compare conceptually?',
      modelAnswer: 'Both are cloud-native YAML CI/CD platforms running ephemeral hosted or self-hosted agents. Azure Pipelines organizes work as Stages -> Jobs -> Steps with built-in Enterprise Environments, Variable Groups, and Key Vault links. GitHub Actions uses Workflows -> Jobs -> Steps with tight GitHub PR/event integration, a massive Marketplace of Actions, and reusable `workflow_call` templates.',
      keyTerms: ['YAML', 'Stages/Jobs/Steps', 'Runners/Agents', 'Environments', 'OIDC'],
      followUpQuestion: 'Can GitHub Actions deploy to Azure and Azure Pipelines deploy to GitHub repos?',
      followUpAnswer: 'Yes—both are fully interoperable. GitHub Actions deploys natively to Azure via `azure/login@v2` (OIDC), and Azure Pipelines triggers directly from GitHub repositories.',
    },
    {
      id: 'd11-int2',
      dayNumber: 11,
      category: 'Intermediate',
      topic: 'Variable Expansion',
      question: 'Explain the three variable syntaxes in Azure Pipelines YAML and give one use case for each.',
      modelAnswer: 'Compile-time `${{ variables.env }}` or `${{ parameters.env }}` expands before agents start (used for templates and conditional YAML keys). Runtime `$[ variables.myOut ]` evaluates at stage/job start (used inside `condition:` and cross-job output dependencies). Macro `$(myVar)` expands inside step inputs/scripts right before execution.',
      keyTerms: ['Compile-time', 'Runtime', 'Macro', 'Parameters', 'Conditions'],
      followUpQuestion: 'Why don\'t secret variables auto-expand inside `bash:` scripts in Azure Pipelines?',
      followUpAnswer: 'Security by default—secrets must be mapped explicitly through the step\'s `env:` block so unrelated scripts cannot inadvertently read or leak them.',
    },
    {
      id: 'd11-int3',
      dayNumber: 11,
      category: 'Advanced',
      topic: 'Supply Chain Security',
      question: 'How do you harden GitHub Actions pipelines against supply-chain attacks and secret theft?',
      modelAnswer: 'Enforce least-privilege `permissions: contents: read` globally and grant `id-token: write` only on deploy jobs; pin third-party actions to full 40-character commit SHAs updated via Dependabot; replace static cloud keys with OIDC locked to `environment: prod`; map untrusted `${{ github.event.* }}` inputs via `env:` to block shell injection; prohibit checking out fork PR code under `pull_request_target`; and enforce required reviewers on protected Environments.',
      keyTerms: ['SHA pinning', 'OIDC', 'permissions', 'Script injection', 'pull_request_target'],
      followUpQuestion: 'What tool can lint your GitHub Actions YAML and embedded bash scripts locally?',
      followUpAnswer: '`actionlint` validates workflow schema, expression types, and automatically invokes ShellCheck against embedded `run:` blocks.',
    },
    {
      id: 'd11-int4',
      dayNumber: 11,
      category: 'Scenario',
      topic: 'Cloud Deployment Choice',
      question: 'A team wants to deploy 3 stateless Node.js APIs to Azure with zero-downtime releases and minimal ops burden. Would you pick AKS or App Service?',
      modelAnswer: 'For 3 stateless APIs, Azure App Service (for Containers) or Azure Container Apps is dramatically simpler and cheaper to operate than AKS. App Service gives managed TLS, built-in Deployment Slots for zero-downtime smoke-tested swaps, and instant reverse-swap rollback—without maintaining Kubernetes node pools, ingress controllers, or control-plane upgrades. Move to AKS only when microservice count, custom networking, or multi-cloud portability justifies Kubernetes overhead.',
      keyTerms: ['App Service', 'Deployment Slots', 'AKS overhead', 'Zero-downtime swap', 'TCO'],
      followUpQuestion: 'What environment setting must be configured when deploying a container listening on port 3000 to App Service?',
      followUpAnswer: '`WEBSITES_PORT=3000`, so App Service health probes target the container\'s real listening port instead of defaulting to 80/8080.',
    },
    {
      id: 'd11-int5',
      dayNumber: 11,
      category: 'Troubleshooting',
      topic: 'OIDC Failure',
      question: 'A GitHub Actions deploy job suddenly fails with `sts:AssumeRoleWithWebIdentity` access denied right after migrating it to `environment: prod`. How do you troubleshoot?',
      modelAnswer: 'Check the IAM role trust policy `StringEquals` condition for `token.actions.githubusercontent.com:sub`. When `environment: prod` is declared, GitHub changes the `sub` claim from `repo:org/repo:ref:refs/heads/main` to `repo:org/repo:environment:prod`. Also confirm `permissions: id-token: write` is present on that job and `aud` equals `sts.amazonaws.com`.',
      keyTerms: ['sub claim', 'aud claim', 'environment:prod', 'id-token: write', 'Trust policy'],
      followUpQuestion: 'Does placing `permissions:` on the workflow root override job-level `permissions:`?',
      followUpAnswer: 'No—specifying `permissions:` on a job replaces the workflow-level set for that job, so remember to re-include `contents: read` if that job also checks out code.',
    },
    {
      id: 'd11-int6',
      dayNumber: 11,
      category: 'Command',
      topic: 'Safe EKS Rollout',
      question: 'Give the single Helm command you would run inside a CD pipeline to deploy `orders-api` to EKS with automatic rollback if pods fail readiness probes.',
      modelAnswer: '`helm upgrade --install orders-api ./charts/orders-api --namespace prod --set image.tag=$SHORT_SHA --atomic --timeout 5m`. Using `--atomic` implies `--wait` and automatically rolls back to the last known-good revision if the rollout fails within 5 minutes.',
      keyTerms: ['helm upgrade --install', '--atomic', '--timeout', 'Readiness probe', 'Auto-rollback'],
      followUpQuestion: 'Why not just use `kubectl apply -f`?',
      followUpAnswer: '`kubectl apply` returns exit code 0 immediately once objects are accepted by the API server, masking ImagePullBackOff or CrashLoopBackOff unless followed by `kubectl rollout status`.',
    },
    {
      id: 'd11-int7',
      dayNumber: 11,
      category: 'Incident',
      topic: 'Concurrent Release Collision',
      question: 'During a frantic Friday hotfix, two Azure Pipelines / GitHub Actions production deploys executed simultaneously, corrupting a Helm release into `pending-upgrade`. What do you do right now and permanently?',
      modelAnswer: 'Right now: freeze merges to `main`, inspect active pods and `helm history orders-api -n prod`, and execute `helm rollback orders-api <last-deployed-rev> -n prod` (or clear stuck lock secret cautiously if truly orphaned) until `/health` returns 200. Permanently: enable **Exclusive Lock** on the Azure DevOps `prod` Environment (or `concurrency: { group: deploy-prod, cancel-in-progress: false }` in GitHub Actions), disable Friday afternoon releases via Business Hours checks where appropriate, and require `--atomic` on every Helm deploy.',
      keyTerms: ['helm history', 'helm rollback', 'Exclusive Lock', 'cancel-in-progress: false', 'Business Hours'],
      followUpQuestion: 'Why must you set `cancel-in-progress: false` rather than `true` in production?',
      followUpAnswer: 'Aborting a deployment mid-flight leaves half-applied Kubernetes objects, DB migrations, or locked Terraform state; production releases must queue sequentially.',
    },
  ],
  resources: [
    {
      title: 'Azure Pipelines YAML Schema Reference',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/devops/pipelines/yaml-schema/',
      description: 'Complete official schema reference for stages, jobs, steps, pools, variables, parameters, and conditions.',
      technology: 'Azure',
    },
    {
      title: 'Azure Pipelines Environments, Approvals & Checks',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals',
      description: 'Official documentation on manual approvals, branch control, exclusive locks, and business hours gates.',
      technology: 'Azure',
    },
    {
      title: 'Azure Pipelines Agents & Pools',
      type: 'Architecture',
      url: 'https://learn.microsoft.com/en-us/azure/devops/pipelines/agents/agents',
      description: 'Guide comparing Microsoft-hosted vs self-hosted agents, VMSS pools, and capabilities.',
      technology: 'Azure',
    },
    {
      title: 'GitHub Actions Official Documentation',
      type: 'Official Docs',
      url: 'https://docs.github.com/en/actions',
      description: 'Primary reference for workflows, matrix builds, caching, artifacts, runners, and reusable workflows.',
      technology: 'CI/CD',
    },
    {
      title: 'GitHub Actions Security Hardening & OIDC',
      type: 'Official Docs',
      url: 'https://docs.github.com/en/actions/security-for-github-actions/security-hardening-your-deployments/about-security-hardening-with-openid-connect',
      description: 'Official guide to passwordless OIDC federation with AWS IAM, Microsoft Entra ID, and GCP.',
      technology: 'DevSecOps',
    },
    {
      title: 'Deploying to Azure with GitHub Actions',
      type: 'Tutorial',
      url: 'https://docs.github.com/en/actions/use-cases-and-examples/deploying/deploying-to-azure-app-service',
      description: 'Official walkthrough for building and shipping apps cleanly from GitHub Actions into Azure.',
      technology: 'Azure',
    },
  ],
};
