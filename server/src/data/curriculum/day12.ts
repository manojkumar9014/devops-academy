import type { DayCurriculum } from '../../../../shared/types.js';

export const day12: DayCurriculum = {
  dayNumber: 12,
  slug: 'terraform-and-infrastructure-as-code',
  title: 'Terraform and Infrastructure as Code',
  subtitle: 'Declaratively design, provision, lock, modularize, and destroy AWS & Azure cloud infrastructure with Terraform',
  phase: 'Phase 4: Infrastructure as Code & Automation',
  estimatedHours: 8,
  difficulty: 'Intermediate',
  skills: ['Terraform', 'AWS', 'Azure', 'Networking', 'DevSecOps', 'CI/CD'],
  overview:
    'Day 12 transitions you from clicking through cloud consoles ("ClickOps") to version-controlled, repeatable Infrastructure as Code (IaC) using HashiCorp Terraform. You will master declarative vs imperative thinking, Terraform\'s internal Core-Provider-State-DAG architecture, AWS and AzureRM providers, resources and data sources, variables with validation and locals, outputs, remote state backends with locking (S3 + DynamoDB / native S3 lockfile and Azure Blob Storage), drift detection, import/state operations, reusable modules, cost reviews with Infracost, and safe CI/CD execution.',
  objectives: [
    'Distinguish declarative vs imperative IaC and mutable vs immutable infrastructure, explaining idempotency and configuration drift.',
    'Explain Terraform Core, gRPC provider plugins, dependency DAG graphs, `.terraform.lock.hcl`, and state files.',
    'Author clean AWS and AzureRM configurations using providers, resources, data sources, variables with validation, locals, outputs, and `for_each`.',
    'Configure encrypted remote backends with state locking on AWS (S3 + DynamoDB / S3 native lockfile) and Azure (Storage Account Blob backend).',
    'Operate safely on existing state using `terraform plan -refresh-only`, `state list/show/mv`, `import` blocks, `moved` blocks, and `-replace`.',
    'Build reusable child modules, estimate costs before applying with `terraform plan` + Infracost, practice safely with optional LocalStack, and always run `terraform destroy`.',
  ],
  costWarning: {
    level: 'FREE_TIER',
    summary:
      'Always review `terraform plan` output (and optionally Infracost CLI) BEFORE running `terraform apply`. You can practice 100% free using LocalStack (Docker-based local AWS emulator) or stay strictly inside AWS Free Tier (e.g., t3.micro/t2.micro + S3) and Azure Free Account (B1s + Blob Storage).',
    estimatedCost: '$0.00 using LocalStack or strict Free Tier; charges accrue if paid resources are left running',
    cleanupReminder:
      'MANDATORY: Run `terraform destroy` immediately after completing every lab or cloud experiment, and verify deletion inside the AWS/Azure console so zero NAT Gateways, Load Balancers, Public IPs, or VMs remain running.',
    tips: [
      'Always save and inspect execution plans (`terraform plan -out=tfplan`) before running `terraform apply tfplan`.',
      'Install Infracost (free CLI tier) to print estimated monthly cloud dollars directly from `terraform plan` before provisioning.',
      'Use LocalStack inside Docker on WSL2 for unlimited $0.00 practice of S3, IAM, DynamoDB, and VPC workflows offline.',
      'Watch out for silent cost traps: NAT Gateways (~$32/mo), EKS/AKS control planes, and unattached Elastic IPs / Managed Disks.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: IaC & Terraform Architecture', duration: '75 min', focus: 'Declarative vs imperative, immutable vs mutable, Core/Providers/DAG/State lifecycle' },
    { block: 'Block 2: Providers, Resources & HCL', duration: '90 min', focus: 'AWS & AzureRM providers, resources, data sources, lifecycle, for_each, expressions' },
    { block: 'Block 3: Variables, Locals & Outputs', duration: '60 min', focus: 'tfvars precedence, validation rules, sensitive flags, locals, outputs, workspaces' },
    { block: 'Block 4: State, Remote Backends & Ops', duration: '90 min', focus: 'Refresh/drift/locking, S3+DynamoDB & Azure Blob backends, import/moved/state mv' },
    { block: 'Block 5: Modules, Cost & Lab/Project', duration: '135 min', focus: 'Reusable modules, Infracost, LocalStack, CI/CD, and hands-on Terraform lab + mandatory destroy' },
    { block: 'Block 6: Assessment & Interviews', duration: '30 min', focus: '20 MCQs, technical Q&A, command tasks, troubleshooting, and interview prep' },
  ],
  architectureDiagram: `
   [HCL Code: main.tf / variables.tf / modules/]
                         |
           terraform init / validate / plan
                         |
                         v
            +-------------------------+
            |      Terraform Core     |  <--- Read/Lock ---> [Remote State Backend]
            |   (Builds DAG Graph)    |                       - AWS: S3 (SSE+Versioning) + DynamoDB / lockfile
            +-------------------------+                       - Azure: Blob Storage (AD Auth + Lease Lock)
                         |
                (gRPC Plugin RPC)
            +------------+------------+
            |                         |
            v                         v
   [AWS Provider Plugin]    [AzureRM Provider Plugin]
            |                         |
            v                         v
   [VPC / Subnet / EC2 / S3]  [VNet / Subnet / VM / Storage]
`,
  lessons: [
    {
      id: 'day12-lesson1',
      dayNumber: 12,
      orderIndex: 1,
      title: 'Infrastructure as Code Fundamentals & Terraform Architecture',
      summary:
        'Understand declarative vs imperative IaC, mutable vs immutable infrastructure, idempotency, and how Terraform Core, provider plugins, dependency graphs, and state work under the hood.',
      durationMinutes: 55,
      skills: ['Terraform', 'AWS', 'Azure', 'CI/CD'],
      introduction:
        'Provisioning cloud servers, networks, and firewalls by clicking buttons in the AWS or Azure Portal works once—until you need an identical staging environment, suffer a regional outage, or must explain to an auditor who opened port 22 to `0.0.0.0/0` three months ago. **Infrastructure as Code (IaC)** turns servers, VPCs, VNets, IAM roles, and databases into version-controlled code that goes through Git pull requests, automated checks, and deterministic deployments.',
      definition:
        '**Declarative IaC** (Terraform, Bicep, CloudFormation) specifies the *desired end state* ("I want a VPC with 2 private subnets"), and the engine figures out how to create, update, or delete resources to match. **Imperative IaC** (Bash scripts, raw AWS/Azure CLI loops) specifies *exact sequential commands*. **Immutable infrastructure** replaces modified servers with fresh builds rather than patching them in place (eliminating snowflake drift). **Idempotency** means running the same Terraform configuration twice produces zero unexpected duplicate resources or errors.',
      whyNeeded:
        'Manual ClickOps produces undocumented "snowflake" environments where dev differs subtly from prod, causing deployment outages. Terraform eliminates drift, lets teams stand up identical isolated environments in minutes, tracks every architectural change in Git history, supports multi-cloud provisioning (AWS + Azure + Kubernetes + GitHub) with a single language (**HCL**—HashiCorp Configuration Language), and enables safe cost/security preview before touching real cloud APIs.',
      howItWorksInternally:
        'Terraform consists of two cleanly separated parts: **Terraform Core** (a single Go binary you run) and **Provider Plugins** (standalone executables downloaded during `terraform init` into `.terraform/providers/`). Core parses `.tf` files, builds a **Directed Acyclic Graph (DAG)** of resource dependencies (creating independent resources in parallel while ordering dependent ones strictly), compares desired HCL against the current **state file** (`terraform.tfstate`) and refreshed live cloud APIs, and computes an execution plan (`+` create, `~` update in-place, `-/+` destroy & recreate, `-` destroy). Core invokes Provider Plugins over local **gRPC** to call AWS, Azure, or Kubernetes APIs. `.terraform.lock.hcl` pins exact provider checksums so every teammate and CI runner uses identical plugin binaries.',
      architecture:
        'Every Terraform root module follows a disciplined 5-step lifecycle: (1) `terraform init` downloads pinned providers/modules and initializes the remote backend; (2) `terraform fmt -check && terraform validate` formats and type-checks HCL offline; (3) `terraform plan -out=tfplan` acquires a state lock, refreshes real-world state, diffs desired vs actual, and saves an exact immutable plan; (4) `terraform apply tfplan` executes the approved graph mutations against cloud APIs; (5) `terraform destroy` tears down managed resources cleanly in reverse dependency order.',
      components: [
        { name: 'Terraform Core', role: 'Reads HCL, manages state, computes DAG execution plans, and orchestrates plugin RPC calls.' },
        { name: 'Provider Plugins', role: 'Cloud/SaaS API adapters (aws, azurerm, kubernetes, random) communicating with Core over gRPC.' },
        { name: 'Dependency Graph (DAG)', role: 'Orders resource creation/deletion automatically and maximizes safe parallel execution.' },
        { name: 'State (`terraform.tfstate`)', role: 'JSON mapping between logical HCL resource addresses and real cloud resource IDs/attributes.' },
        { name: '`.terraform.lock.hcl`', role: 'Committed lockfile pinning exact provider versions and SHA256 hashes for reproducible runs.' },
        { name: 'HCL (HashiCorp Config Language)', role: 'Human-readable declarative language supporting blocks, expressions, functions, and typed variables.' },
      ],
      realWorldUseCases: [
        'Provisioning identical Dev, Staging, and Production AWS VPC + EKS or Azure VNet + AKS environments from one codebase.',
        'Automating GitHub repository creation, branch protection rules, and team permissions using the GitHub Terraform provider.',
        'Rebuilding an entire disaster-recovery region in 20 minutes from Git after a catastrophic regional failure.',
        'Running automated cost (Infracost) and security (Checkov) gates on every infrastructure pull request before apply.',
      ],
      detailedExplanation:
        'Why does **Terraform keep a state file** when AWS/Azure APIs already know what exists? First, **metadata & mapping**: cloud tags are fragile and mutable; state records an authoritative 1:1 link between `aws_subnet.private[0]` and `subnet-0ab123cd456`. Second, **performance**: querying thousands of cloud resources across every region on every plan would throttle API rate limits—state caches known attributes. Third, **deletion tracking**: if you remove a `resource` block from `.tf` files, HCL alone has no memory that it used to exist; only state reveals that it must be destroyed.\n\nRegarding **Mutable vs Immutable** patterns: patching an existing EC2 VM via SSH over 2 years creates mutable drift that cannot be replicated. Immutable patterns bake fresh images (Packer/Docker) and replace instances cleanly (`create_before_destroy = true`), guaranteeing predictability.',
      practicalImplementation:
        'Install Terraform inside Ubuntu WSL2 via HashiCorp\'s official apt repository (never outdated distro snaps). Always commit `.terraform.lock.hcl` to Git and ALWAYS ignore `.terraform/`, `*.tfstate`, `*.tfstate.*`, `tfplan`, and secret `*.tfvars` in `.gitignore`. Run `terraform fmt -recursive` before every commit and get into the habit of reading EVERY line of `terraform plan`—especially looking for `forces replacement` (`-/+`) on databases or stateful disks!',
      commands: [
        {
          command: 'terraform version',
          description: 'Verify installed Terraform CLI version and platform architecture in WSL2.',
          explanation: 'Confirms binary is on PATH and matches Linux amd64/arm64 inside Ubuntu WSL2.',
          expectedOutput: 'Terraform v1.10.x\non linux_amd64',
        },
        {
          command: 'terraform init',
          description: 'Initialize working directory, backend configuration, modules, and provider plugins.',
          explanation: 'Downloads locked provider binaries into `.terraform/` and generates/updates `.terraform.lock.hcl`.',
          expectedOutput: 'Terraform has been successfully initialized!',
        },
        {
          command: 'terraform fmt -check -recursive && terraform validate',
          description: 'Verify canonical HCL formatting and offline syntax/type correctness.',
          explanation: 'Fast zero-cost static check suitable for pre-commit hooks and CI pull requests.',
          expectedOutput: 'Success! The configuration is valid.',
        },
        {
          command: 'terraform graph | head -n 15',
          description: 'Inspect the Graphviz DOT dependency graph generated by Terraform Core.',
          explanation: 'Visualizes exact resource ordering edges calculated before execution.',
          expectedOutput: 'digraph {\n  compound = "true"\n  "[root] aws_subnet.main (expand)" -> "[root] aws_vpc.main (expand)"',
        },
      ],
      configurationExamples: [
        {
          title: 'Minimal Modern Terraform Block & Version Pinning',
          filename: 'versions.tf',
          language: 'hcl',
          code: `terraform {
  required_version = ">= 1.6.0, < 2.0.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "~> 4.10"
    }
  }
}`,
          explanation: 'Pins Terraform CLI and provider major/minor versions safely using the pessimistic constraint operator (`~> 5.70` allows `>= 5.70.0` and `< 5.80.0` patch bumps without breaking major upgrades).',
        },
      ],
      commonErrors: [
        {
          error: 'Error: Inconsistent dependency lock file',
          cause: 'Someone upgraded a provider or ran init on a different OS without updating `.terraform.lock.hcl`.',
          fix: 'Run `terraform init -upgrade` intentionally if upgrading, or `terraform providers lock -platform=linux_amd64 -platform=darwin_arm64` for multi-OS teams.',
        },
        {
          error: 'Error: Duplicate provider configuration / Invalid block',
          cause: 'Two `provider "aws"` blocks declared without an `alias`, or placing HCL files inconsistently across directories.',
          fix: 'Add `alias = "west"` to secondary provider blocks for multi-region configurations.',
        },
        {
          error: 'Terraform binary not found in WSL2 even though installed on Windows',
          cause: 'Windows exe isn\'t Linux native and breaks path/permission behavior inside WSL2.',
          fix: 'Install native Linux Terraform inside Ubuntu WSL2 via HashiCorp\'s official apt repository.',
        },
      ],
      troubleshooting: [
        'Enable detailed provider debug logging temporarily with `TF_LOG=DEBUG terraform plan` (turn off immediately afterward and never paste auth headers!).',
        'Run `terraform init -reconfigure` when switching backend configurations cleanly.',
        'Check `.gitignore` immediately after `terraform init` so large `.terraform/` binaries are never committed to Git.',
      ],
      securityBestPractices: [
        'Always commit `.terraform.lock.hcl` to Git to prevent provider tampering/supply-chain mismatches.',
        'NEVER commit `terraform.tfstate`, `*.tfstate.backup`, or `tfplan` files—they frequently store plaintext secrets, DB passwords, and tokens!',
        'Pin both `required_version` and `required_providers` versions strictly in every root module.',
      ],
      awsExamples: {
        title: 'Terraform vs AWS CloudFormation / CDK',
        description: 'AWS CloudFormation is AWS-native and stores state inside AWS automatically (no S3 bucket needed), while Terraform works identically across AWS, Azure, GCP, Kubernetes, Datadog, and GitHub using one workflow.',
        example: 'CloudFormation = AWS-only JSON/YAML. Terraform = multi-cloud HCL + rich 4,000+ provider ecosystem.',
      },
      azureEquivalents: {
        title: 'Terraform vs Azure Bicep',
        description: 'Azure Bicep provides clean zero-state day-0 support for brand-new Azure APIs, whereas Terraform excels for multi-cloud/hybrid enterprises managing Azure + GitHub + Datadog + AWS together.',
        example: 'Bicep compiles to ARM templates (Azure-only). Terraform uses `azurerm` provider + remote Blob state.',
      },
      interviewQuestions: [
        {
          question: 'Why does Terraform require a state file even though cloud providers already track deployed resources?',
          answer: 'State provides (1) an authoritative mapping between HCL resource names and real cloud IDs, (2) a cache of resource metadata and dependencies to avoid API throttling, and (3) memory of previously managed resources so Terraform knows what to delete when blocks are removed from `.tf` code.',
        },
        {
          question: 'What is the meaning of the pessimistic version constraint `~> 5.70`?',
          answer: '`~> 5.70` allows upgrades to any newer version incrementing only the rightmost digit (`>= 5.70` and `< 6.0`—or for `~> 5.70.0`, `>= 5.70.0` and `< 5.71.0`), protecting you from breaking major releases while receiving compatible fixes.',
        },
      ],
      practicalAssignment: {
        title: 'Inspect Terraform Lifecycle Offline',
        objective: 'Install Terraform in WSL2 and inspect `.terraform/`, `.terraform.lock.hcl`, and `terraform graph`.',
        steps: [
          'Create a test directory with `versions.tf` pinning `hashicorp/random` (`~> 3.6`).',
          'Run `terraform init`, `terraform fmt -check`, `terraform validate`, and inspect `.terraform.lock.hcl`.',
          'Create a `.gitignore` blocking `.terraform/`, `*.tfstate*`, `tfplan`, and `*.secret.tfvars`.',
        ],
        deliverable: 'Initialized directory with verified `terraform version`, lockfile, and `.gitignore`.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day12-lesson2',
      dayNumber: 12,
      orderIndex: 2,
      title: 'Providers, Resources, Data Sources & HCL Expressions',
      summary:
        'Master AWS and AzureRM providers, resource blocks, read-only data sources, lifecycle meta-arguments, implicit vs explicit dependencies, `for_each` vs `count`, and multi-region provider aliases.',
      durationMinutes: 65,
      skills: ['Terraform', 'AWS', 'Azure', 'Networking'],
      introduction:
        'Once Terraform Core is initialized, **providers**, **resources**, and **data sources** do the real engineering work. Whether you are building an AWS VPC + S3 bucket + EC2 instance or an Azure Resource Group + VNet + Storage Account, understanding how HCL expressions link resources together cleanly makes your infrastructure readable, resilient, and refactor-safe.',
      definition:
        'A **Provider** configures API authentication and target region/subscription (`provider "aws"`, `provider "azurerm"`). A **Resource** (`resource "type" "local_name"`) creates, updates, and destroys a managed infrastructure object. A **Data Source** (`data "type" "local_name"`) performs a *read-only* lookup of pre-existing cloud resources (such as the latest Ubuntu AMI, existing VPC, or caller AWS account ID). **Meta-arguments** (`depends_on`, `count`, `for_each`, `lifecycle`, `provider`) modify how Terraform constructs or replaces resources.',
      whyNeeded:
        'Hardcoding AMI IDs (`ami-0abc123...`) breaks across regions and locks servers to outdated OS patches; `data "aws_ami"` fetches the latest patched image dynamically. Hardcoding duplicate subnet blocks wastes lines and causes copy-paste errors; `for_each` generates them cleanly from maps with stable keys that prevent accidental destruction when list items reorder.',
      howItWorksInternally:
        'Whenever Resource B references an attribute of Resource A (e.g., `vpc_id = aws_vpc.main.id`), Terraform detects an **implicit dependency** and automatically adds an edge `A -> B` in the DAG—creating A before B and destroying B before A. Use explicit `depends_on = [...]` *only* for hidden dependencies HCL cannot see (like an EC2 script depending on an IAM role policy attachment completing first). When evaluating `for_each = toset(["a", "b"])`, Terraform keys state entries by string key (`subnet["a"]`, `subnet["b"]`) rather than integer index (`subnet[0]`, `subnet[1]`). Removing `"a"` deletes only `"a"`—whereas `count` shifts indexes and destroys/recreates innocent resources!',
      architecture:
        'Use **provider aliases** for multi-region patterns (e.g., default `us-east-1` for CloudFront ACM certs, `alias = "mumbai"` for `ap-south-1` app workloads). Protect stateful databases and production storage with `lifecycle { prevent_destroy = true }`. Use `create_before_destroy = true` on zero-downtime Launch Templates/TLS certs, and `ignore_changes = [tags["LastPatched"]]` when external autoscalers or patch tools legitimately mutate specific attributes.',
      components: [
        { name: 'provider "aws" / "azurerm"', role: 'Authenticates and scopes cloud API calls; supports `default_tags` (AWS) and `alias` for multi-region.' },
        { name: 'resource block', role: 'Declares managed infrastructure created, tracked in state, updated, and destroyed by Terraform.' },
        { name: 'data block', role: 'Queries existing read-only cloud metadata (AMIs, AZs, account ID, Key Vaults, shared VNets).' },
        { name: 'for_each vs count', role: '`for_each` keys instances stably by map/set key; `count` indexes by integer (best for boolean `0/1` toggles).' },
        { name: 'lifecycle block', role: 'Guards destruction (`prevent_destroy`), rollout order (`create_before_destroy`), and drift exceptions (`ignore_changes`).' },
        { name: 'dynamic block', role: 'Generates repeated nested blocks (such as Security Group ingress rules) cleanly from a variable list.' },
      ],
      realWorldUseCases: [
        'Using `data "aws_ami"` and `data "aws_availability_zones"` so the same VPC + EC2 module deploys unchanged in any AWS region.',
        'Using `provider "aws" { default_tags { ... } }` to stamp `ManagedBy=Terraform`, `Owner`, and `CostCenter` onto every AWS resource automatically.',
        'Using `for_each` to provision 3 environment-specific subnets or 10 IAM developer policies without index-shift outages.',
        'Protecting production RDS databases and Azure Storage Accounts with `lifecycle { prevent_destroy = true }`.',
      ],
      detailedExplanation:
        'Notice a critical quirk of **`azurerm` v4.x**: the AzureRM provider requires `features {}` inside `provider "azurerm"` and explicitly expects `subscription_id` (or `ARM_SUBSCRIPTION_ID` env var). In contrast, AWS reads region/credentials cleanly from standard AWS CLI profiles (`AWS_PROFILE`), environment variables, or IAM/OIDC roles—and supports `default_tags` natively (saving dozens of repetitive `tags = ...` blocks).\n\nWhen refactoring **`count` vs `for_each`**: suppose you created 3 subnets using `count = 3` from `["10.0.1.0/24", "10.0.2.0/24", "10.0.3.0/24"]`. Deleting the *first* CIDR shifts index `[1]->[0]` and `[2]->[1]`, forcing Terraform to **destroy and recreate all remaining subnets**! Switching to `for_each` with descriptive keys (`{ app_a = "10.0.1.0/24", app_b = "10.0.2.0/24" }`) deletes strictly `app_a` and leaves `app_b` untouched.',
      practicalImplementation:
        'Adopt `for_each` by default for collections of resources, reserving `count` strictly for conditional toggles (`count = var.enable_bastion ? 1 : 0`). Never hardcode secrets or access keys inside `provider` blocks—authenticate via `aws sso login`, `az login`, or CI/CD OIDC environment variables. Keep `data` lookups explicit so Terraform resolves account IDs (`aws_caller_identity`) and current Azure client info (`azurerm_client_config`) dynamically.',
      commands: [
        {
          command: 'terraform providers schema -json | jq ".provider_schemas | keys"',
          description: 'List loaded provider schemas inside the current Terraform working directory.',
          explanation: 'Confirms which cloud provider APIs are initialized and inspectable offline.',
          expectedOutput: '[\n  "registry.terraform.io/hashicorp/aws",\n  "registry.terraform.io/hashicorp/azurerm"\n]',
        },
        {
          command: 'aws sts get-caller-identity && az account show --query "{name:name,id:id}" -o table',
          description: 'Verify active AWS account and Azure subscription BEFORE running `terraform apply`.',
          explanation: 'Prevents the classic mistake of deploying dev resources into a production account/subscription!',
          expectedOutput: '{"Account": "123456789012", ...}\nName              Id\n----------------  ------------------------------------\nAzure-Sandbox     xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx',
        },
        {
          command: 'terraform console',
          description: 'Open an interactive REPL to test HCL functions (`cidrsubnet`, `merge`, `try`, `toset`).',
          explanation: 'Fastest way to experiment with HCL expressions before editing `.tf` files.',
          expectedOutput: '> cidrsubnet("10.0.0.0/16", 8, 1)\n"10.0.1.0/24"',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS Provider + Data Source + for_each Subnets + Protected S3',
          filename: 'aws-main.tf',
          language: 'hcl',
          code: `provider "aws" {
  region = var.aws_region
  default_tags {
    tags = local.common_tags
  }
}

data "aws_availability_zones" "available" {
  state = "available"
}

data "aws_caller_identity" "current" {}

resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = { Name = "\${local.name_prefix}-vpc" }
}

resource "aws_subnet" "public" {
  for_each = var.public_subnets

  vpc_id                  = aws_vpc.main.id
  cidr_block              = each.value.cidr
  availability_zone       = data.aws_availability_zones.available.names[each.value.az_index]
  map_public_ip_on_launch = true
  tags                    = { Name = "\${local.name_prefix}-\${each.key}" }
}

resource "aws_s3_bucket" "app_data" {
  bucket = "\${local.name_prefix}-data-\${data.aws_caller_identity.current.account_id}"

  lifecycle {
    prevent_destroy = false # Set true in production!
  }
}`,
          explanation: 'Combines AWS `default_tags`, dynamic AZ and account ID data sources, `for_each` map-keyed subnets, globally unique S3 naming, and `lifecycle` guard comment.',
        },
        {
          title: 'AzureRM Provider + Resource Group + VNet + Storage Account',
          filename: 'azure-main.tf',
          language: 'hcl',
          code: `provider "azurerm" {
  features {}
  subscription_id = var.azure_subscription_id
}

resource "azurerm_resource_group" "main" {
  name     = "\${local.name_prefix}-rg"
  location = var.azure_location
  tags     = local.common_tags
}

resource "azurerm_virtual_network" "main" {
  name                = "\${local.name_prefix}-vnet"
  location            = azurerm_resource_group.main.location
  resource_group_name = azurerm_resource_group.main.name
  address_space       = [var.vpc_cidr]
  tags                = local.common_tags
}

resource "azurerm_subnet" "app" {
  for_each             = var.public_subnets
  name                 = "snet-\${each.key}"
  resource_group_name  = azurerm_resource_group.main.name
  virtual_network_name = azurerm_virtual_network.main.name
  address_prefixes     = [each.value.cidr]
}

resource "azurerm_storage_account" "app" {
  name                     = replace("\${local.name_prefix}sa", "-", "")
  resource_group_name      = azurerm_resource_group.main.name
  location                 = azurerm_resource_group.main.location
  account_tier             = "Standard"
  account_replication_type = "LRS"
  min_tls_version          = "TLS1_2"
  tags                     = local.common_tags
}`,
          explanation: 'Mirrors the AWS topology cleanly on Azure using `azurerm` v4 syntax, mandatory `features {}`, lowercase alphanumeric Storage Account naming, and TLS 1.2 enforcement.',
        },
      ],
      commonErrors: [
        {
          error: 'Error: BucketAlreadyExists (AWS S3) or StorageAccountAlreadyTaken (Azure)',
          cause: 'Both S3 bucket names and Azure Storage Account names must be globally unique across all cloud customers worldwide.',
          fix: 'Append account ID or a `random_id`/`random_string` suffix (keeping Azure Storage <= 24 lowercase alphanumeric chars).',
        },
        {
          error: 'Error: Missing required argument "features" block in provider "azurerm"',
          cause: 'AzureRM provider strictly requires `features {}` even when left empty.',
          fix: 'Add `features {}` inside your `provider "azurerm"` block.',
        },
        {
          error: 'Error: Invalid for_each argument - sensitive values or unknown until apply',
          cause: 'Keys in `for_each` must be known at plan time so Terraform can construct the DAG before calling APIs.',
          fix: 'Use static string keys from variables/locals for `for_each`, keeping dynamically computed IDs inside values only.',
        },
      ],
      troubleshooting: [
        'Use `terraform console` to verify `cidrsubnet()`, `replace()`, and `lower()` expressions before applying.',
        'Check Azure Naming Rules when provisioning Storage Accounts (3-24 chars, lowercase letters & numbers only—no hyphens!).',
        'For multi-region AWS resources (e.g., CloudFront certs in `us-east-1`), declare `provider "aws" { alias = "us_east_1"; region = "us-east-1" }` and pass `provider = aws.us_east_1` to the resource.',
      ],
      securityBestPractices: [
        'Never hardcode `access_key`, `secret_key`, or `client_secret` inside `provider` blocks—use IAM roles, SSO profiles, or OIDC.',
        'Enforce `min_tls_version = "TLS1_2"` and public access blocks on every S3 bucket and Azure Storage Account.',
        'Protect production databases, KMS keys, and remote state storage with `lifecycle { prevent_destroy = true }`.',
      ],
      awsExamples: {
        title: 'AWS Provider `default_tags` Cost Allocation',
        description: 'Every AWS resource automatically inherits tags declared in `provider "aws" { default_tags { ... } }`, dramatically simplifying FinOps billing reports.',
        example: 'default_tags { tags = { Environment = var.env, ManagedBy = "terraform", CostCenter = "eng-101" } }',
      },
      azureEquivalents: {
        title: 'AzureRM Resource Group Tag Inheritance Pattern',
        description: 'Azure Resource Groups organize lifecycle cleanly (deleting the RG removes child resources together), and `local.common_tags` stamps consistent tags on every resource.',
        example: 'tags = merge(local.common_tags, { Component = "network" })',
      },
      interviewQuestions: [
        {
          question: 'Why is `for_each` generally preferred over `count` when creating multiple subnets or IAM users?',
          answer: 'With `count`, resources are keyed by list index (`[0]`, `[1]`, `[2]`). Removing element `[0]` shifts every subsequent index down, causing Terraform to destroy and recreate unaffected resources! `for_each` keys resources by stable string keys (`["app_a"]`, `["app_b"]`), so removing one touches only that resource.',
        },
        {
          question: 'What is the difference between an implicit dependency and `depends_on`?',
          answer: 'An implicit dependency happens automatically whenever Resource B references an attribute of Resource A (e.g., `vpc_id = aws_vpc.main.id`). Explicit `depends_on` is only for hidden ordering constraints HCL cannot infer directly (like waiting for an IAM policy attachment before bootstrapping a VM).',
        },
      ],
      practicalAssignment: {
        title: 'Compare Side-by-Side AWS and Azure Network Definitions',
        objective: 'Write HCL files defining a VPC/VNet + 2 subnets using `for_each` and data sources.',
        steps: [
          'Test `cidrsubnet("10.10.0.0/16", 8, 1)` and `cidrsubnet("10.10.0.0/16", 8, 2)` in `terraform console`.',
          'Author `aws-main.tf` with `for_each` public subnets and `default_tags`.',
          'Author `azure-main.tf` with equivalent Resource Group, VNet, and subnets.',
        ],
        deliverable: 'Both `.tf` files formatted cleanly with `terraform fmt -check`.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day12-lesson3',
      dayNumber: 12,
      orderIndex: 3,
      title: 'Variables, Locals, Outputs, Validation & Workspaces',
      summary:
        'Parameterize reusable infrastructure safely using typed variables, custom validation rules, `tfvars` precedence, `locals` DRY expressions, `sensitive` outputs, and workspaces vs directory layouts.',
      durationMinutes: 55,
      skills: ['Terraform', 'AWS', 'Azure', 'DevSecOps'],
      introduction:
        'Hardcoding `cidr_block = "10.0.0.0/16"` or `instance_type = "t3.micro"` forces you to duplicate entire codebases for Dev, Staging, and Prod. Terraform **input variables**, **validation rules**, **locals**, and **outputs** make one configuration cleanly adaptable across every environment while catching typos *before* calling cloud APIs.',
      definition:
        '**Variables** (`variable "name"`) declare typed external inputs (`string`, `number`, `bool`, `list`, `map`, `object`) with optional defaults, `sensitive = true` log masking, and `validation {}` guardrails. **Locals** (`locals {}`) compute reusable internal expressions (naming prefixes, merged tag maps). **Outputs** (`output "name"`) expose resulting resource attributes (VPC ID, public URL, DB endpoint) to operators or downstream modules/stacks. **Workspaces** create isolated state instances inside one backend sharing the exact same code.',
      whyNeeded:
        'Validation blocks stop invalid environment names (like `"prdo"` instead of `"prod"`) or oversized VM types before running a single cloud call. Marking tokens/passwords `sensitive = true` masks them from terminal plan/apply output. Outputs connect modular stacks cleanly without manual copy-paste of resource IDs.',
      howItWorksInternally:
        'Terraform loads variable values in strict **precedence order (lowest to highest)**: (1) `default` inside `variable {}`; (2) `TF_VAR_<name>` environment variables; (3) `terraform.tfvars` / `terraform.tfvars.json`; (4) `*.auto.tfvars` (alphabetical); (5) explicit `-var` and `-var-file="prod.tfvars"` CLI flags (later flags win). Remember that `sensitive = true` hides values in CLI stdout only—Terraform **still stores the plaintext value inside `terraform.tfstate`**!',
      architecture:
        'Organize root variables cleanly: `variables.tf` (declarations + types + validations), `locals.tf` (naming convention `${var.project}-${var.env}`, merged tags), `outputs.tf` (exported IDs/URLs), and `envs/dev.tfvars`, `envs/staging.tfvars`, `envs/prod.tfvars`. For **environment isolation**, most mature enterprises prefer **separate directories per environment** (with separate remote state buckets/keys and separate IAM roles) over Terraform Workspaces alone—because workspaces make it dangerously easy to forget `terraform workspace select dev` and accidentally run `terraform destroy` inside `default`/prod!',
      components: [
        { name: 'variable with validation', role: 'Enforces allowed values, regex patterns, or numeric bounds at plan time.' },
        { name: 'terraform.tfvars / -var-file', role: 'Supplies environment-specific values cleanly outside core `.tf` logic.' },
        { name: 'sensitive = true', role: 'Redacts variable or output values in CLI plan/apply stdout (still encrypted only via remote backend!).' },
        { name: 'locals { }', role: 'Computes DRY naming prefixes, tag maps, and conditional logic referenced as `local.<name>`.' },
        { name: 'output { }', role: 'Prints/exports useful IDs, IPs, and endpoints; queryable via `terraform output -raw`.' },
        { name: 'Workspaces vs Directories', role: 'Workspaces share code+backend key prefix; separate dirs allow independent versions, backends, and RBAC.' },
      ],
      realWorldUseCases: [
        'Blocking developers from provisioning expensive `m5.24xlarge` instances in Dev using a variable `validation` block.',
        'Passing `terraform output -raw app_url` directly into a CI/CD post-deploy smoke test script.',
        'Keeping `dev.tfvars` (`t3.micro`, 1 AZ) and `prod.tfvars` (`t3.medium`, 3 AZs) separated while sharing the exact same module code.',
        'Using `TF_VAR_db_password` injected from GitHub Secrets / Azure Key Vault so no secret file ever sits on disk.',
      ],
      detailedExplanation:
        'Always remember the **two biggest variable myths**:\n1. Myth: "`sensitive = true` encrypts my secret in state." Reality: NO! It strictly masks terminal output; anyone with read access to `terraform.tfstate` can read it in plaintext. Always protect state with S3 SSE-KMS or Azure Storage Encryption + tight RBAC.\n2. Myth: "Locals replace variables." Reality: Variables are your module\'s *public API* (set from outside); locals are *private computed helpers* (derived inside) that callers cannot override.\n\nNotice also Terraform\'s built-in **ephemeral values / check blocks** in newer versions (1.5+ / 1.10+): `check` blocks perform non-blocking post-apply assertions (e.g., verifying HTTP 200 on an ALB DNS endpoint), while `validation` blocks hard-fail invalid inputs immediately during `plan`.',
      practicalImplementation:
        'Create `variables.tf`, `locals.tf`, `outputs.tf`, and `envs/dev.tfvars`. Add `validation` rules on `environment` (`contains(["dev", "staging", "prod"], var.env)`). Supply non-secret config via committed `envs/dev.tfvars` and inject secrets strictly via `TF_VAR_*` environment variables (never inside committed `.tfvars` files). Practice `terraform workspace list` so you understand workspaces, while documenting why separate env directories are safer for Production.',
      commands: [
        {
          command: 'terraform plan -var-file="envs/dev.tfvars" -out=tfplan',
          description: 'Generate an execution plan explicitly targeting the dev variable file.',
          explanation: 'Saving `-out=tfplan` guarantees `terraform apply tfplan` runs the exact changes you reviewed.',
          expectedOutput: 'Plan: 4 to add, 0 to change, 0 to destroy.\nSaved the plan to: tfplan',
        },
        {
          command: 'TF_VAR_instance_type="t3.micro" terraform plan -var-file="envs/dev.tfvars"',
          description: 'Override or supply a variable using the `TF_VAR_` environment variable convention.',
          explanation: 'Primary mechanism used by Jenkins, GitHub Actions, and Azure Pipelines to pass secrets safely without writing files.',
          expectedOutput: 'No changes. / Plan reflecting instance_type = "t3.micro"',
        },
        {
          command: 'terraform output -raw vpc_id',
          description: 'Print a single raw string output without surrounding quotes for shell scripting.',
          explanation: 'Enables piping Terraform outputs straight into `curl`, `aws`, `az`, or Ansible inventory scripts.',
          expectedOutput: 'vpc-0a1b2c3d4e5f67890',
        },
        {
          command: 'terraform workspace new dev && terraform workspace list',
          description: 'Create and verify an isolated Terraform workspace.',
          explanation: 'Useful for quick ephemeral PR preview environments sharing identical HCL and backend.',
          expectedOutput: '  default\n* dev',
        },
      ],
      configurationExamples: [
        {
          title: 'Typed Variables with Custom Validation & Sensitive Flag',
          filename: 'variables.tf',
          language: 'hcl',
          code: `variable "project" {
  description = "Short lowercase project identifier"
  type        = string
  default     = "academy"
}

variable "env" {
  description = "Deployment environment"
  type        = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be one of: dev, staging, prod."
  }
}

variable "vpc_cidr" {
  description = "IPv4 CIDR block for VPC/VNet"
  type        = string
  default     = "10.20.0.0/16"
  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "vpc_cidr must be a valid IPv4 CIDR block."
  }
}

variable "public_subnets" {
  description = "Map of subnet keys to CIDR and AZ index"
  type = map(object({
    cidr     = string
    az_index = number
  }))
}

variable "api_token" {
  description = "Optional secret injected via TF_VAR_api_token"
  type        = string
  sensitive   = true
  default     = ""
}`,
          explanation: 'Validates both enum membership and real IPv4 CIDR syntax offline before calling AWS or Azure APIs.',
        },
        {
          title: 'DRY Locals & Useful Outputs',
          filename: 'locals-outputs.tf',
          language: 'hcl',
          code: `locals {
  name_prefix = "\${var.project}-\${var.env}"
  common_tags = {
    Project     = var.project
    Environment = var.env
    ManagedBy   = "terraform"
  }
}

output "name_prefix" {
  description = "Standardized naming prefix"
  value       = local.name_prefix
}

output "vpc_id" {
  description = "Provisioned VPC ID"
  value       = aws_vpc.main.id
}

output "token_configured" {
  description = "Boolean check without revealing secret value"
  value       = length(var.api_token) > 0
}`,
          explanation: 'Centralizes naming/tags in `locals` and exports clean non-sensitive verification outputs.',
        },
      ],
      commonErrors: [
        {
          error: 'Error: Invalid value for variable (validation condition failed)',
          cause: 'Supplied value violated a `validation {}` rule (e.g., `"production"` instead of `"prod"`).',
          fix: 'Correct the value in your `.tfvars` file or CLI `-var` flag to match the documented rule.',
        },
        {
          error: 'Error: Output refers to sensitive values',
          cause: 'An `output` exposes a `sensitive = true` variable/attribute without also declaring `sensitive = true` on the output.',
          fix: 'Add `sensitive = true` to the `output` block (or expose only a non-sensitive boolean/ARN instead).',
        },
        {
          error: 'Wrong environment destroyed because engineer stayed in default workspace',
          cause: 'Workspaces rely on remembering the active `terraform workspace select` state.',
          fix: 'Prefer separate directories per environment (`envs/dev/`, `envs/prod/`) with independent remote backends and IAM roles.',
        },
      ],
      troubleshooting: [
        'If a variable seems ignored, trace precedence: `-var` flags override `*.auto.tfvars`, which override `terraform.tfvars`, which override `TF_VAR_*`.',
        'Use `terraform output -json` when passing multiple outputs cleanly into `jq` or CI/CD downstream jobs.',
        'Check `terraform workspace show` before every apply if a repo uses workspaces.',
      ],
      securityBestPractices: [
        'Never put real secrets in committed `terraform.tfvars`—inject via `TF_VAR_*` from Key Vault / Secrets Manager / GitHub Secrets.',
        'Remember `sensitive = true` hides CLI output only; encrypt remote state and restrict backend IAM/RBAC strictly.',
        'Isolate Production in a dedicated directory, remote state key, and cloud account/subscription from Dev.',
      ],
      awsExamples: {
        title: 'Fetching Secrets Safely from AWS Secrets Manager in Terraform',
        description: 'Instead of passing plaintext DB passwords via `.tfvars`, read pre-created secrets with `data "aws_secretsmanager_secret_version"` (or let RDS generate them via `manage_master_user_password = true`).',
        example: 'resource "aws_db_instance" "app" { manage_master_user_password = true # Zero password in state! }',
      },
      azureEquivalents: {
        title: 'Reading Azure Key Vault Secrets via Data Source',
        description: 'Reference existing rotating secrets using `data "azurerm_key_vault_secret"` so `.tfvars` files stay completely secret-free.',
        example: 'data "azurerm_key_vault_secret" "db" { name = "db-pass"; key_vault_id = data.azurerm_key_vault.main.id }',
      },
      interviewQuestions: [
        {
          question: 'What is the precedence order of Terraform variable sources from lowest to highest?',
          answer: 'Default value in `variable {}` < `TF_VAR_<name>` environment variables < `terraform.tfvars` / `terraform.tfvars.json` < `*.auto.tfvars` (alphabetical) < `-var` and `-var-file` CLI flags (last specified wins).',
        },
        {
          question: 'Does marking a variable `sensitive = true` keep it out of `terraform.tfstate`?',
          answer: 'No! `sensitive = true` only masks stdout during `plan`/`apply`/`output`. Terraform still records the raw plaintext value inside `terraform.tfstate`—which is why remote state encryption and strict IAM/RBAC are mandatory.',
        },
      ],
      practicalAssignment: {
        title: 'Add Validation Rules & Multi-Env tfvars',
        objective: 'Build `variables.tf`, `locals.tf`, `outputs.tf`, and `envs/dev.tfvars` + `envs/prod.tfvars`.',
        steps: [
          'Add `validation` rules verifying `env` enum and `cidrnetmask(var.vpc_cidr)`.',
          'Intentionally pass `-var env=invalid` during `terraform plan` to confirm it fails cleanly offline.',
          'Re-run with `-var-file="envs/dev.tfvars"` and inspect the clean validated output.',
        ],
        deliverable: 'Terminal output showing failed validation on typo and clean plan with `envs/dev.tfvars`.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day12-lesson4',
      dayNumber: 12,
      orderIndex: 4,
      title: 'State Management, Remote Backends, Locking & Drift Operations',
      summary:
        'Eliminate local state disasters with encrypted, versioned, locked remote backends (AWS S3 + DynamoDB / S3 native lockfile and Azure Blob Storage), detect drift safely, and master `import`, `moved`, and `state mv`.',
      durationMinutes: 65,
      skills: ['Terraform', 'AWS', 'Azure', 'DevSecOps'],
      introduction:
        'A local `terraform.tfstate` sitting on one engineer\'s laptop works for solo learning—and destroys production teams. Two engineers applying concurrently corrupt state; losing the laptop orphans every cloud server; committing state to Git leaks secrets forever. Production Terraform requires a **remote backend** with **encryption, versioning, RBAC, and atomic state locking**.',
      definition:
        'A **Remote Backend** stores `terraform.tfstate` centrally in durable, encrypted cloud storage (Amazon S3 or Azure Blob Storage) instead of local disk. **State Locking** acquires a mutual-exclusion lock before any write operation (`plan`/`apply`/`destroy`), blocking concurrent teammates or CI jobs from corrupting state. **Drift** occurs when someone modifies a cloud resource manually outside Terraform; **refresh** compares live API attributes against state during `plan`.',
      whyNeeded:
        'Without remote locking, two simultaneous CI runs applying the same stack race and overwrite each other\'s state updates, leaving orphaned cloud resources and corrupted metadata. Versioning on S3/Blob enables instant rollback of a corrupted state file. Operations like `import` blocks, `moved` blocks, and `state mv` let teams refactor HCL and onboard manually created ClickOps resources with *zero downtime*.',
      howItWorksInternally:
        'On AWS, classic remote state uses **Amazon S3** (versioning enabled, SSE-KMS/AES256 encryption, public access blocked) for storage plus a **DynamoDB table** (partition key `LockID` type String, PAY_PER_REQUEST billing) storing atomic conditional lock rows—and Terraform 1.10+ also supports **S3 native locking** (`use_lockfile = true`, writing a `.tflock` object using S3 conditional writes without DynamoDB!). On Azure, the **`azurerm` backend** stores state in an **Azure Storage Account Blob Container** with built-in **blob lease locking** automatically—no extra lock table required—authenticated via Azure AD (`use_azuread_auth = true`).\n\nWhen refactoring resource names in HCL (e.g., renaming `aws_subnet.pub` to `aws_subnet.public`), Terraform would normally plan to **destroy and recreate** the subnet! Adding a declarative **`moved { from = ...; to = ... }`** block (or running `terraform state mv`) updates the state address cleanly with zero downtime.',
      architecture:
        'Bootstrap the remote state backend *once* outside your application stacks (dedicated `bootstrap/` folder or CLI script) and turn on object versioning + soft delete + delete protection (`prevent_destroy = true`). Keep one distinct `key` per stack and environment (e.g., `prod/network/terraform.tfstate`, `prod/app/terraform.tfstate`) to minimize blast radius—never cram an entire company into one giant monolithic state file!',
      components: [
        { name: 'AWS S3 + DynamoDB Backend', role: 'Encrypted, versioned S3 state storage + DynamoDB `LockID` table (or Terraform 1.10+ `use_lockfile = true`).' },
        { name: 'Azure Blob Backend (`azurerm`)', role: 'Encrypted Storage Container state storage with built-in native Blob Lease locking.' },
        { name: 'State Locking', role: 'Prevents concurrent writes from corrupting `terraform.tfstate`; emergency release via `force-unlock`.' },
        { name: 'Drift Detection (`-refresh-only`)', role: 'Detects out-of-band ClickOps console edits without modifying real cloud infrastructure.' },
        { name: '`import { }` Block (1.5+)', role: 'Declaratively brings existing manually created resources under Terraform management during `plan`/`apply`.' },
        { name: '`moved { }` Block & `state mv`', role: 'Safely renames resources or moves them into child modules with zero cloud recreation.' },
      ],
      realWorldUseCases: [
        'Running a nightly CI/CD job executing `terraform plan -refresh-only -detailed-exitcode` that alerts Slack whenever exit code `2` signals drift.',
        'Onboarding a legacy AWS VPC created manually in 2022 using declarative `import {}` blocks + `-generate-config-out`.',
        'Splitting a slow 800-resource monolithic state file into fast `network/`, `data/`, and `compute/` stacks with `terraform state mv` / `removed`.',
        'Using `terraform apply -replace=aws_instance.web` (replacing deprecated `taint`) to cleanly rebuild a compromised EC2 instance.',
      ],
      detailedExplanation:
        'Master the **5 daily state operations**:\n- `terraform state list` — prints every resource address tracked in state.\n- `terraform state show aws_vpc.main` — inspects full live attributes stored in state.\n- `terraform state mv old new` — renames or moves a resource in state (prefer declarative `moved {}` blocks in Git so PR reviewers audit it!).\n- `terraform state rm addr` — stops managing a resource in Terraform *without deleting it in the cloud*.\n- `terraform force-unlock <LOCK_ID>` — breaks a stale lock *only* after verifying zero CI/teammate runs are truly active (breaking a live lock destroys state integrity!).\n\nNotice also why **small, focused state files** matter: a single 2,000-resource state file takes 10 minutes per `terraform plan` and means a typo in a tag risks locking the entire company\'s network and databases. Split stacks by lifecycle cadence: `bootstrap/` -> `network/` (rarely changes) -> `platform/` (EKS/AKS) -> `app-infra/` (changes daily).',
      practicalImplementation:
        'Always verify backend encryption, versioning, and lock support *before* running `terraform apply` on shared projects. When migrating from local state to S3 or Azure Blob, add the `backend {}` block and run `terraform init -migrate-state`—Terraform prompts to copy your existing state safely, then remove the local copy. Practice `moved {}` and `import {}` safely before ever attempting them on production.',
      commands: [
        {
          command: 'terraform init -migrate-state',
          description: 'Migrate an existing local `terraform.tfstate` safely into a newly configured remote backend.',
          explanation: 'Prompts for confirmation, uploads state cleanly to S3/Blob, and switches future commands to remote locking.',
          expectedOutput: 'Successfully configured the backend "s3"! Terraform will automatically use this backend...',
        },
        {
          command: 'terraform plan -refresh-only',
          description: 'Detect manual out-of-band console changes (drift) without proposing resource recreations.',
          explanation: 'Shows exact differences between real cloud state and `terraform.tfstate` safely.',
          expectedOutput: 'Note: Objects have changed outside of Terraform...',
        },
        {
          command: 'terraform state list && terraform state show aws_vpc.main',
          description: 'Inspect tracked resource addresses and exact stored attributes.',
          explanation: 'Essential diagnostic step before performing `state mv`, `state rm`, or troubleshooting drift.',
          expectedOutput: 'aws_vpc.main\naws_subnet.public["a"]',
        },
        {
          command: 'terraform apply -replace="aws_instance.web"',
          description: 'Force clean replacement of a single unhealthy/compromised instance during next apply.',
          explanation: 'Modern replacement for deprecated `terraform taint`; keeps replacement atomic within plan/apply.',
          expectedOutput: 'aws_instance.web must be replaced (-/+ destroy and then create replacement)',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS Remote Backend (S3 + Versioning + Encryption + DynamoDB / Native Lock)',
          filename: 'backend-aws.tf',
          language: 'hcl',
          code: `terraform {
  backend "s3" {
    bucket         = "myorg-tfstate-prod-123456789012"
    key            = "envs/prod/network/terraform.tfstate"
    region         = "ap-south-1"
    encrypt        = true
    dynamodb_table = "myorg-terraform-locks" # Classic lock table
    # On Terraform >= 1.10 you may use S3 native locking instead:
    # use_lockfile = true
  }
}`,
          explanation: 'Stores state encrypted at rest in a versioned private S3 bucket with atomic state locking.',
        },
        {
          title: 'Azure Remote Backend (Storage Account Blob + Native Lease Lock)',
          filename: 'backend-azure.tf',
          language: 'hcl',
          code: `terraform {
  backend "azurerm" {
    resource_group_name  = "rg-tfstate-prod"
    storage_account_name = "myorgtfstateprod"
    container_name       = "tfstate"
    key                  = "envs/prod/network/terraform.tfstate"
    use_azuread_auth     = true
  }
}`,
          explanation: 'Uses Azure AD RBAC (`Storage Blob Data Contributor`) instead of storage account keys, with built-in native Blob Lease locking.',
        },
        {
          title: 'Zero-Downtime Refactor with `moved` and `import` Blocks (Terraform 1.5+)',
          filename: 'migrations.tf',
          language: 'hcl',
          code: `moved {
  from = aws_subnet.pub
  to   = aws_subnet.public["a"]
}

import {
  to = aws_s3_bucket.legacy_logs
  id = "myorg-existing-logs-bucket"
}`,
          explanation: 'Allows code-reviewed, Git-tracked state renaming and onboarding of legacy ClickOps resources with zero downtime.',
        },
      ],
      commonErrors: [
        {
          error: 'Error acquiring the state lock (Lock Info: ID ... Who: ...)',
          cause: 'A teammate/CI job is actively running, or a previous crashed runner exited without releasing its lock.',
          fix: 'FIRST verify no active CI/teammate runs exist! Only then run `terraform force-unlock <LOCK_ID>` carefully.',
        },
        {
          error: 'Backend configuration changed — run terraform init',
          cause: 'Backend bucket/key/region changed or local `.terraform` metadata is stale.',
          fix: 'Run `terraform init -reconfigure` (to point at a different backend) or `terraform init -migrate-state` (to copy state across).',
        },
        {
          error: 'State file corrupted or accidentally deleted',
          cause: 'Unprotected local state or unversioned storage overwritten.',
          fix: 'Restore the previous clean version immediately from S3 Versioning or Azure Blob Soft Delete / Versioning.',
        },
      ],
      troubleshooting: [
        'Always remember variables CANNOT be used inside the `backend {}` block! Pass dynamic keys via `terraform init -backend-config="key=..."` or separate backend `.hcl` files.',
        'Take a quick snapshot (`terraform state pull > backup.tfstate`) before risky state refactors—and delete it safely right after verifying.',
        'Watch for `-detailed-exitcode` in CI drift detection: `0` = no changes, `1` = error, `2` = drift/changes detected.',
      ],
      securityBestPractices: [
        'Enable Object Versioning, Encryption at Rest (SSE-KMS / Azure Storage Encryption), and Block Public Access on every state bucket/container.',
        'Restrict state bucket IAM/RBAC strictly to CI/CD deploy roles and Platform Admins—never broad Developer Read.',
        'Enable `use_azuread_auth = true` on Azure Blob backends to avoid static Storage Account access keys.',
      ],
      awsExamples: {
        title: 'S3 + DynamoDB Backend Bootstrap Checklist',
        description: 'Provision S3 with `versioning = Enabled`, `server_side_encryption_configuration` (AES256/KMS), `aws_s3_bucket_public_access_block` (all 4 true), and DynamoDB `LockID` (String, PAY_PER_REQUEST) OR enable Terraform 1.10 `use_lockfile = true`.',
        example: 'S3 Bucket Policy: deny non-HTTPS requests (`aws:SecureTransport = false`) and restrict `GetObject/PutObject` to deploy roles.',
      },
      azureEquivalents: {
        title: 'Azure Storage Backend Bootstrap Checklist',
        description: 'Enable `versioning_enabled = true`, `delete_retention_policy` (soft delete 14+ days), `min_tls_version = "TLS1_2"`, and disable `shared_access_key_enabled` so only Entra ID RBAC accesses state.',
        example: 'az role assignment create --role "Storage Blob Data Contributor" --assignee <OIDC_SP> --scope <CONTAINER_ID>',
      },
      interviewQuestions: [
        {
          question: 'When is it safe vs dangerous to run `terraform force-unlock`?',
          answer: 'It is safe ONLY after confirming via CI dashboards and team chat that zero `plan`/`apply`/`destroy` processes are actively running (e.g., a runner VM crashed hard leaving a stale lock). Running it while another apply is still executing causes concurrent writes and corrupts state.',
        },
        {
          question: 'How do you safely rename a Terraform resource without destroying the real cloud resource?',
          answer: 'Add a declarative `moved { from = old.addr; to = new.addr }` block in HCL (preferred because it is Git-reviewed and applied automatically in CI) or run `terraform state mv old.addr new.addr`, then confirm `terraform plan` shows "No changes" or strictly "0 to destroy".',
        },
      ],
      practicalAssignment: {
        title: 'Write Remote Backend Bootstrap Specs & Practice `moved`',
        objective: 'Create production-ready backend configs for AWS & Azure and test zero-downtime `moved {}` locally.',
        steps: [
          'Review `backend-aws.tf` and `backend-azure.tf` and note why variables cannot be placed inside `backend {}`.',
          'Using a local `random_pet` or `null_resource` test folder, rename the resource and add a `moved {}` block.',
          'Run `terraform plan` and confirm Terraform updates state cleanly with `0 to add, 0 to destroy`.',
        ],
        deliverable: 'Terminal output showing `moved` refactoring with zero resource replacement.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day12-lesson5',
      dayNumber: 12,
      orderIndex: 5,
      title: 'Reusable Modules, Multi-Cloud Patterns, Cost Control & CI/CD',
      summary:
        'Package infrastructure cleanly into versioned child modules, review cloud costs before apply using Infracost, practice free offline with LocalStack, enforce policy-as-code, and automate Terraform in CI/CD.',
      durationMinutes: 65,
      skills: ['Terraform', 'AWS', 'Azure', 'CI/CD', 'DevSecOps'],
      introduction:
        'Copying `aws-main.tf` across 10 microservices leads to security drift: one team forgets S3 encryption, another leaves SSH open to `0.0.0.0/0`. **Terraform Modules** package battle-tested infrastructure patterns into reusable, versioned building blocks—while **Infracost**, **Checkov/tflint**, **LocalStack**, and **CI/CD plan-approval gates** bring software engineering discipline to cloud cost, security, and delivery.',
      definition:
        'A **Root Module** is the directory where you run `terraform apply`. A **Child Module** is a reusable folder of `.tf` files called via a `module "name" { source = ... }` block with clean input `variables.tf` and exported `outputs.tf`. **Infracost** parses `terraform plan` JSON to print exact monthly dollar deltas before applying. **LocalStack** runs a local Docker container emulating AWS APIs (S3, DynamoDB, IAM, SQS) at $0.00.',
      whyNeeded:
        'Modules let Platform teams encode company standards (TLS 1.2, KMS encryption, private subnets, tagging) once and share them across every squad. Cost reviews prevent painful surprise bills (like accidentally deploying a `$180/mo` Multi-AZ NAT/RDS stack in Dev!). CI/CD integration eliminates risky laptop applies by enforcing PR plan reviews and automated apply gates on `main`.',
      howItWorksInternally:
        'When calling a remote module (`source = "git::https://github.com/org/tf-modules.git//vpc?ref=v1.4.0"` or Terraform Registry `terraform-aws-modules/vpc/aws` with `version = "~> 5.0"`), `terraform init` downloads and caches the module inside `.terraform/modules/`. Child modules **inherit** provider configs by default (never put `provider {}` blocks or `backend {}` blocks inside reusable child modules!). Output values exported by one module (e.g., `module.network.vpc_id`) flow cleanly into sibling modules (`module.compute.vpc_id = module.network.vpc_id`), allowing Terraform\'s DAG to compose complex multi-layer architectures automatically.',
      architecture:
        'Structure repositories cleanly into `modules/` (`network`, `compute`, `storage`) and `environments/` (`dev`, `staging`, `prod` root modules). Run a 4-stage **Terraform CI/CD pipeline**: (1) **PR Checks**: `fmt -check` -> `validate` -> `tflint` -> `checkov` (security scan) -> `infracost breakdown` (cost diff comment); (2) **PR Plan**: `terraform plan -out=tfplan` (read-only OIDC role) posted as PR comment; (3) **Approval**: Peer review + `prod` Environment approval; (4) **Apply on `main`**: `terraform apply tfplan` using write-scoped OIDC role + Exclusive Lock.',
      components: [
        { name: 'Standard Module Structure', role: '`main.tf`, `variables.tf`, `outputs.tf`, `versions.tf`, `README.md` (zero `backend {}` or `provider {}`).' },
        { name: 'Terraform Registry / Git Tags', role: 'Publishes versioned modules consumed with pinned `version` or `?ref=v1.2.0`.' },
        { name: 'Infracost CLI', role: 'Prints estimated monthly AWS/Azure cost breakdown and PR diff directly from Terraform code/plan.' },
        { name: 'tflint & Checkov', role: 'Catches cloud-specific bugs (invalid instance types) and security misconfigurations (unencrypted buckets, open 0.0.0.0/0).' },
        { name: 'LocalStack (Free Local Docker)', role: 'Emulates AWS APIs locally on port 4566 for $0.00 offline IaC practice.' },
        { name: 'Plan-Review-Apply CI/CD', role: 'Runs read-only `plan` on PRs and gated `apply` on `main` using OIDC and Exclusive Locks.' },
      ],
      realWorldUseCases: [
        'Publishing a golden `tf-module-aws-vpc` and `tf-module-azure-vnet` consumed by 25 product teams with pinned semantic versions.',
        'Posting an automated Infracost comment on every PR: "Monthly cost will increase by +$32.40 (+14%) due to aws_nat_gateway".',
        'Blocking merges via Checkov when a developer omits `aws_s3_bucket_public_access_block` or sets `storage_encrypted = false`.',
        'Practicing full S3 + DynamoDB backend and VPC scripts inside LocalStack on a laptop with zero AWS credit card risk.',
      ],
      detailedExplanation:
        'A common junior mistake is **over-abstracting** tiny 1-resource wrappers into modules ("a module wrapping just `aws_s3_bucket`"). Good modules encapsulate a cohesive, opinionated pattern with meaningful defaults (e.g., S3 bucket + versioning + KMS encryption + TLS-only bucket policy + public access block = 5 resources exposed through 4 clean inputs!).\n\nAlso watch out for **silent cost traps** when learning on real AWS or Azure:\n- **AWS NAT Gateway**: ~$0.045/hr (~$32/mo) even with zero traffic!\n- **EKS/AKS Control Plane**: EKS charges ~$0.10/hr (~$73/mo) per cluster.\n- **Load Balancers (ALB/App Gateway)** & **Unattached Public IPs / Disks**: billed hourly whether used or not.\nAlways review `terraform plan`, run `infracost breakdown`, and execute **`terraform destroy`** immediately after finishing lab exercises!',
      practicalImplementation:
        'Build a clean two-module architecture (`modules/network` and `modules/compute`) called from `environments/dev/main.tf`. Run `terraform init && terraform validate`, check style/security with `tflint` or `checkov` (optional free CLIs), review costs via `terraform plan` + `infracost breakdown --path .`, and test against LocalStack (or strictly free-tier AWS/Azure resources followed immediately by `terraform destroy`).',
      commands: [
        {
          command: 'terraform plan -out=tfplan && terraform show -json tfplan > tfplan.json',
          description: 'Save a binary plan and export JSON format for Infracost, OPA, or Checkov inspection.',
          explanation: 'Enables automated policy-as-code and cost gates against the exact resolved resource graph.',
          expectedOutput: 'Saved the plan to: tfplan\n(Exports resolved JSON plan to tfplan.json)',
        },
        {
          command: 'infracost breakdown --path tfplan.json',
          description: 'Estimate monthly AWS/Azure cost impact from the planned Terraform changes before applying.',
          explanation: 'Prevents surprise monthly bills by pricing every planned VM, disk, LB, and NAT Gateway upfront.',
          expectedOutput: 'OVERALL TOTAL: $8.42 / month (100% of resources priced)',
        },
        {
          command: 'docker run --rm -d --name localstack -p 4566:4566 localstack/localstack:latest',
          description: 'Launch free local AWS cloud emulator on WSL2 port 4566 for $0.00 Terraform practice.',
          explanation: 'Lets you practice S3, DynamoDB, IAM, and SQS creation/destruction offline with zero cloud billing risk.',
          expectedOutput: '(Container started; AWS mock API listening at http://localhost:4566)',
        },
        {
          command: 'terraform destroy -var-file="envs/dev.tfvars"',
          description: 'MANDATORY cleanup: tear down every resource managed by Terraform in reverse dependency order.',
          explanation: 'Guarantees zero lingering cloud resources continue accruing charges after lab practice.',
          expectedOutput: 'Destroy complete! Resources: 4 destroyed.',
        },
      ],
      configurationExamples: [
        {
          title: 'Calling a Local Reusable Child Module & Pinning Registry Module',
          filename: 'environments/dev/main.tf',
          language: 'hcl',
          code: `module "network" {
  source = "../../modules/network"

  name_prefix = "\${var.project}-\${var.env}"
  vpc_cidr    = var.vpc_cidr
  subnet_map  = var.public_subnets
  tags        = local.common_tags
}

# Example consuming an official verified Registry module (pinned!):
# module "vpc" {
#   source  = "terraform-aws-modules/vpc/aws"
#   version = "~> 5.13"
#   name    = "\${var.project}-\${var.env}-vpc"
#   cidr    = var.vpc_cidr
#   azs     = ["ap-south-1a", "ap-south-1b"]
# }

output "network_vpc_id" {
  value = module.network.vpc_id
}`,
          explanation: 'Shows clean root-to-child module composition where outputs flow seamlessly across layers without hardcoded IDs.',
        },
        {
          title: 'GitHub Actions Terraform PR Plan & Gated Apply Workflow',
          filename: '.github/workflows/terraform.yml',
          language: 'yaml',
          code: `name: Terraform CI/CD
on:
  pull_request: { paths: ['infra/**'] }
  push:
    branches: [main]
    paths: ['infra/**']

permissions:
  contents: read
  id-token: write
  pull-requests: write

concurrency:
  group: terraform-prod
  cancel-in-progress: false

jobs:
  plan-and-apply:
    runs-on: ubuntu-latest
    defaults:
      run: { working-directory: infra/environments/dev }
    steps:
      - uses: actions/checkout@v4
      - uses: hashicorp/setup-terraform@v3
        with: { terraform_version: '1.10.x' }
      - run: terraform fmt -check -recursive ../../
      - run: terraform init
      - run: terraform validate
      - run: terraform plan -no-color -out=tfplan
      - if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        run: terraform apply -auto-approve tfplan`,
          explanation: 'Runs read-only formatting, validation, and plan checks on PRs, and applies strictly on merged `main` commits with `cancel-in-progress: false`.',
        },
      ],
      commonErrors: [
        {
          error: 'Error: Module not installed (run terraform init)',
          cause: 'Added or changed a `module { source = ... }` block without re-running `terraform init`.',
          fix: 'Run `terraform init` to register the new local or remote module inside `.terraform/modules/`.',
        },
        {
          error: 'Child module contains backend {} or hardcoded provider {} block',
          cause: 'Placing backend/provider configs inside a reusable child module breaks reusability and state ownership.',
          fix: 'Keep `backend {}` and `provider {}` strictly in root environment modules; pass aliased providers only via `providers = {}`.',
        },
        {
          error: 'Unexpected cloud bill after closing laptop',
          cause: 'Forgot to run `terraform destroy` after applying test VPC/NAT/VM/LB resources.',
          fix: 'Run `terraform destroy` immediately and audit AWS Cost Explorer / Azure Cost Management + Resource Groups for leftovers.',
        },
      ],
      troubleshooting: [
        'Run `terraform init -upgrade` when bumping a module version tag to pull the updated release cleanly.',
        'If running LocalStack, always configure `skip_credentials_validation = true`, `skip_metadata_api_check = true`, `skip_requesting_account_id = true`, and `s3_use_path_style = true` in the AWS provider pointing at `http://localhost:4566`.',
        'After `terraform destroy`, double-check `terraform state list` returns empty output to confirm 100% teardown.',
      ],
      securityBestPractices: [
        'Run `checkov` or `trivy config` in CI to catch public buckets, open `0.0.0.0/0` SSH/RDP, and missing encryption before apply.',
        'Never run `terraform apply -auto-approve` against Production without first saving a plan (`-out=tfplan`), peer-reviewing it, and passing an Environment approval gate.',
        'Pin remote module sources to immutable semantic Git tags (`?ref=v1.4.0`) or Registry versions (`~> 5.13`)—never `@main`.',
      ],
      awsExamples: {
        title: 'AWS Multi-Cloud Equivalence: VPC + S3 + EC2 Module',
        description: 'On AWS, compose `aws_vpc`, `aws_subnet`, `aws_security_group`, `aws_s3_bucket`, and `aws_instance` inside reusable modules pinned in Git.',
        example: 'module "aws_stack" { source = "./modules/aws-app"; env = "dev" }',
      },
      azureEquivalents: {
        title: 'Azure Multi-Cloud Equivalence: RG + VNet + Storage + VM Module',
        description: 'On Azure, mirror the exact same interface (`name_prefix`, `cidr`, `tags`) composing `azurerm_resource_group`, `azurerm_virtual_network`, `azurerm_subnet`, and `azurerm_storage_account`.',
        example: 'module "azure_stack" { source = "./modules/azure-app"; env = "dev" }',
      },
      interviewQuestions: [
        {
          question: 'Why should reusable Terraform child modules NEVER contain a `backend {}` block or hardcoded `provider {}` credentials?',
          answer: 'State ownership and cloud authentication belong strictly to the calling root module (e.g., `envs/dev` vs `envs/prod`). Embedding a backend or hardcoded provider inside a child module prevents reuse across accounts, regions, and environments and causes conflicting state locks.',
        },
        {
          question: 'How do you safely automate `terraform apply` inside CI/CD?',
          answer: 'On pull requests, run `fmt -check`, `validate`, `tflint`/`checkov`, Infracost cost estimation, and a read-only `terraform plan` posting output to the PR. Serialize applies (`cancel-in-progress: false` + state lock), require peer/Environment approval, authenticate via OIDC, and apply the exact reviewed `tfplan` artifact on merge to `main`.',
        },
      ],
      practicalAssignment: {
        title: 'Build a Reusable Module & Review Plan Cost',
        objective: 'Refactor flat resources into a clean child module and practice cost review + mandatory destroy.',
        steps: [
          'Move network resources into `modules/network/` with clean `main.tf`, `variables.tf`, and `outputs.tf`.',
          'Call it from `environments/dev/main.tf`, run `terraform init && terraform validate && terraform plan -out=tfplan`.',
          'Inspect `terraform show -json tfplan` (or `infracost breakdown`), apply if using LocalStack/free-tier, and verify `terraform destroy` leaves zero resources.',
        ],
        deliverable: 'Clean modular directory tree + passing `validate`/`plan` output + destroy verification.',
        estimatedMinutes: 30,
      },
    },
  ],
  lab: {
    id: 'day12-lab',
    dayNumber: 12,
    title: 'Terraform Hands-On Lab: Modular AWS Network + LocalStack Free Practice & Mandatory Destroy',
    objective:
      'Install Terraform on Ubuntu WSL2, build a clean reusable `modules/network` module with strict variable validation, locals, and outputs, practice real `terraform init/plan/apply` at $0.00 using LocalStack Docker (or AWS Free Tier), inspect state and `moved {}` refactoring, review plan cost, and execute mandatory `terraform destroy`.',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu WSL2 + VS Code + Docker Desktop (16GB RAM). Using LocalStack keeps the entire lab 100% free ($0.00) with zero credit card risk; real AWS/Azure instructions included as optional extension.',
    prerequisites: [
      'Ubuntu WSL2 with `curl`, `unzip`, `jq`, and Docker Desktop running.',
      'Optional for real cloud mode: AWS CLI (`aws configure`) or Azure CLI (`az login`) inside Free Tier.',
      'Optional: Infracost CLI for monthly dollar cost previews.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Install Terraform CLI inside Ubuntu WSL2 & verify version',
        instruction: 'Install native Linux Terraform (or verify if already installed) and inspect its version.',
        command: 'which terraform || (wget -O- https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg && echo "deb [signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list && sudo apt-get update && sudo apt-get install -y terraform) && terraform version',
        expectedOutput: 'Terraform v1.10.x\non linux_amd64',
        explanation: 'Using HashiCorp\'s official apt repository installs clean, auto-updatable Linux binaries.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Start LocalStack container for $0.00 AWS practice',
        instruction: 'Launch LocalStack exposing AWS-compatible mock APIs on `localhost:4566` (skip if targeting your real AWS Free Tier sandbox).',
        command: 'docker run --rm -d --name localstack -p 127.0.0.1:4566:4566 localstack/localstack:latest && sleep 5 && curl -sf http://localhost:4566/_localstack/health | jq .services.s3',
        expectedOutput: '"available"',
        explanation: 'LocalStack lets you run real `hashicorp/aws` Terraform resources locally at zero cost.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Create modular directory structure',
        instruction: 'Set up the root environment and reusable `modules/network` folder plus `.gitignore`.',
        command: 'mkdir -p ~/devops-academy/day12-lab/modules/network ~/devops-academy/day12-lab/envs/dev && cd ~/devops-academy/day12-lab',
        expectedOutput: '(Directories created cleanly)',
        explanation: 'Separating `modules/` from `envs/dev/` mirrors real production multi-environment repositories.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 4,
        title: 'Save starter HCL files & run fmt/validate',
        instruction: 'Save the downloadable `.tf` and `.tfvars` files into their paths, then initialize, format-check, and validate.',
        command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform init && terraform fmt -check -recursive ../../ && terraform validate',
        expectedOutput: 'Terraform has been successfully initialized!\nSuccess! The configuration is valid.',
        explanation: 'Validates both root module syntax, child module wiring, and variable types offline.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 5,
        title: 'Review execution plan & optional cost check BEFORE apply',
        instruction: 'Save the execution plan to `tfplan`, review every `+` resource carefully (confirming zero unexpected NAT Gateways or paid VMs!), and inspect JSON output.',
        command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform plan -var-file="dev.tfvars" -out=tfplan && terraform show -json tfplan | jq "[.resource_changes[].type] | group_by(.) | map({type: .[0], count: length})"',
        expectedOutput: 'Plan: 4 to add, 0 to change, 0 to destroy.\n[{"type":"aws_s3_bucket","count":1},{"type":"aws_subnet","count":2},{"type":"aws_vpc","count":1}]',
        explanation: 'Reviewing resource counts and types prevents accidental cost surprises before applying.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 6,
        title: 'Apply plan, inspect state & outputs',
        instruction: 'Execute the exact saved plan `tfplan`, inspect `terraform state list`, and verify exported outputs.',
        command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform apply tfplan && terraform state list && terraform output',
        expectedOutput: 'Apply complete! Resources: 4 added, 0 changed, 0 destroyed.\nmodule.network.aws_subnet.public["a"]\nmodule.network.aws_subnet.public["b"]\nmodule.network.aws_vpc.main\naws_s3_bucket.demo',
        explanation: 'Notice how `for_each` keyed subnets cleanly as `["a"]` and `["b"]` inside `module.network`.',
        environment: 'AWS',
      },
      {
        stepNumber: 7,
        title: 'Test drift detection & idempotency',
        instruction: 'Run `terraform plan -var-file="dev.tfvars"` again without edits to verify zero unintended changes.',
        command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform plan -var-file="dev.tfvars" -refresh-only',
        expectedOutput: 'No changes. Your infrastructure still matches the configuration.',
        explanation: 'Proves idempotency and demonstrates how CI checks drift cleanly.',
        environment: 'AWS',
      },
      {
        stepNumber: 8,
        title: 'MANDATORY Cleanup: Destroy all resources & stop LocalStack',
        instruction: 'Run `terraform destroy`, confirm empty state, remove temporary `tfplan`, and stop the LocalStack Docker container.',
        command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform destroy -var-file="dev.tfvars" -auto-approve && terraform state list && rm -f tfplan && docker stop localstack',
        expectedOutput: 'Destroy complete! Resources: 4 destroyed.\n(empty state list)\nlocalstack',
        explanation: 'Mandatory cleanup habit: NEVER leave test infrastructure running after finishing a lab.',
        environment: 'AWS',
      },
    ],
    verificationSteps: [
      { check: 'Terraform CLI installed and working', command: 'terraform version | head -n 1', expected: 'Terraform v1.' },
      { check: 'HCL passes strict format and validation', command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform fmt -check -recursive ../../ && terraform validate', expected: 'Success! The configuration is valid.' },
      { check: 'All lab resources destroyed cleanly', command: 'cd ~/devops-academy/day12-lab/envs/dev && terraform state list', expected: '(empty output)' },
      { check: 'LocalStack container stopped to free RAM', command: 'docker ps --filter name=localstack --format "{{.Names}}"', expected: '(empty output)' },
    ],
    commonFailures: [
      {
        error: 'Error creating S3 bucket against LocalStack: NoSuchHost / DNS failure',
        cause: 'Missing `s3_use_path_style = true` inside the AWS provider block pointing to LocalStack.',
        fix: 'Keep `s3_use_path_style = true` and `endpoints { s3 = "http://localhost:4566"; ec2 = "http://localhost:4566" }` for LocalStack.',
      },
      {
        error: 'Error: Missing credentials when running plan locally',
        cause: 'LocalStack provider missing `skip_credentials_validation = true` and mock `access_key`/`secret_key`, or real AWS CLI not logged in.',
        fix: 'Use mock `"test"` credentials strictly for LocalStack (`localhost:4566`), or run `aws sso login` / `aws configure` for real AWS.',
      },
    ],
    troubleshooting: [
      'Always double-check `docker ps` to verify LocalStack is listening on port 4566 before running `apply`.',
      'If switching from LocalStack to real AWS, REMOVE the `endpoints {}`, `skip_*`, and mock key lines completely—authenticate via `AWS_PROFILE` or OIDC!',
    ],
    checklist: [
      { id: 'd12-c1', text: 'Terraform CLI installed natively inside Ubuntu WSL2' },
      { id: 'd12-c2', text: 'Reusable `modules/network` module passes `fmt -check` and `validate`' },
      { id: 'd12-c3', text: 'Saved and inspected `tfplan` resource counts/costs BEFORE running apply' },
      { id: 'd12-c4', text: 'Confirmed idempotency (`No changes`) via `terraform plan -refresh-only`' },
      { id: 'd12-c5', text: 'Executed mandatory `terraform destroy` and verified empty `terraform state list`' },
    ],
    downloadableFiles: [
      {
        filename: '.gitignore',
        language: 'plaintext',
        description: 'Essential Terraform .gitignore protecting state files, plans, and secret tfvars.',
        content: `.terraform/
*.tfstate
*.tfstate.*
tfplan
*.tfplan
*.secret.tfvars
crash.log
override.tf`,
      },
      {
        filename: 'modules/network/main.tf',
        language: 'hcl',
        description: 'Reusable VPC + for_each Subnet child module.',
        content: `resource "aws_vpc" "main" {
  cidr_block           = var.vpc_cidr
  enable_dns_support   = true
  enable_dns_hostnames = true
  tags                 = merge(var.tags, { Name = "\${var.name_prefix}-vpc" })
}

resource "aws_subnet" "public" {
  for_each = var.public_subnets

  vpc_id                  = aws_vpc.main.id
  cidr_block              = each.value.cidr
  availability_zone       = each.value.az
  map_public_ip_on_launch = true
  tags                    = merge(var.tags, { Name = "\${var.name_prefix}-pub-\${each.key}" })
}`,
      },
      {
        filename: 'modules/network/variables.tf',
        language: 'hcl',
        description: 'Typed inputs with CIDR validation inside child module.',
        content: `variable "name_prefix" { type = string }
variable "vpc_cidr" {
  type = string
  validation {
    condition     = can(cidrnetmask(var.vpc_cidr))
    error_message = "vpc_cidr must be valid IPv4 CIDR."
  }
}
variable "public_subnets" {
  type = map(object({
    cidr = string
    az   = string
  }))
}
variable "tags" {
  type    = map(string)
  default = {}
}`,
      },
      {
        filename: 'modules/network/outputs.tf',
        language: 'hcl',
        description: 'Exported VPC and subnet IDs from child module.',
        content: `output "vpc_id" {
  value = aws_vpc.main.id
}

output "subnet_ids" {
  value = { for k, s in aws_subnet.public : k => s.id }
}`,
      },
      {
        filename: 'envs/dev/main.tf',
        language: 'hcl',
        description: 'Root dev environment calling modules/network and LocalStack-compatible AWS provider.',
        content: `terraform {
  required_version = ">= 1.6.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.70"
    }
  }
}

provider "aws" {
  region                      = "ap-south-1"
  access_key                  = "test" # LOCALSTACK ONLY — remove for real AWS!
  secret_key                  = "test" # LOCALSTACK ONLY — remove for real AWS!
  skip_credentials_validation = true
  skip_metadata_api_check     = true
  skip_requesting_account_id  = true
  s3_use_path_style           = true

  endpoints {
    ec2 = "http://localhost:4566"
    s3  = "http://localhost:4566"
  }
}

variable "project" { type = string }
variable "env" {
  type = string
  validation {
    condition     = contains(["dev", "staging", "prod"], var.env)
    error_message = "env must be dev, staging, or prod."
  }
}
variable "vpc_cidr" { type = string }
variable "public_subnets" {
  type = map(object({ cidr = string, az = string }))
}

locals {
  name_prefix = "\${var.project}-\${var.env}"
  common_tags = { Project = var.project, Environment = var.env, ManagedBy = "terraform" }
}

module "network" {
  source         = "../../modules/network"
  name_prefix    = local.name_prefix
  vpc_cidr       = var.vpc_cidr
  public_subnets = var.public_subnets
  tags           = local.common_tags
}

resource "aws_s3_bucket" "demo" {
  bucket = "\${local.name_prefix}-lab-artifacts-demo"
  tags   = local.common_tags
}

output "vpc_id" {
  value = module.network.vpc_id
}

output "subnet_ids" {
  value = module.network.subnet_ids
}

output "bucket_name" {
  value = aws_s3_bucket.demo.id
}`,
      },
      {
        filename: 'envs/dev/dev.tfvars',
        language: 'hcl',
        description: 'Environment variable values for dev.',
        content: `project  = "academy"
env      = "dev"
vpc_cidr = "10.20.0.0/16"
public_subnets = {
  a = { cidr = "10.20.1.0/24", az = "ap-south-1a" }
  b = { cidr = "10.20.2.0/24", az = "ap-south-1b" }
}`,
      },
    ],
  },
  project: {
    title: 'Provision Multi-Cloud Infrastructure Using Terraform',
    summary:
      'Architect a modular, version-pinned Terraform repository with separate AWS and Azure environment stacks, encrypted remote backend bootstrap templates, strict variable validations, drift/cost review workflow, and mandatory destroy verification.',
    estimatedMinutes: 90,
    deliverables: [
      'Modular Git repo containing `modules/aws-network`, `modules/azure-network`, and `envs/` stacks with `.terraform.lock.hcl` committed and `.gitignore` protecting state.',
      'Remote backend bootstrap configs for BOTH AWS (S3 versioning + encryption + lock) and Azure (Storage Account Blob + AD auth).',
      'Passing `terraform fmt -check`, `terraform validate`, and saved `terraform plan` JSON / Infracost cost summary.',
      'GitHub Actions Terraform CI/CD workflow running read-only plan on PRs and gated apply on `main`.',
      'Documented cleanup checklist proving `terraform destroy` leaves zero billable resources behind.',
    ],
    repositoryStructure: `terraform-cloud-infra/
├── .gitignore
├── .github/workflows/
│   └── terraform.yml
├── bootstrap/
│   ├── aws-backend/main.tf
│   └── azure-backend/main.tf
├── modules/
│   ├── aws-network/
│   │   ├── main.tf
│   │   ├── variables.tf
│   │   └── outputs.tf
│   └── azure-network/
│       ├── main.tf
│       ├── variables.tf
│       └── outputs.tf
├── envs/
│   ├── aws-dev/
│   │   ├── main.tf
│   │   ├── .terraform.lock.hcl
│   │   └── dev.tfvars
│   └── azure-dev/
│       ├── main.tf
│       └── dev.tfvars
└── README.md`,
    instructions: [
      'Build reusable `modules/aws-network` and `modules/azure-network` using `for_each`, typed variables with CIDR validations, and exported subnet/VPC/VNet IDs.',
      'Create remote backend bootstrap templates in `bootstrap/` enabling versioning, encryption, and locking (never put `backend {}` inside child modules!).',
      'Configure `envs/aws-dev/` (LocalStack or real Free Tier) and `envs/azure-dev/` calling your modules cleanly with `locals` tagging.',
      'Add `.github/workflows/terraform.yml` running `fmt -check`, `validate`, and `plan` on PRs with `cancel-in-progress: false` for applies.',
      'Execute `terraform plan -out=tfplan`, review costs (`infracost breakdown` or resource count summary), apply cleanly in LocalStack/Free Tier, and run mandatory `terraform destroy` afterward.',
    ],
    starterFiles: [
      {
        filename: 'bootstrap/aws-backend/main.tf',
        language: 'hcl',
        description: 'Remote state bootstrap template: versioned, encrypted, private S3 + DynamoDB lock table.',
        content: `resource "aws_s3_bucket" "tfstate" {
  bucket = "myorg-tfstate-\${var.env}"
  lifecycle { prevent_destroy = true }
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  versioning_configuration { status = "Enabled" }
}

resource "aws_s3_bucket_server_side_encryption_configuration" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id
  rule {
    apply_server_side_encryption_by_default { sse_algorithm = "AES256" }
  }
}

resource "aws_s3_bucket_public_access_block" "tfstate" {
  bucket                  = aws_s3_bucket.tfstate.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_dynamodb_table" "locks" {
  name         = "myorg-terraform-locks-\${var.env}"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "LockID"
  attribute {
    name = "LockID"
    type = "S"
  }
}

variable "env" { type = string }`,
      },
      {
        filename: 'README.md',
        language: 'markdown',
        description: 'Project README with cost review and mandatory teardown checklist.',
        content: `# Terraform Multi-Cloud Infrastructure Project

## Workflow
1. \`terraform fmt -check -recursive\`
2. \`terraform init && terraform validate\`
3. \`terraform plan -var-file="dev.tfvars" -out=tfplan\`
4. Review cost impact (optional: \`infracost breakdown --path tfplan.json\`)
5. \`terraform apply tfplan\`

## Mandatory Cleanup
Always run \`terraform destroy -var-file="dev.tfvars"\` and verify \`terraform state list\` is empty.`,
      },
    ],
    evaluationCriteria: [
      'Zero `.tfstate`, `.terraform/`, or plaintext secrets committed to Git; `.gitignore` and `.terraform.lock.hcl` committed.',
      'Child modules contain NO `backend {}` or `provider {}` blocks and use `for_each` + variable validations.',
      'Remote backend bootstrap configs enforce versioning, encryption, public access blocks, and locking.',
      'Cost check completed prior to apply (`terraform plan` summary / Infracost).',
      'Mandatory `terraform destroy` confirmed with empty state list.',
    ],
  },
  assessment: {
    dayNumber: 12,
    passingScore: 75,
    mcqs: [
      {
        id: 'd12-mcq1',
        topic: 'IaC Fundamentals',
        question: 'Which statement accurately describes Terraform\'s Infrastructure as Code paradigm?',
        options: [
          'Imperative bash scripting requiring manual idempotency',
          'Declarative configuration defining desired end state',
          'GUI-driven ClickOps templates',
          'Single-cloud AWS-only DSL',
        ],
        correctIndex: 1,
        explanation: 'Terraform is declarative: you describe the desired target state in HCL and Terraform computes the plan to reach it.',
      },
      {
        id: 'd12-mcq2',
        topic: 'Terraform Architecture',
        question: 'How does Terraform Core communicate with provider plugins such as `aws` and `azurerm`?',
        options: ['SSH port 22', 'SOAP XML over HTTP', 'Local gRPC calls', 'Shared SQLite database'],
        correctIndex: 2,
        explanation: 'Terraform Core invokes standalone provider plugin binaries over local gRPC RPC.',
      },
      {
        id: 'd12-mcq3',
        topic: 'Terraform Architecture',
        question: 'Why MUST `.terraform.lock.hcl` be committed to Git while `.terraform/` MUST be ignored?',
        options: [
          '`.terraform.lock.hcl` stores cloud passwords',
          '`.terraform.lock.hcl` pins exact provider versions and checksums for reproducible runs; `.terraform/` holds large local binaries',
          'Git ignores `.lock.hcl` automatically',
          'Terraform deletes `.terraform.lock.hcl` on apply',
        ],
        correctIndex: 1,
        explanation: 'Locking provider hashes protects teams and CI runners against accidental upgrades and tampering.',
      },
      {
        id: 'd12-mcq4',
        topic: 'HCL Expressions',
        question: 'Why is `for_each` generally safer than `count` for managing collections of subnets or IAM users?',
        options: [
          '`for_each` skips state locking',
          '`for_each` keys instances by stable map/set keys, preventing index-shift destruction when removing an earlier item',
          '`count` cannot be used with AWS resources',
          '`for_each` encrypts secrets automatically',
        ],
        correctIndex: 1,
        explanation: 'Removing element `[0]` under `count` shifts remaining indices and destroys/recreates unaffected resources.',
      },
      {
        id: 'd12-mcq5',
        topic: 'Data Sources',
        question: 'What is the role of a Terraform `data` block?',
        options: [
          'Creates and destroys a database',
          'Performs a read-only lookup of existing cloud resources or metadata',
          'Stores Terraform state backups',
          'Encrypts `.tfvars` files',
        ],
        correctIndex: 1,
        explanation: 'Data sources read existing info (like latest Ubuntu AMI, AZs, or account ID) without managing their lifecycle.',
      },
      {
        id: 'd12-mcq6',
        topic: 'AzureRM Provider',
        question: 'Which empty block is strictly mandatory inside `provider "azurerm"`?',
        options: ['settings {}', 'features {}', 'config {}', 'options {}'],
        correctIndex: 1,
        explanation: 'The AzureRM provider fails validation if `features {}` is omitted.',
      },
      {
        id: 'd12-mcq7',
        topic: 'Variables Precedence',
        question: 'Which variable source has the HIGHEST precedence in Terraform?',
        options: [
          '`default` in `variable {}`',
          '`TF_VAR_<name>` environment variable',
          '`terraform.tfvars`',
          'Explicit `-var` / `-var-file` CLI flags',
        ],
        correctIndex: 3,
        explanation: 'CLI `-var` and `-var-file` flags override `*.auto.tfvars`, `terraform.tfvars`, `TF_VAR_*`, and defaults.',
      },
      {
        id: 'd12-mcq8',
        topic: 'Secrets & State',
        question: 'If you mark a variable `sensitive = true`, where is its value still stored in plaintext?',
        options: ['Nowhere', 'Inside `terraform.tfstate`', 'Inside `.terraform.lock.hcl`', 'Inside `README.md`'],
        correctIndex: 1,
        explanation: '`sensitive = true` hides CLI stdout only; state still records the plaintext value and must be encrypted remotely.',
      },
      {
        id: 'd12-mcq9',
        topic: 'AWS Remote Backend',
        question: 'Which AWS service pair traditionally implements encrypted remote state + atomic locking?',
        options: [
          'EC2 + EBS',
          'S3 (versioned + encrypted) + DynamoDB `LockID` table (or S3 native `use_lockfile`)',
          'RDS + ElastiCache',
          'SNS + SQS',
        ],
        correctIndex: 1,
        explanation: 'S3 stores versioned encrypted state; DynamoDB (or Terraform 1.10+ S3 native lockfile) enforces mutual exclusion.',
      },
      {
        id: 'd12-mcq10',
        topic: 'Azure Remote Backend',
        question: 'How does the `azurerm` Blob Storage remote backend implement state locking?',
        options: [
          'Requires a separate Cosmos DB table',
          'Uses native Azure Blob Lease locking automatically',
          'Does not support locking',
          'Uses Azure Queue Storage',
        ],
        correctIndex: 1,
        explanation: 'Azure Blob Storage supports native atomic leases out of the box—no second locking service required.',
      },
      {
        id: 'd12-mcq11',
        topic: 'State Operations',
        question: 'Which command checks for manual out-of-band console drift without modifying real cloud resources?',
        options: [
          'terraform apply -auto-approve',
          'terraform plan -refresh-only',
          'terraform destroy',
          'terraform state rm',
        ],
        correctIndex: 1,
        explanation: '`plan -refresh-only` inspects real cloud attributes vs state cleanly without proposing destructive edits.',
      },
      {
        id: 'd12-mcq12',
        topic: 'State Refactoring',
        question: 'What is the safest, Git-reviewed way to rename a resource address in HCL without destroying the cloud resource?',
        options: [
          'Delete the resource and recreate it',
          'Add a declarative `moved { from = ...; to = ... }` block',
          'Edit `terraform.tfstate` in Notepad',
          'Run `terraform init -upgrade`',
        ],
        correctIndex: 1,
        explanation: '`moved` blocks refactor state cleanly during normal `plan`/`apply` with full PR auditability.',
      },
      {
        id: 'd12-mcq13',
        topic: 'State Operations',
        question: 'What does `terraform state rm aws_instance.legacy` do?',
        options: [
          'Terminates the EC2 instance in AWS immediately',
          'Removes the instance from Terraform state while leaving the real EC2 instance running untouched',
          'Deletes the IAM role attached to it',
          'Unlocks a stuck DynamoDB state lock',
        ],
        correctIndex: 1,
        explanation: '`state rm` stops Terraform from managing the resource without destroying it in the cloud.',
      },
      {
        id: 'd12-mcq14',
        topic: 'Lifecycle Meta-Arguments',
        question: 'Which `lifecycle` attribute prevents accidental deletion of a production RDS database via Terraform?',
        options: [
          'create_before_destroy = true',
          'prevent_destroy = true',
          'ignore_changes = all',
          'lock_resource = true',
        ],
        correctIndex: 1,
        explanation: '`prevent_destroy = true` forces Terraform to error out whenever a plan attempts to destroy that resource.',
      },
      {
        id: 'd12-mcq15',
        topic: 'Version Constraints',
        question: 'Which versions satisfy the pessimistic constraint `~> 5.70`?',
        options: [
          '5.69.0',
          '5.70.0 through < 6.0.0',
          '6.0.0',
          'Only exact 5.70.0',
        ],
        correctIndex: 1,
        explanation: '`~> 5.70` permits updates to the rightmost digit (`>= 5.70`, `< 6.0`).',
      },
      {
        id: 'd12-mcq16',
        topic: 'Reusable Modules',
        question: 'Which block should NEVER be placed inside a reusable Terraform child module?',
        options: ['variable {}', 'output {}', 'backend {}', 'locals {}'],
        correctIndex: 2,
        explanation: 'Remote `backend {}` configuration belongs strictly inside root modules that own state.',
      },
      {
        id: 'd12-mcq17',
        topic: 'Cost Optimization',
        question: 'Which AWS resource is a classic silent cost trap (~$32/mo even with zero traffic) when left running after a lab?',
        options: ['AWS S3 empty bucket', 'AWS NAT Gateway', 'AWS VPC itself', 'AWS IAM Role'],
        correctIndex: 1,
        explanation: 'VPCs and IAM roles are free; NAT Gateways, Load Balancers, and EKS control planes bill hourly even when idle.',
      },
      {
        id: 'd12-mcq18',
        topic: 'Local Practice',
        question: 'Which free local Docker tool emulates AWS APIs (S3, DynamoDB, IAM) on port 4566 for $0.00 Terraform practice?',
        options: ['Minikube', 'LocalStack', 'Portainer', 'Kibana'],
        correctIndex: 1,
        explanation: 'LocalStack runs locally in Docker, enabling offline AWS Terraform testing with zero cloud cost.',
      },
      {
        id: 'd12-mcq19',
        topic: 'State Commands',
        question: 'Which flag replaces the deprecated `terraform taint` command to rebuild one unhealthy resource?',
        options: ['-recreate=', '-replace=', '-rebuild=', '-force='],
        correctIndex: 1,
        explanation: '`terraform apply -replace="address"` performs atomic replacement cleanly within a reviewed plan/apply.',
      },
      {
        id: 'd12-mcq20',
        topic: 'CI/CD Integration',
        question: 'What exit code does `terraform plan -detailed-exitcode` return when drift or pending changes exist?',
        options: ['0', '1', '2', '404'],
        correctIndex: 2,
        explanation: '0 = no changes, 1 = error, 2 = succeeded with pending diff/drift detected.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd12-tq1',
        topic: 'IaC Fundamentals',
        question: 'Compare declarative vs imperative IaC and mutable vs immutable infrastructure.',
        modelAnswer: 'Declarative IaC describes desired end state (Terraform, Bicep) and computes minimal changes idempotently; imperative IaC specifies ordered commands (shell/CLI scripts). Mutable infrastructure updates existing servers in place risking drift; immutable infrastructure replaces old instances with freshly built images/configs.',
        keyPoints: ['Desired state vs ordered steps', 'Idempotency', 'Drift elimination', 'Replace vs patch'],
      },
      {
        id: 'd12-tq2',
        topic: 'Terraform Internals',
        question: 'Explain what happens internally during `terraform init`, `plan`, and `apply`.',
        modelAnswer: '`init` downloads pinned provider plugins/modules and initializes the backend + lockfile. `plan` acquires state lock, refreshes real cloud attributes via gRPC plugins, builds a DAG dependency graph, compares HCL vs state, and saves the execution plan (`+`, `~`, `-/+`, `-`). `apply` traverses the DAG invoking provider RPCs in parallel where safe and writes updated state before releasing the lock.',
        keyPoints: ['gRPC provider plugins', 'DAG ordering & parallelism', 'State lock & refresh', 'Immutable saved tfplan'],
      },
      {
        id: 'd12-tq3',
        topic: 'State Management',
        question: 'Compare AWS (S3 + DynamoDB / native lockfile) and Azure (Blob Storage) remote backends.',
        modelAnswer: 'AWS stores encrypted, versioned state in private S3 and enforces atomic mutual exclusion via a DynamoDB `LockID` table (or Terraform 1.10+ `use_lockfile = true`). Azure stores encrypted, versioned state in a Storage Account Blob Container with native Blob Lease locking built in, authenticated via Entra ID RBAC (`use_azuread_auth = true`).',
        keyPoints: ['Encryption & versioning', 'Public access block', 'Locking mechanism', 'AD RBAC vs IAM'],
      },
      {
        id: 'd12-tq4',
        topic: 'for_each vs count',
        question: 'Why do experienced Terraform engineers default to `for_each` over `count`?',
        modelAnswer: '`count` identifies resources by integer index; deleting an item from the middle or start shifts subsequent indices and triggers destructive recreations. `for_each` keys resources by stable string keys from a map/set, so deleting one entry affects strictly that resource. Reserve `count` for conditional `0/1` toggles.',
        keyPoints: ['Stable string keys', 'No index-shift outages', 'count = var.enabled ? 1 : 0', 'Plan-time known keys'],
      },
      {
        id: 'd12-tq5',
        topic: 'Variables & Security',
        question: 'Describe Terraform variable precedence and explain why `sensitive = true` alone is NOT enough for secrets.',
        modelAnswer: 'Precedence runs default < `TF_VAR_*` < `terraform.tfvars` < `*.auto.tfvars` < `-var`/`-var-file` flags. `sensitive = true` suppresses stdout display only—the raw value still lands inside `terraform.tfstate`. Real protection requires encrypted remote state with strict RBAC, injecting secrets via `TF_VAR_*` or Key Vault/Secrets Manager data sources, and never committing `.tfvars` secrets.',
        keyPoints: ['Exact precedence order', 'Plaintext in state', 'Encrypted remote backend', 'Secret manager data sources'],
      },
      {
        id: 'd12-tq6',
        topic: 'State Refactoring',
        question: 'How do you onboard an existing manually created VPC into Terraform without recreating it?',
        modelAnswer: 'Declare a `import { to = aws_vpc.existing; id = "vpc-01234..." }` block (Terraform 1.5+), optionally run `terraform plan -generate-config-out=generated.tf`, clean up generated HCL, run `terraform plan` until changes are strictly `0 to destroy` (import only, or minor tag updates), and apply to bring it cleanly into state.',
        keyPoints: ['Declarative import block', '-generate-config-out', 'Verify 0 to destroy', 'Zero downtime'],
      },
      {
        id: 'd12-tq7',
        topic: 'Workspaces vs Directories',
        question: 'When should you use Terraform Workspaces vs separate directory-per-environment layouts?',
        modelAnswer: 'Workspaces work nicely for lightweight ephemeral PR preview environments sharing identical HCL and backend credentials. For Dev/Staging/Prod, prefer separate directories (`envs/dev`, `envs/prod`) because they isolate state buckets, IAM accounts/subscriptions, provider/module versions, and blast radius—eliminating accidental `destroy` from a wrong active workspace.',
        keyPoints: ['Blast radius isolation', 'Separate IAM accounts', 'Independent version upgrades', 'Human error prevention'],
      },
      {
        id: 'd12-tq8',
        topic: 'Modules',
        question: 'What defines a high-quality reusable Terraform module?',
        modelAnswer: 'It encapsulates a cohesive opinionated pattern (e.g., secure VPC or encrypted S3 with TLS/public-block defaults), exposes minimal typed/validated inputs and useful outputs, omits `backend {}` and `provider {}` blocks, pins provider constraints, includes a clear README/examples, and publishes semantic Git tags.',
        keyPoints: ['Cohesive abstraction', 'No backend/provider blocks', 'Typed validated inputs', 'Semantic versioning'],
      },
      {
        id: 'd12-tq9',
        topic: 'Cost & Policy',
        question: 'How do you prevent security misconfigurations and runaway cloud bills in Terraform PRs?',
        modelAnswer: 'Automate static checks on every PR: `terraform fmt -check`, `validate`, `tflint` (cloud-specific bugs), `checkov`/`trivy config` (security/encryption/open-CIDR policies), and `infracost breakdown/diff` (exact monthly dollar estimate posted to PR before apply). Combine with mandatory peer review and `terraform destroy` policies for ephemeral labs.',
        keyPoints: ['tflint & Checkov/Trivy', 'Infracost dollar diffs', 'Block 0.0.0.0/0 & unencrypted storage', 'Mandatory teardown'],
      },
      {
        id: 'd12-tq10',
        topic: 'Lifecycle Hooks',
        question: 'Explain the three core `lifecycle` meta-arguments and give a real production example for each.',
        modelAnswer: '`create_before_destroy = true` prevents downtime when replacing TLS certs or Launch Templates. `prevent_destroy = true` blocks accidental deletion of prod RDS databases or S3 state buckets. `ignore_changes = [desired_count, tags["LastPatched"]]` prevents Terraform from reverting legitimate runtime mutations made by autoscalers or patch agents.',
        keyPoints: ['create_before_destroy', 'prevent_destroy', 'ignore_changes', 'Zero-downtime safety'],
      },
    ],
    commandTasks: [
      {
        id: 'd12-cmd1',
        topic: 'Format & Validate',
        prompt: 'Check HCL formatting recursively and validate Terraform syntax in one chained command.',
        expectedCommand: 'terraform fmt -check -recursive && terraform validate',
        acceptedPatterns: ['terraform fmt -check -recursive.*terraform validate', 'terraform fmt.*validate'],
        explanation: 'Runs fast offline style and schema verification suitable for CI PR checks.',
        hint: 'Chain `terraform fmt -check -recursive` with `&& terraform validate`.',
      },
      {
        id: 'd12-cmd2',
        topic: 'Saved Plan',
        prompt: 'Generate a Terraform plan using `envs/dev.tfvars` and save it to `tfplan`.',
        expectedCommand: 'terraform plan -var-file="envs/dev.tfvars" -out=tfplan',
        acceptedPatterns: ['terraform plan.*-var-file.*dev.tfvars.*-out=tfplan', 'terraform plan -var-file=.*-out=tfplan'],
        explanation: 'Saving the plan ensures `terraform apply tfplan` runs the exact changes reviewed.',
        hint: 'Use `-var-file=` and `-out=tfplan`.',
      },
      {
        id: 'd12-cmd3',
        topic: 'Drift Detection',
        prompt: 'Detect manual cloud console drift without proposing resource recreations.',
        expectedCommand: 'terraform plan -refresh-only',
        acceptedPatterns: ['terraform plan -refresh-only'],
        explanation: 'Compares real cloud state against `terraform.tfstate` read-only.',
        hint: 'Use the `-refresh-only` flag with `terraform plan`.',
      },
      {
        id: 'd12-cmd4',
        topic: 'Resource Replacement',
        prompt: 'Run `terraform apply` forcing replacement of only `aws_instance.web`.',
        expectedCommand: 'terraform apply -replace="aws_instance.web"',
        acceptedPatterns: ['terraform apply -replace=.*aws_instance.web'],
        explanation: 'Replaces deprecated `terraform taint` with an atomic reviewed replacement.',
        hint: 'Pass `-replace="aws_instance.web"` to `terraform apply`.',
      },
      {
        id: 'd12-cmd5',
        topic: 'Mandatory Cleanup',
        prompt: 'Destroy all Terraform-managed resources using `envs/dev.tfvars`.',
        expectedCommand: 'terraform destroy -var-file="envs/dev.tfvars"',
        acceptedPatterns: ['terraform destroy.*-var-file.*dev.tfvars', 'terraform destroy'],
        explanation: 'Removes resources in reverse dependency order to stop cloud billing immediately.',
        hint: 'Run `terraform destroy` with `-var-file="envs/dev.tfvars"`.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd12-tr1',
        topic: 'State Lock Stuck',
        symptom: '`terraform apply` fails with `Error acquiring the state lock` referencing an aborted CI runner ID.',
        question: 'What is your exact safe recovery procedure?',
        rootCause: 'A CI runner crashed or lost network mid-run without releasing the DynamoDB/Blob state lock.',
        resolutionSteps: [
          'Verify in GitHub Actions / Azure Pipelines and team chat that NO active run is touching this state key.',
          'Run `terraform force-unlock <LOCK_ID>` copying the exact ID shown in the error.',
          'Run `terraform plan -refresh-only` to confirm state integrity before resuming.',
        ],
      },
      {
        id: 'd12-tr2',
        topic: 'Accidental Recreate on Rename',
        symptom: 'Renaming `aws_subnet.pub` to `aws_subnet.public` causes `terraform plan` to show `1 to add, 1 to destroy` on a live subnet!',
        question: 'Why did Terraform propose destroying the subnet and how do you avoid downtime?',
        rootCause: 'Terraform treats a renamed HCL address as a brand-new resource and marks the old state address deleted.',
        resolutionSteps: [
          'DO NOT apply! Add `moved { from = aws_subnet.pub; to = aws_subnet.public }` in HCL.',
          'Re-run `terraform plan` and confirm `0 to add, 0 to destroy` (state move only).',
          'Apply cleanly, then optionally remove old `moved` blocks in a future cleanup release.',
        ],
      },
      {
        id: 'd12-tr3',
        topic: 'Backend Migration',
        symptom: 'After adding `backend "s3"`, Terraform complains `Backend configuration changed — run terraform init`.',
        question: 'Which flag copies local state safely into S3 instead of creating an empty new state?',
        rootCause: 'Switching from local to remote backend requires explicit state migration.',
        resolutionSteps: [
          'Confirm the S3 bucket and lock table already exist with versioning and encryption enabled.',
          'Run `terraform init -migrate-state` and approve copying existing state.',
          'Verify `terraform state list` shows all resources remotely and delete local leftover backup safely.',
        ],
      },
      {
        id: 'd12-tr4',
        topic: 'Global Naming Collision',
        symptom: '`terraform apply` fails with `BucketAlreadyExists` (AWS) or `StorageAccountAlreadyTaken` (Azure).',
        question: 'Why does this happen and how do you make naming collision-proof?',
        rootCause: 'S3 bucket names and Azure Storage Account names share global namespaces across all customers worldwide.',
        resolutionSteps: [
          'Append `data.aws_caller_identity.current.account_id` or a `random_id` hex suffix to the name.',
          'For Azure Storage Accounts, ensure 3-24 lowercase alphanumeric characters only (no hyphens).',
        ],
      },
      {
        id: 'd12-tr5',
        topic: 'Variables in Backend',
        symptom: 'Terraform throws `Variables may not be used here` inside `backend "azurerm" { key = "${var.env}.tfstate" }`.',
        question: 'How do you parameterize backend keys cleanly across environments?',
        rootCause: 'Terraform initializes the backend BEFORE evaluating input variables or locals.',
        resolutionSteps: [
          'Use separate directory-per-environment root modules with static keys, OR',
          'Leave `key` omitted in `backend {}` and pass `terraform init -backend-config="key=${ENV}.tfstate"` (or `-backend-config=envs/dev.backend.hcl`).',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd12-sc1',
        topic: 'ClickOps Drift Recovery',
        title: 'Engineer Manually Opened Port 22 to 0.0.0.0/0 in Production Console',
        scenario: 'During an emergency, someone added an SSH ingress rule `0.0.0.0/0` directly in the AWS/Azure console. Next morning, your nightly drift job flags exit code 2.',
        question: 'How do you investigate, remediate, and prevent recurrence?',
        modelSolution: 'Run `terraform plan -refresh-only` to see the exact drifted rule, check CloudTrail/Azure Activity Log to confirm who/why it was opened, and immediately run normal `terraform apply` (after team sign-off) so Terraform reverts the unauthorized console edit back to approved Git code. Prevent recurrence by revoking write Console IAM rights from human roles (read-only + break-glass procedure) and enforcing Checkov checks + scheduled drift Slack alerts.',
        tradeoffs: ['Strict read-only human roles slow ad-hoc emergencies slightly, solved by an audited break-glass JIT role.'],
      },
      {
        id: 'd12-sc2',
        topic: 'Monolithic State Splitting',
        title: '12-Minute `terraform plan` on a Single 1,500-Resource State File',
        scenario: 'A rapidly growing company put VPCs, RDS databases, EKS clusters, 40 microservices, and DNS records in one giant `terraform.tfstate`. Every tiny DNS change takes 12 minutes to plan and locks out all engineers.',
        question: 'Design a zero-downtime migration plan to fix performance and blast radius.',
        modelSolution: 'Split the monolith into layered stacks by change frequency: `network/`, `data/`, `platform/` (EKS/AKS), and `apps/`. Use `state pull` backup + `removed { lifecycle { destroy = false } }` (or `state rm`) in the old stack paired with `import {}` blocks in the new stack, verifying `0 to destroy` at every step. Connect layers cleanly via `terraform_remote_state` (read-only) or SSM Parameter Store / Key Vault lookups.',
        tradeoffs: ['More root modules require coordinated CI/CD pipelines, rewarded by sub-30s plans and tiny blast radius.'],
      },
      {
        id: 'd12-sc3',
        topic: 'FinOps Surprise Prevention',
        title: 'Dev Environment Bill Spiked $400/Month Overnight',
        scenario: 'A developer copied a Production module into `envs/dev/` without realizing it created 3 Multi-AZ NAT Gateways, an ALB, and a large RDS instance.',
        question: 'How do you prevent this permanently using Terraform tooling?',
        modelSolution: 'Expose right-sized module variables (`nat_gateway_count = 0` or `1` in Dev, `db_instance_class = "db.t4g.micro"`), enforce allowed Dev sizes with variable `validation {}` blocks, integrate **Infracost** into PR checks posting monthly cost deltas automatically (blocking PRs exceeding budget without FinOps approval), and tag every resource with `default_tags` + scheduled off-hours shutdown/destroy for sandbox stacks.',
        tradeoffs: ['Variable validations require periodic review as cloud instance families evolve.'],
      },
    ],
    miniProject: {
      title: 'Modular Cloud Network Stack + Cost & Destroy Mini-Project',
      prompt: 'Create a clean modular Terraform repository with a reusable `network` child module, validated variables, DRY `locals`, exported outputs, remote backend template, and documented cost/destroy runbook.',
      requirements: [
        'Child module uses `for_each` for subnets and contains NO `backend {}` or `provider {}` blocks.',
        'Root module validates `env` enum and `vpc_cidr` syntax before plan.',
        '`.gitignore` excludes `.terraform/`, `*.tfstate*`, `tfplan`, and secrets; `.terraform.lock.hcl` is present.',
        'Demonstrate `terraform plan -out=tfplan`, JSON resource summary/cost check, and clean `terraform destroy`.',
      ],
      acceptanceCriteria: [
        '`terraform fmt -check -recursive && terraform validate` exits 0.',
        'Idempotency verified (`No changes`) after apply.',
        '`terraform state list` is empty after mandatory `terraform destroy`.',
      ],
      estimatedMinutes: 45,
    },
  },
  interviews: [
    {
      id: 'd12-int1',
      dayNumber: 12,
      category: 'Beginner',
      topic: 'IaC Basics',
      question: 'What is Infrastructure as Code and why do DevOps teams choose Terraform?',
      modelAnswer: 'IaC manages servers, networks, storage, and IAM through version-controlled code rather than manual console clicking. Teams choose Terraform because it is declarative, idempotent, previews changes safely via `plan`, detects drift, supports reusable modules, and works consistently across AWS, Azure, GCP, Kubernetes, and GitHub using one language (HCL).',
      keyTerms: ['Declarative', 'Idempotent', 'HCL', 'Multi-cloud', 'Plan/Apply'],
      followUpQuestion: 'What is the difference between `terraform plan` and `terraform apply`?',
      followUpAnswer: '`plan` is a read-only preview computing the exact diff (`+`, `~`, `-/+`, `-`) against live infrastructure; `apply` actually executes those approved API mutations and updates state.',
    },
    {
      id: 'd12-int2',
      dayNumber: 12,
      category: 'Intermediate',
      topic: 'State & Locking',
      question: 'How do you set up production-grade remote state and locking on AWS and Azure?',
      modelAnswer: 'On AWS, use a private, encrypted (SSE-KMS/AES256), versioned S3 bucket with public access blocked plus a DynamoDB `LockID` table (or Terraform 1.10+ S3 native `use_lockfile = true`). On Azure, use an encrypted, versioned Storage Account Blob Container with native Blob Lease locking enabled automatically and `use_azuread_auth = true` RBAC.',
      keyTerms: ['S3 + DynamoDB', 'use_lockfile', 'Azure Blob Lease', 'Versioning', 'Encryption'],
      followUpQuestion: 'Why must you still encrypt remote state even when variables have `sensitive = true`?',
      followUpAnswer: '`sensitive = true` only masks CLI stdout; Terraform always writes the underlying plaintext values inside `terraform.tfstate`.',
    },
    {
      id: 'd12-int3',
      dayNumber: 12,
      category: 'Advanced',
      topic: 'Refactoring & Blast Radius',
      question: 'You inherited a monolithic 1,500-resource Terraform state file mixing networking, databases, and apps. How do you refactor it safely with zero downtime?',
      modelAnswer: 'Back up state (`terraform state pull`), split into layered root modules (`network/`, `data/`, `platform/`, `apps/`) matched to change cadence. Use declarative `removed { lifecycle { destroy = false } }` (or `state rm`) in the monolith paired with `import {}` blocks in each new stack—verifying `0 to destroy` on every single plan. Share cross-stack IDs read-only via SSM/Key Vault or remote state outputs.',
      keyTerms: ['Layered stacks', 'Blast radius', 'import block', 'removed block', 'Zero downtime'],
      followUpQuestion: 'How does Terraform prevent accidental destruction of an RDS database during refactoring?',
      followUpAnswer: 'Set `lifecycle { prevent_destroy = true }` on critical stateful resources so Terraform hard-fails any plan proposing destruction.',
    },
    {
      id: 'd12-int4',
      dayNumber: 12,
      category: 'Scenario',
      topic: 'Cost Governance',
      question: 'How would you stop developers from accidentally deploying expensive resources like NAT Gateways or huge VMs in Dev?',
      modelAnswer: 'Combine three guardrails: (1) Right-sized module defaults and `validation {}` blocks forbidding oversized SKUs when `var.env == "dev"`; (2) Automated **Infracost** PR comments pricing every planned change before merge; (3) Policy-as-code (OPA/Checkov) or AWS SCPs / Azure Policies blocking unauthorized instance families or unapproved regions.',
      keyTerms: ['validation block', 'Infracost', 'OPA / Checkov', 'SCP / Azure Policy', 'FinOps'],
      followUpQuestion: 'Why is reviewing `terraform plan` alone sometimes insufficient for cost control?',
      followUpAnswer: '`terraform plan` shows resource counts/types (`+ aws_nat_gateway`), not dollar pricing; pairing it with Infracost surfaces exact monthly cost impact.',
    },
    {
      id: 'd12-int5',
      dayNumber: 12,
      category: 'Troubleshooting',
      topic: 'Index-Shift Outage',
      question: 'A teammate deleted the first CIDR block from a list powering `aws_subnet.app` (`count = length(var.cidrs)`), and `plan` now wants to destroy ALL remaining subnets. Explain why and fix it.',
      modelAnswer: '`count` keys state entries by integer index (`[0]`, `[1]`, `[2]`). Deleting element `0` shifts `[1]->[0]` and `[2]->[1]` with different CIDRs, forcing destructive recreation. Abort the apply, refactor the resource to `for_each` keyed by stable names (`app_a`, `app_b`), and use `moved {}` blocks (or `state mv`) to map old index addresses to the new string keys with zero downtime.',
      keyTerms: ['count vs for_each', 'Index shift', 'moved block', 'Zero downtime'],
      followUpQuestion: 'When IS `count` still the right choice?',
      followUpAnswer: 'Conditional single-resource toggles (`count = var.create_bastion ? 1 : 0`) where no list reordering can occur.',
    },
    {
      id: 'd12-int6',
      dayNumber: 12,
      category: 'Command',
      topic: 'Drift & Replacement',
      question: 'Which two Terraform commands detect out-of-band console drift safely and rebuild one unhealthy VM without touching anything else?',
      modelAnswer: 'Use `terraform plan -refresh-only` to detect manual drift read-only (pair with `-detailed-exitcode` in CI where exit 2 flags drift), and `terraform apply -replace="aws_instance.web"` (replacing deprecated `taint`) to cleanly rebuild just that single unhealthy instance.',
      keyTerms: ['plan -refresh-only', '-detailed-exitcode', 'apply -replace', 'taint deprecation'],
      followUpQuestion: 'What do exit codes 0, 1, and 2 mean with `-detailed-exitcode`?',
      followUpAnswer: '`0` = no changes, `1` = error, `2` = succeeded with changes or drift detected.',
    },
    {
      id: 'd12-int7',
      dayNumber: 12,
      category: 'Incident',
      topic: 'Corrupted / Locked State',
      question: 'A production CI runner crashed mid-`terraform apply`, leaving the remote state locked and one subnet partially created. Walk through your incident response.',
      modelAnswer: 'Step 1: Halt all CI/CD runs targeting that stack and verify zero active processes hold the lock. Step 2: Inspect the last good version in S3 Versioning / Azure Blob Versioning and snapshot the current state via `terraform state pull`. Step 3: Carefully release the stale lock with `terraform force-unlock <LOCK_ID>`. Step 4: Run `terraform plan -refresh-only` and check the cloud console for the partially created resource—either `import` it or remove cleanly—then run a fresh reviewed `plan` & `apply` to converge state.',
      keyTerms: ['force-unlock', 'S3/Blob versioning', 'state pull', 'import', 'Convergence'],
      followUpQuestion: 'How do you prevent concurrent CI runs from colliding in the future?',
      followUpAnswer: 'Keep remote locking enabled AND configure CI/CD serialization (`concurrency: { group: terraform-prod, cancel-in-progress: false }` or Azure DevOps Exclusive Lock).',
    },
  ],
  resources: [
    {
      title: 'Terraform Official Documentation',
      type: 'Official Docs',
      url: 'https://developer.hashicorp.com/terraform/docs',
      description: 'Authoritative documentation covering HCL syntax, CLI commands, lifecycle, workflows, and architecture.',
      technology: 'Terraform',
    },
    {
      title: 'Terraform State & Remote Backends',
      type: 'Architecture',
      url: 'https://developer.hashicorp.com/terraform/language/state',
      description: 'Official guide to remote state, locking, sensitive data handling, drift detection, and S3/AzureRM backends.',
      technology: 'Terraform',
    },
    {
      title: 'Terraform Modules Documentation',
      type: 'Official Docs',
      url: 'https://developer.hashicorp.com/terraform/language/modules',
      description: 'Guide to building, versioning, composing, and publishing reusable Terraform modules.',
      technology: 'Terraform',
    },
    {
      title: 'Terraform AWS Provider Registry',
      type: 'Official Docs',
      url: 'https://registry.terraform.io/providers/hashicorp/aws/latest/docs',
      description: 'Official resource and data source reference for provisioning AWS infrastructure with Terraform.',
      technology: 'AWS',
    },
    {
      title: 'Terraform AzureRM Provider Registry',
      type: 'Official Docs',
      url: 'https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs',
      description: 'Official resource and data source reference for provisioning Microsoft Azure infrastructure with Terraform.',
      technology: 'Azure',
    },
    {
      title: 'Terraform Verified Registry Modules',
      type: 'Tutorial',
      url: 'https://registry.terraform.io/browse/modules',
      description: 'Community and vendor-verified reusable modules for VPCs, VNets, EKS, AKS, RDS, and Storage.',
      technology: 'Terraform',
    },
  ],
};
