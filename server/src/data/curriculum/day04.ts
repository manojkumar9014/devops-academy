import type { DayCurriculum } from '../../../../shared/types.js';

export const day04: DayCurriculum = {
  dayNumber: 4,
  slug: 'aws-cloud-fundamentals',
  title: 'AWS Cloud Fundamentals',
  subtitle: 'Global Infrastructure, IAM Security, EC2, EBS, S3, AWS CLI, and Cost Control',
  phase: 'Phase 2: Cloud Foundations',
  estimatedHours: 6,
  difficulty: 'Beginner to Intermediate',
  skills: ['AWS', 'Linux', 'Networking', 'DevSecOps'],
  overview:
    'Master the foundational building blocks of Amazon Web Services from an operations and DevOps engineering perspective. You will learn how AWS organizes global infrastructure across Regions and Availability Zones, design least-privilege access with IAM users, roles, policies, and MFA, provision EC2 Linux compute with encrypted EBS storage and S3 object storage, harden access via Security Groups and SSH key pairs, automate workflows from Ubuntu WSL2 using AWS CLI v2, and protect your wallet with AWS Budgets, Cost Explorer, and billing alarms.',
  objectives: [
    'Explain AWS Global Infrastructure (Regions, Availability Zones, Edge Locations) and the Shared Responsibility Model.',
    'Design least-privilege IAM architectures using users, groups, roles, customer-managed JSON policies, and MFA.',
    'Launch, configure, and troubleshoot EC2 Linux instances with IMDSv2, User Data, Key Pairs, and Security Groups.',
    'Attach, format, mount, snapshot, and clean up EBS gp3 volumes and configure secure S3 buckets with lifecycle rules.',
    'Install, configure, and query AWS resources from Ubuntu WSL2 using AWS CLI v2 and JMESPath filters.',
    'Configure AWS Budgets, Free Tier usage alerts, Cost Explorer views, and CloudWatch billing alarms in us-east-1.',
  ],
  costWarning: {
    level: 'FREE_TIER',
    summary:
      'Most Day 4 exercises fit inside the AWS Free Tier using t2.micro/t3.micro instances, up to 30 GB of EBS storage, and 5 GB of S3 Standard storage. However, AWS charges for idle/unattached Elastic IPs, public IPv4 addresses ($0.005/hr outside Free Tier allowance of 750 hrs/month), NAT Gateways (~$0.045/hr), extra EBS volumes/snapshots, and non-Free-Tier instance families.',
    estimatedCost: '$0.00 within Free Tier (up to $0.50 if public IPv4 or extra EBS is left running for a weekend)',
    cleanupReminder:
      'ALWAYS terminate EC2 instances, delete unattached EBS volumes and snapshots, release unused Elastic IPs, and empty/delete test S3 buckets immediately after completing the lab. Verify zero running resources across every Region you touched.',
    tips: [
      'Create a $1.00 and $5.00 AWS Budget alert BEFORE launching your first EC2 instance.',
      'Enable the CloudWatch Billing Alarm in us-east-1 (the only Region where AWS publishes billing metrics).',
      'Stick strictly to t2.micro or t3.micro (depending on Region Free Tier eligibility) and gp3 volumes <= 30 GB total.',
      'Never create a NAT Gateway during Day 4 labs—it costs ~$32+/month even when completely idle.',
      'Remember AWS charges $0.005/hr per in-use public IPv4 address beyond the Free Tier 750 hours/month EC2 allowance, and for any unattached Elastic IP.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: AWS Architecture, Regions, AZs & IAM', duration: '90 min', focus: 'Lessons 1 & 2 — Global infrastructure, Shared Responsibility, IAM evaluation logic, MFA' },
    { block: 'Block 2: EC2, EBS, S3 & Security Groups', duration: '90 min', focus: 'Lessons 3 & 4 — Compute, block/object storage, SSH hardening, AWS CLI v2' },
    { block: 'Block 3: Billing & Cost Management', duration: '30 min', focus: 'Lesson 5 — Budgets, Cost Explorer, Free Tier tracking, billing alarms' },
    { block: 'Block 4: Hands-on Lab & Project', duration: '110 min', focus: 'Launch, configure, verify, and tear down a hardened EC2 Linux web server from WSL2' },
    { block: 'Block 5: Assessment & Interview Prep', duration: '40 min', focus: '20 MCQs, command tasks, troubleshooting scenarios, and 7 interview questions' },
  ],
  architectureDiagram: `┌────────────────────────────────────────────────────────────────────┐
│                         AWS Region (e.g. us-east-1)                │
│                                                                    │
│  [Engineer: Windows 11 + WSL2 Ubuntu + AWS CLI v2 + SSH Key]       │
│         │                                         │                │
│         │ (HTTPS API + IAM Credentials)           │ (SSH :22/TCP)  │
│         ▼                                         │ (My IP only)   │
│  ┌──────────────────────┐                         ▼                │
│  │   IAM & STS          │               ┌───────────────────┐      │
│  │ Users / Roles / MFA  │               │  Security Group   │      │
│  │ Least-Privilege JSON │               │ Inbound: 22 (IP), │      │
│  └──────────┬───────────┘               │          80 (HTTP)│      │
│             │ Instance Profile          └─────────┬─────────┘      │
│             ▼                                     ▼                │
│  ┌──────────────────────────────────────────────────────────┐      │
│  │ Availability Zone A (e.g. us-east-1a)                    │      │
│  │  ┌─────────────────────────┐    ┌─────────────────────┐  │      │
│  │  │ EC2 Instance (t3.micro) │───▶│ EBS gp3 Volume      │  │      │
│  │  │ Amazon Linux 2023 /     │    │ Encrypted, /data    │  │      │
│  │  │ Ubuntu 24.04 + Nginx    │    │ + Snapshots         │  │      │
│  │  └────────────┬────────────┘    └─────────────────────┘  │      │
│  └───────────────┼──────────────────────────────────────────┘      │
│                  │ IAM Role (no static keys on disk!)              │
│                  ▼                                                 │
│  ┌──────────────────────────────────────────┐                      │
│  │ Amazon S3 Bucket (Block Public Access)   │                      │
│  │ Encrypted SSE-S3 │ Versioning │ Lifecycle│                      │
│  └──────────────────────────────────────────┘                      │
│                                                                    │
│  [AWS Budgets + Cost Explorer + CloudWatch Billing Alarm]          │
└────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'day04-l1',
      dayNumber: 4,
      orderIndex: 1,
      title: 'AWS Global Infrastructure, Architecture & Shared Responsibility',
      summary: 'Understand Regions, Availability Zones, Edge Locations, Local Zones, and the exact boundary between AWS and customer security responsibilities.',
      durationMinutes: 40,
      skills: ['AWS', 'Networking', 'DevSecOps'],
      introduction:
        'Before provisioning a single server in AWS, you need a crisp mental model of how AWS physically builds its cloud. Every architectural decision—latency, disaster recovery, compliance, data residency, and cost—flows directly from how Regions, Availability Zones, and Edge Locations work together.',
      definition:
        'AWS Global Infrastructure is a worldwide network of physically isolated data center clusters organized into geographic Regions, each composed of multiple independent Availability Zones (AZs), complemented by Points of Presence (Edge Locations) for low-latency content delivery and DNS.',
      whyNeeded:
        'Single data centers fail due to power outages, cooling faults, floods, or fiber cuts. By spreading workloads across multiple Availability Zones within a Region—and optionally replicating backups across Regions—engineers achieve high availability (99.99%+) without owning physical facilities.',
      howItWorksInternally:
        'Each AWS Region is a completely independent geographic area (for example `us-east-1` N. Virginia, `ap-south-1` Mumbai, `eu-central-1` Frankfurt). Inside a Region sit at least three Availability Zones (`us-east-1a`, `us-east-1b`, `us-east-1c`), separated by meaningful physical distance (typically up to 100 km) so a localized disaster does not affect multiple AZs, yet close enough for single-digit millisecond synchronous replication over redundant, dedicated fiber links. Important subtlety: AZ letter mappings are randomized per AWS account to distribute load—your `us-east-1a` may be a different physical facility than another account\'s `us-east-1a`. For deterministic mapping across accounts, AWS exposes the immutable AZ ID (e.g., `use1-az1`).',
      architecture:
        'AWS partitions resources into three scopes: (1) Global services with no single Region selector (IAM, Route 53, CloudFront, AWS Organizations, WAF global), (2) Regional services scoped to one Region (S3 bucket namespace is global, storage is Regional; DynamoDB, Lambda, VPC, ECR), and (3) Zonal services pinned to a specific Availability Zone (EC2 instances, EBS volumes, VPC subnets).',
      components: [
        { name: 'AWS Region', role: 'Geographically isolated area containing 3+ AZs; controls data residency, latency, pricing, and service availability.' },
        { name: 'Availability Zone (AZ)', role: 'One or more discrete data centers with independent power, cooling, and networking connected via low-latency private fiber.' },
        { name: 'Edge Location / PoP', role: 'Hundreds of global caching sites powering CloudFront CDN, Route 53 DNS, and AWS Shield DDoS protection.' },
        { name: 'Local Zones & Wavelength', role: 'Extensions of a Region placed closer to metro areas or 5G carrier networks for sub-10ms workloads.' },
        { name: 'Control Plane vs Data Plane', role: 'Control plane manages provisioning APIs (e.g., RunInstances); data plane handles live traffic and storage reads/writes.' },
        { name: 'Shared Responsibility Model', role: 'AWS secures "of the cloud" (physical hardware, hypervisor, host OS); customers secure "in the cloud" (IAM, OS patching, SGs, data).' },
      ],
      realWorldUseCases: [
        'Selecting `ap-south-1` (Mumbai) or `eu-central-1` (Frankfurt) to satisfy national data residency laws like India DPDP Act or EU GDPR.',
        'Deploying stateless web servers in two or three AZs behind a Load Balancer so losing one entire data center causes zero customer downtime.',
        'Replicating S3 backups cross-Region (CRR) from `us-east-1` to `us-west-2` for ransomware and regional disaster recovery.',
        'Running CloudFront in front of an S3 static site so users globally download assets from the nearest Edge Location in <30 ms.',
      ],
      detailedExplanation:
        'When choosing an AWS Region, evaluate four criteria in order: (1) Compliance & data residency—legal requirements always win first; (2) Latency to end users—every 1,000 km adds ~10–15 ms round-trip fiber latency; (3) Service & feature availability—newest AWS services launch in `us-east-1` / `us-west-2` first; (4) Cost—pricing varies significantly by Region (for example, `us-east-1` is typically 10–25% cheaper than `ap-northeast-1` or `sa-east-1`).\n\nUnder the Shared Responsibility Model, responsibility shifts based on service abstraction. For EC2 (IaaS), you patch the Linux kernel, configure `ufw`/Security Groups, rotate SSH keys, encrypt EBS volumes, and manage application vulnerabilities. For RDS (managed service), AWS patches the DB engine OS and runs backups, while you control schema, parameter groups, encryption keys, and access rules. For S3 (abstracted service), AWS manages the entire storage fleet and durability (11 nines = 99.999999999%), while you own bucket policies, versioning, encryption settings, and Block Public Access. If an engineer exposes an S3 bucket publicly, that is ALWAYS a customer responsibility—never an AWS breach.',
      practicalImplementation:
        'Always verify your active Region before running AWS CLI commands or Terraform plans. Many beginners accidentally launch an EC2 instance in `us-east-1` and wonder why it disappears when viewing `ap-south-1` in the Console. Set a default Region in `~/.aws/config`, tag every resource with `Owner`, `Environment`, and `Project`, and map your account\'s AZ IDs when coordinating multi-account VPC peering or latency-sensitive clusters.',
      commands: [
        {
          command: 'aws ec2 describe-regions --query "Regions[].{Region:RegionName,Status:OptInStatus}" --output table',
          description: 'List all enabled AWS Regions visible to your account.',
          explanation: 'Queries the EC2 API for available Regions and uses JMESPath `--query` to display only Region names and opt-in status in a readable table.',
          expectedOutput: '---------------------------------------\n|           DescribeRegions           |\n+----------------+--------------------+\n|     Region     |       Status       |\n+----------------+--------------------+\n|  ap-south-1    |  opt-in-not-required|\n|  eu-west-1     |  opt-in-not-required|\n|  us-east-1     |  opt-in-not-required|\n+----------------+--------------------+',
        },
        {
          command: 'aws ec2 describe-availability-zones --region us-east-1 --query "AvailabilityZones[].{Name:ZoneName,ZoneId:ZoneId,State:State}" --output table',
          description: 'Inspect Availability Zones and their physical Zone IDs in a Region.',
          explanation: 'Shows both your account-specific AZ name (e.g., `us-east-1a`) and the immutable physical `ZoneId` (e.g., `use1-az1`).',
          expectedOutput: '------------------------------------\n|    DescribeAvailabilityZones     |\n+------------+-----------+---------+\n|    Name    |   State   | ZoneId  |\n+------------+-----------+---------+\n| us-east-1a | available | use1-az1|\n| us-east-1b | available | use1-az2|\n| us-east-1c | available | use1-az4|\n+------------+-----------+---------+',
        },
        {
          command: 'aws sts get-caller-identity',
          description: 'Verify which AWS account, IAM principal, and ARN your CLI is currently using.',
          explanation: 'STS `GetCallerIdentity` requires no special IAM permissions and is the safest first diagnostic command before running any mutation.',
          expectedOutput: '{\n    "UserId": "AIDAEXAMPLE1234567890",\n    "Account": "123456789012",\n    "Arn": "arn:aws:iam::123456789012:user/devops-learner"\n}',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS Shared Responsibility Matrix Reference',
          filename: 'shared-responsibility-notes.yaml',
          language: 'yaml',
          code: `aws_manages:
  physical_security: Data centers, badge access, cameras, guards
  hardware: Servers, racks, storage arrays, network switches
  hypervisor_layer: Nitro System, Xen/KVM isolation, firmware patching
  global_network: Fiber backbone, Edge PoPs, AZ power & cooling

customer_manages:
  iam_and_access: Root MFA, IAM users/roles, least-privilege JSON policies
  operating_system: Linux kernel updates, SSH hardening, local firewalls
  network_controls: VPC CIDRs, Security Groups, NACLs, TLS certificates
  data_protection: S3 Block Public Access, KMS encryption, backup testing`,
          explanation: 'Quick reference for classifying whether a security finding belongs to AWS or your DevOps/SecOps team.',
        },
      ],
      commonErrors: [
        {
          error: 'Resource appears missing in AWS Console after CLI creation',
          cause: 'CLI created the resource in one Region (e.g., `us-east-1`) while the Console Region selector is pointed at another (e.g., `ap-south-1`).',
          fix: 'Check `~/.aws/config` or pass `--region` explicitly, and verify the top-right Region dropdown in the AWS Console.',
        },
        {
          error: 'OptInRequired when describing or launching resources in newer Regions',
          cause: 'Regions launched after March 2019 (such as `me-central-1` or `ap-southeast-4`) are disabled by default.',
          fix: 'Enable the Region under Account Settings > AWS Regions, or use a default-enabled Region like `us-east-1` or `ap-south-1`.',
        },
      ],
      troubleshooting: [
        'Always run `aws configure list` to confirm the active Region and credential source (env var vs profile vs instance metadata).',
        'Use the AWS Health Dashboard (`health.aws.amazon.com`) to distinguish between an AWS control-plane outage and your own configuration error.',
        'Check whether a resource is Regional or Zonal before attempting to attach it (e.g., an EBS volume in `us-east-1a` cannot attach to an EC2 instance in `us-east-1b`).',
      ],
      securityBestPractices: [
        'Never use the AWS account root user for daily engineering tasks—enable phishing-resistant MFA on root and lock credentials away.',
        'Use Service Control Policies (SCPs) in multi-account AWS Organizations to restrict which Regions teams are allowed to deploy into.',
        'Prefer immutable infrastructure deployed across at least two Availability Zones for production workloads.',
      ],
      awsExamples: {
        title: 'AWS Regions & Availability Zones',
        description: 'AWS names Regions geographically (e.g., `us-east-1`, `ap-south-1`) and divides each into 3–6 physically isolated AZs.',
        example: 'ARN format: `arn:aws:ec2:us-east-1:123456789012:instance/i-0abc123def4567890`',
      },
      azureEquivalents: {
        title: 'Azure Regions, Availability Zones & Geography',
        description: 'Azure groups Regions into Geographies and pairs Regions (e.g., East US / West US) for platform-coordinated updates and DR.',
        example: 'Azure Resource ID: `/subscriptions/<sub-id>/resourceGroups/rg-prod/providers/Microsoft.Compute/virtualMachines/vm-web-01`',
      },
      interviewQuestions: [
        {
          question: 'Why does AWS randomize Availability Zone letter names across different AWS accounts?',
          answer: 'Randomization prevents every customer from picking `us-east-1a` by default and overloading a single physical data center. To coordinate exact physical colocation across accounts, engineers compare the immutable `ZoneId` (e.g., `use1-az1`).',
        },
        {
          question: 'Under the Shared Responsibility Model, who is responsible if an EC2 instance is compromised via an unpatched OpenSSH vulnerability?',
          answer: 'The customer is responsible. For EC2 (IaaS), AWS secures the physical host and hypervisor, while the customer is fully responsible for patching the guest OS, configuring Security Groups, and hardening SSH.',
        },
      ],
      practicalAssignment: {
        title: 'Map Your Target Region AZs & Account Identity',
        objective: 'Verify your AWS account identity and document physical AZ IDs for two Regions.',
        steps: [
          'Run `aws sts get-caller-identity` and confirm you are NOT operating as `:root`.',
          'Query Availability Zones and `ZoneId` values for `us-east-1` and your closest Region (e.g., `ap-south-1`).',
          'Record the results in a markdown table noting which Region has lowest latency from your location.',
        ],
        deliverable: 'Markdown report containing account identity (account ID masked), chosen primary/DR Regions, and AZ ID table.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day04-l2',
      dayNumber: 4,
      orderIndex: 2,
      title: 'AWS Identity and Access Management (IAM) Mastery',
      summary: 'Design least-privilege access using IAM Users, Groups, Roles, STS temporary credentials, JSON policies, and MFA enforcement.',
      durationMinutes: 50,
      skills: ['AWS', 'DevSecOps'],
      introduction:
        'IAM is the security backbone of every AWS account. Every single API call—whether you click a button in the Console, run `aws s3 ls`, or execute a Terraform apply—is authenticated and authorized by IAM before any resource is touched.',
      definition:
        'AWS Identity and Access Management (IAM) is a global service that enables you to securely control authentication (who is calling) and authorization (what actions on which resources under what conditions are allowed) across AWS accounts and services.',
      whyNeeded:
        'Sharing the root account or handing out `AdministratorAccess` keys violates every security standard and turns a single leaked laptop or Git commit into a catastrophic breach. IAM lets you grant exact, auditable, temporary permissions scoped to individual jobs.',
      howItWorksInternally:
        'IAM evaluates every API request within a single account using strict deterministic logic: (1) Default Deny—if nothing explicitly allows an action, it is denied. (2) Explicit Deny ALWAYS wins—even if another policy grants `Allow: *`, a single `Deny` overrides it. (3) Check organizational guardrails (SCPs), permission boundaries, and session policies—all must allow if present. (4) Evaluate identity-based policies (attached to User/Group/Role) and resource-based policies (e.g., S3 bucket policy). Within the same account, an Allow in EITHER identity or resource policy succeeds (unless explicitly denied). Cross-account access requires an Allow in BOTH the caller\'s identity policy AND the target resource\'s trust/resource policy.',
      architecture:
        'IAM separates long-term human/service identities (Users, Groups) from short-term assumed identities (Roles via AWS STS). Applications running on EC2, ECS, or Lambda should NEVER store static `AWS_ACCESS_KEY_ID` files—they attach an IAM Role via an Instance Profile or execution role so the AWS SDK automatically fetches rotating temporary credentials valid for ~1–6 hours.',
      components: [
        { name: 'IAM User', role: 'Permanent identity representing a person or legacy non-AWS system; discouraged for humans in favor of IAM Identity Center (SSO).' },
        { name: 'IAM Group', role: 'Collection of IAM users used to attach policies consistently (groups cannot be nested and cannot be principals in trust policies).' },
        { name: 'IAM Role', role: 'Temporary assumable identity with a Trust Policy (who can assume it) and Permissions Policy (what it can do).' },
        { name: 'IAM Policy (JSON)', role: 'Document containing Version, Statement, Effect (Allow/Deny), Action, Resource, and optional Condition blocks.' },
        { name: 'AWS STS (Security Token Service)', role: 'Issues short-lived AccessKeyId, SecretAccessKey, and SessionToken credentials via AssumeRole.' },
        { name: 'MFA (Multi-Factor Auth)', role: 'Second authentication factor (TOTP app, Passkey/FIDO2 hardware key) required on root and privileged IAM users.' },
      ],
      realWorldUseCases: [
        'Attaching an EC2 Instance Profile role granting `s3:PutObject` only on `arn:aws:s3:::prod-backups-123456/*` instead of embedding access keys in a cron script.',
        'Using GitHub Actions OIDC federation to assume an IAM Role temporarily during CI/CD deployments—zero long-lived secrets in GitHub.',
        'Enforcing an explicit Deny policy condition `aws:MultiFactorAuthPresent: false` so engineers cannot terminate instances or delete buckets without MFA.',
        'Auditing unused IAM credentials and overly permissive wildcard (`*`) policies with IAM Access Analyzer and Credential Reports.',
      ],
      detailedExplanation:
        'Every IAM JSON policy statement follows the mnemonic **PARC**: Principal (only in trust/resource-based policies), Action (e.g., `s3:GetObject`, `ec2:DescribeInstances`), Resource (ARN such as `arn:aws:s3:::my-bucket/*`—watch the critical difference between the bucket ARN itself vs `/*` objects inside it!), and Condition (e.g., `aws:SourceIp`, `aws:RequestedRegion`, `aws:MultiFactorAuthPresent`).\n\nCommon pitfall: `s3:ListBucket` operates on the **bucket ARN** (`arn:aws:s3:::my-bucket`), whereas `s3:GetObject` and `s3:PutObject` operate on **object ARNs** (`arn:aws:s3:::my-bucket/*`). Mixing those up causes immediate `AccessDenied` errors. Always remember the Golden Rule of least privilege: start with zero permissions, add only the exact actions and resource ARNs needed, verify with IAM Policy Simulator or CloudTrail, and regularly review `iam:generate-credential-report`.',
      practicalImplementation:
        'Create an IAM User with MFA for your lab instead of touching the root user. Even better, create an IAM Group called `DevOpsLabAdmins`, attach permissions to the group (not directly to individual users), and add your user to the group. For EC2 instances that must talk to S3, create an IAM Role trusting `ec2.amazonaws.com` and attach a narrowly scoped customer-managed policy.',
      commands: [
        {
          command: 'aws iam list-users --query "Users[].{User:UserName,Created:CreateDate}" --output table',
          description: 'List all IAM users and their creation timestamps.',
          explanation: 'Audits human/service users inside the account to spot stale or unexpected accounts.',
          expectedOutput: '----------------------------------------------\n|                 ListUsers                  |\n+-----------------------+--------------------+\n|        Created        |       User         |\n+-----------------------+--------------------+\n| 2026-12-25T10:12:00Z  |  devops-admin      |\n+-----------------------+--------------------+',
        },
        {
          command: 'aws iam create-policy --policy-name S3AppBackupOnly --policy-document file://s3-backup-policy.json',
          description: 'Create a customer-managed least-privilege IAM policy from a local JSON file.',
          explanation: 'Uploads the JSON policy document and registers it as a reusable managed policy you can attach to an EC2 role.',
          expectedOutput: '{\n    "Policy": {\n        "PolicyName": "S3AppBackupOnly",\n        "Arn": "arn:aws:iam::123456789012:policy/S3AppBackupOnly"\n    }\n}',
        },
        {
          command: 'aws iam list-mfa-devices --user-name devops-admin',
          description: 'Verify that MFA is enabled on an IAM user.',
          explanation: 'Returns active virtual or hardware MFA device serial numbers. An empty array means the user lacks MFA.',
          expectedOutput: '{\n    "MFADevices": [\n        {\n            "UserName": "devops-admin",\n            "SerialNumber": "arn:aws:iam::123456789012:mfa/devops-admin"\n        }\n    ]\n}',
        },
      ],
      configurationExamples: [
        {
          title: 'Least-Privilege S3 Backup Policy for EC2 Role',
          filename: 's3-backup-policy.json',
          language: 'json',
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ListOnlyBackupPrefix",
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::devops-day04-backups-123456789012",
      "Condition": {
        "StringLike": { "s3:prefix": ["ec2-logs/*"] }
      }
    },
    {
      "Sid": "WriteAndReadBackupObjects",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::devops-day04-backups-123456789012/ec2-logs/*"
    }
  ]
}`,
          explanation: 'Separates bucket-level `ListBucket` (no trailing `/*`) from object-level `PutObject`/`GetObject` (with `/*`), scoped strictly to the `ec2-logs/` prefix.',
        },
        {
          title: 'EC2 Trust Policy for IAM Role',
          filename: 'ec2-trust-policy.json',
          language: 'json',
          code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Service": "ec2.amazonaws.com" },
      "Action": "sts:AssumeRole"
    }
  ]
}`,
          explanation: 'Defines WHO is allowed to assume the role—here, only the AWS EC2 service itself.',
        },
      ],
      commonErrors: [
        {
          error: 'An error occurred (AccessDenied) when calling PutObject on S3',
          cause: 'Policy granted permission on `arn:aws:s3:::bucket-name` without `/*`, or an explicit Deny exists in a bucket policy/SCP.',
          fix: 'Ensure object actions target `arn:aws:s3:::bucket-name/*` and check IAM Policy Simulator for explicit denies.',
        },
        {
          error: 'InvalidClientTokenId or SignatureDoesNotMatch',
          cause: 'Access key is inactive/deleted, mistyped, or WSL2 system clock drifted by more than 5 minutes (breaks SigV4 signing).',
          fix: 'Verify `date -u` inside WSL2 (run `sudo hwclock -s` if drifted) and confirm key status in IAM Console.',
        },
      ],
      troubleshooting: [
        'Use `aws iam simulate-principal-policy` to test whether a specific ARN can execute an action without trial-and-error mutations.',
        'Decode cryptic STS/IAM encoded failure messages with `aws sts decode-authorization-message --encoded-message <msg>`.',
        'Check CloudTrail Event History for the exact `eventName`, `errorCode`, and `userIdentity` behind unexpected denials.',
      ],
      securityBestPractices: [
        'Enforce phishing-resistant MFA (FIDO2/Passkey) on the root user and delete any root access keys immediately.',
        'Never commit AWS access keys to Git—use `git-secrets` or TruffleHog pre-commit hooks and prefer IAM Roles/OIDC.',
        'Rotate any unavoidable IAM access keys at least every 90 days and immediately deactivate unused keys.',
        'Attach policies to IAM Groups or Roles rather than directly to individual IAM Users.',
      ],
      awsExamples: {
        title: 'IAM Role + Instance Profile',
        description: 'Attach temporary auto-rotating credentials to EC2 instances via an Instance Profile.',
        example: '`aws ec2 associate-iam-instance-profile --instance-id i-0abc123 --iam-instance-profile Name=EC2BackupProfile`',
      },
      azureEquivalents: {
        title: 'Microsoft Entra ID + Azure RBAC + Managed Identity',
        description: 'Entra ID replaces IAM Users/Groups, Azure RBAC replaces IAM Policies, and Managed Identities replace EC2 Instance Profiles.',
        example: 'Built-in RBAC role: `Storage Blob Data Contributor` assigned to a System-Assigned Managed Identity on an Azure VM.',
      },
      interviewQuestions: [
        {
          question: 'If a user belongs to Group A which Allows `s3:DeleteBucket` and Group B which explicitly Denies `s3:DeleteBucket`, what happens when they try to delete a bucket?',
          answer: 'The action is DENIED. In AWS IAM policy evaluation, an Explicit Deny anywhere (identity policy, resource policy, permission boundary, or SCP) ALWAYS overrides any Allow.',
        },
        {
          question: 'Why should an application on EC2 use an IAM Role instead of hardcoded IAM User access keys?',
          answer: 'IAM Roles deliver short-lived, automatically rotated STS credentials via the Instance Metadata Service (IMDSv2). There are zero static secrets stored in `.env` files, Git repos, or disk snapshots, dramatically limiting blast radius if compromised.',
        },
      ],
      practicalAssignment: {
        title: 'Build a Least-Privilege EC2-to-S3 Role',
        objective: 'Write both a trust policy and permissions policy granting read/write access only to one S3 prefix.',
        steps: [
          'Draft `ec2-trust-policy.json` allowing `ec2.amazonaws.com` to call `sts:AssumeRole`.',
          'Draft `s3-backup-policy.json` granting `ListBucket` on the bucket ARN and `PutObject`/`GetObject` on `/*`.',
          'Validate JSON syntax locally with `jq . s3-backup-policy.json` and review every Action/Resource for least privilege.',
        ],
        deliverable: 'Two validated JSON files committed in your lab folder ready for role creation.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day04-l3',
      dayNumber: 4,
      orderIndex: 3,
      title: 'Core Compute & Storage: EC2, EBS, and S3',
      summary: 'Provision resizable Linux servers with EC2 and IMDSv2, attach persistent encrypted EBS gp3 block storage, and architect durable S3 object storage.',
      durationMinutes: 55,
      skills: ['AWS', 'Linux'],
      introduction:
        'Almost every production platform relies on three foundational AWS primitives: virtual servers (EC2), durable block disks attached to those servers (EBS), and infinitely scalable HTTP object storage (S3). Knowing when to choose each—and how to configure them safely—is essential DevOps literacy.',
      definition:
        'Amazon EC2 provides resizable virtual compute instances; Amazon EBS provides network-attached persistent block volumes locked to a single Availability Zone; Amazon S3 provides highly durable (11 nines) object storage accessed over HTTPS REST APIs.',
      whyNeeded:
        'Instance store disks vanish when an EC2 instance stops, whereas EBS preserves databases and OS state across reboots and snapshots. Neither is suitable for globally shared static assets, logs, or multi-terabyte backups—where S3 delivers cheaper, serverless, multi-AZ durability without managing disks.',
      howItWorksInternally:
        'Modern EC2 instances run on the **AWS Nitro System**, which offloads networking, storage, and security hardware functions to dedicated ASIC cards so nearly 100% of CPU and RAM go to your Linux VM. At boot, EC2 runs `cloud-init`, reading your **User Data** script (typically bash) to install packages and configure services. For metadata (instance ID, AZ, temporary IAM role credentials), instances query link-local address `169.254.169.254`. Always enforce **IMDSv2**, which requires a session token obtained via an HTTP `PUT` request—defeating Server-Side Request Forgery (SSRF) credential theft attacks.\n\nEBS volumes are replicated automatically across multiple storage servers *within a single AZ* (not across AZs). **gp3** (the modern default) decouples capacity from performance, giving a baseline 3,000 IOPS and 125 MB/s throughput at ~20% lower cost than legacy gp2. S3 stores immutable objects (key + binary data + metadata) replicated synchronously across at least 3 AZs in a Region.',
      architecture:
        'An EC2 instance attaches an EBS root volume (`/dev/xvda` or `/dev/nvme0n1p1`) plus optional data volumes mounted at `/data`. Automated snapshots copy incremental changed blocks from EBS to S3 behind the scenes (making snapshots Regional and portable to other AZs!). Application logs, uploads, and tar backups push directly over HTTPS to an S3 bucket equipped with Versioning, Encryption (SSE-S3/KMS), Block Public Access, and Lifecycle policies transitioning old data to Standard-IA or Glacier.',
      components: [
        { name: 'AMI (Amazon Machine Image)', role: 'Immutable template containing the OS, root volume snapshot, architecture (x86_64/arm64), and launch permissions.' },
        { name: 'EC2 Instance Family', role: 'Sizing category: `t3`/`t2` (burstable), `m7i` (general), `c7i` (compute), `r7i` (memory), `g5` (GPU).' },
        { name: 'User Data & cloud-init', role: 'Bootstrap script executed once on first boot as root; logs written to `/var/log/cloud-init-output.log`.' },
        { name: 'EBS gp3 Volume', role: 'Persistent AZ-scoped block device; supports online resize, encryption at rest (KMS), and incremental snapshots.' },
        { name: 'S3 Bucket & Storage Classes', role: 'Standard (hot), Intelligent-Tiering (unknown patterns), Standard-IA (infrequent), Glacier Instant/Deep Archive (cold).' },
        { name: 'S3 Lifecycle & Versioning', role: 'Protects against accidental overwrite/deletion and automates expiring old versions to cut storage bills.' },
      ],
      realWorldUseCases: [
        'Running Nginx/Node.js/Python web servers on Amazon Linux 2023 or Ubuntu 24.04 EC2 instances bootstrapped via User Data.',
        'Hosting PostgreSQL data files on a separate encrypted `gp3` EBS volume with scheduled snapshots via AWS Data Lifecycle Manager.',
        'Storing centralized application backups, CI/CD build artifacts, and static React/Vite frontends in S3.',
        'Archiving compliance audit logs from S3 Standard to Glacier Deep Archive after 90 days to reduce storage cost by >90%.',
      ],
      detailedExplanation:
        'A critical cost and architecture difference: **Stopping** an EC2 instance halts hourly compute charges and releases the ephemeral public IP (unless using an Elastic IP), **but you still pay for attached EBS volumes and any Elastic IP!** **Terminating** destroys the instance and deletes volumes marked `DeleteOnTermination: true`, stopping compute charges—though unattached data volumes marked `false` continue billing silently until deleted.\n\nFor EBS resizing in Linux: growing a volume in AWS Console/CLI only expands the virtual disk; inside Ubuntu/AL2023 you must still run `growpart` (if partitioned) and `resize2fs` (ext4) or `xfs_growfs` (XFS). For S3, remember bucket names are **globally unique across all AWS accounts** and DNS-compliant (lowercase, digits, hyphens). Never disable Block Public Access just to serve web assets—keep the bucket private and put CloudFront in front with Origin Access Control (OAC).',
      practicalImplementation:
        'In our lab, you will launch a Free-Tier-eligible `t3.micro` (or `t2.micro` if `t3.micro` is excluded in your Region) Ubuntu 24.04 instance with IMDSv2 enforced (`--metadata-options HttpTokens=required`), attach a 2 GB encrypted `gp3` data volume, format it as `ext4`, mount it persistently via `/etc/fstab` using UUID (not device name, since NVMe order can shift!), and upload timestamped Nginx logs to a locked-down S3 bucket.',
      commands: [
        {
          command: 'aws ec2 describe-instances --filters "Name=instance-state-name,Values=running" --query "Reservations[].Instances[].{ID:InstanceId,Type:InstanceType,AZ:Placement.AvailabilityZone,PublicIP:PublicIpAddress,Name:Tags[?Key==\`Name\`]|[0].Value}" --output table',
          description: 'List all currently running EC2 instances with ID, type, AZ, public IP, and Name tag.',
          explanation: 'Filters out terminated instances so you can audit running compute and catch forgotten billable servers.',
          expectedOutput: '--------------------------------------------------------------------\n|                        DescribeInstances                         |\n+------------+---------------------+---------------+---------------+\n|     AZ     |         ID          |     Name      |   PublicIP    |\n+------------+---------------------+---------------+---------------+\n| us-east-1a | i-0abc123def4567890 | day04-web-01  | 54.123.45.67  |\n+------------+---------------------+---------------+---------------+',
        },
        {
          command: 'lsblk && sudo mkfs -t ext4 /dev/nvme1n1 && sudo mkdir -p /data && sudo mount /dev/nvme1n1 /data',
          description: 'Inspect attached NVMe EBS volumes, format a raw data disk as ext4, and mount it at /data.',
          explanation: 'Nitro-based EC2 instances expose EBS volumes as `/dev/nvme*` devices. Format ONLY an empty new volume—formatting a disk with data erases it.',
          expectedOutput: 'NAME        MAJ:MIN RM SIZE RO TYPE MOUNTPOINTS\nnvme0n1     259:0    0   8G  0 disk\n└─nvme0n1p1 259:1    0   8G  0 part /\nnvme1n1     259:2    0   2G  0 disk /data',
        },
        {
          command: 'aws s3 mb s3://devops-day04-demo-123456789012 --region us-east-1 && aws s3api put-public-access-block --bucket devops-day04-demo-123456789012 --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true',
          description: 'Create an S3 bucket and explicitly enable all four Block Public Access safeguards.',
          explanation: '`aws s3 mb` creates the bucket; `put-public-access-block` guarantees no ACL or policy can accidentally expose data publicly.',
          expectedOutput: 'make_bucket: devops-day04-demo-123456789012',
        },
      ],
      configurationExamples: [
        {
          title: 'S3 Lifecycle Rule JSON (Expire Noncurrent Versions & Transition)',
          filename: 's3-lifecycle.json',
          language: 'json',
          code: `{
  "Rules": [
    {
      "ID": "ArchiveAndCleanupLogs",
      "Status": "Enabled",
      "Filter": { "Prefix": "ec2-logs/" },
      "Transitions": [
        { "Days": 30, "StorageClass": "STANDARD_IA" },
        { "Days": 90, "StorageClass": "GLACIER_IR" }
      ],
      "Expiration": { "Days": 365 },
      "NoncurrentVersionExpiration": { "NoncurrentDays": 30 }
    }
  ]
}`,
          explanation: 'Automatically moves logs to cheaper storage classes at 30 and 90 days, expires current objects after 1 year, and removes overwritten versions after 30 days.',
        },
      ],
      commonErrors: [
        {
          error: 'BucketAlreadyExists or BucketAlreadyOwnedByYou',
          cause: 'S3 bucket names are globally unique across every AWS customer worldwide.',
          fix: 'Append your AWS account ID or random suffix (e.g., `devops-day04-<account-id>-<random>`).',
        },
        {
          error: 'EC2 instance fails to boot into SSH after editing /etc/fstab',
          cause: 'Wrong device name or typo in `/etc/fstab` without `nofail` caused systemd to drop into emergency mode.',
          fix: 'Always use `blkid` UUIDs and include `defaults,nofail 0 2` in `/etc/fstab`; test with `sudo mount -a` before rebooting.',
        },
        {
          error: 'Cannot attach EBS volume to EC2 instance (InvalidVolume.ZoneMismatch)',
          cause: 'EBS volume and EC2 instance are in different Availability Zones.',
          fix: 'Take a snapshot of the EBS volume, then create a new EBS volume from that snapshot inside the instance\'s AZ.',
        },
      ],
      troubleshooting: [
        'Inspect User Data failures on the instance by reading `/var/log/cloud-init-output.log`.',
        'If an instance appears "Running" but 1/2 Status Checks fail (Instance Status Check), check System Log / Screenshot in EC2 Console for kernel panic or disk mount errors.',
        'If an S3 upload hangs or returns AccessDenied, check both the IAM identity policy, bucket policy, VPC Endpoint policy, and active Region.',
      ],
      securityBestPractices: [
        'Enforce IMDSv2 (`HttpTokens=required`) on all EC2 instances to block SSRF credential theft.',
        'Enable EBS default encryption per Region so every new volume and snapshot is automatically encrypted with KMS.',
        'Turn on S3 Block Public Access at the *account level* (not just individual buckets) unless public hosting is intentionally required.',
        'Enable S3 Versioning on critical buckets to protect against accidental deletes and overwrites.',
      ],
      awsExamples: {
        title: 'EC2 + EBS gp3 + S3',
        description: 'Classic stateful Linux compute paired with encrypted block storage and durable object backups.',
        example: '`aws ec2 create-snapshot --volume-id vol-0123456789abcdef0 --description "Pre-upgrade backup"`',
      },
      azureEquivalents: {
        title: 'Azure VMs + Managed Disks + Blob Storage',
        description: 'Azure Virtual Machines map to EC2, Managed Disks (Premium SSD v2 / Standard SSD) map to EBS, and Azure Blob Storage maps to S3.',
        example: 'S3 Storage Classes (Standard, IA, Glacier) map closely to Azure Blob Access Tiers (Hot, Cool, Cold, Archive).',
      },
      interviewQuestions: [
        {
          question: 'What is the difference between EBS and S3, and when would you pick each?',
          answer: 'EBS is AZ-scoped block storage mounted as a filesystem (`/dev/nvme1n1`) for low-latency random read/write workloads like databases and OS root disks. S3 is Region-scoped object storage accessed via HTTP APIs with 11 nines of durability, ideal for static assets, logs, data lakes, and backups.',
        },
        {
          question: 'Why is IMDSv2 recommended over IMDSv1 on EC2 instances?',
          answer: 'IMDSv1 accepts simple unauthenticated HTTP GET requests to `169.254.169.254`, making temporary IAM credentials vulnerable to SSRF flaws and open proxies. IMDSv2 enforces session-oriented PUT requests with a custom header (`X-aws-ec2-metadata-token-ttl-seconds`) and hop limit enforcement.',
        },
      ],
      practicalAssignment: {
        title: 'Design an EC2 Storage & Backup Plan',
        objective: 'Create a cost-aware storage plan mixing EBS gp3 and S3 lifecycle rules.',
        steps: [
          'Document root volume size, data volume size, IOPS, encryption setting, and snapshot frequency for a small web/DB server.',
          'Write an S3 lifecycle JSON file transitioning backups to `STANDARD_IA` after 30 days and expiring after 180 days.',
          'Calculate approximate monthly cost for 20 GB gp3 + 10 GB S3 Standard using AWS Pricing principles.',
        ],
        deliverable: 'Storage sizing table + validated `s3-lifecycle.json`.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day04-l4',
      dayNumber: 4,
      orderIndex: 4,
      title: 'Security Groups, Key Pairs, SSH Hardening & AWS CLI v2',
      summary: 'Lock down inbound/outbound instance traffic with stateful Security Groups, manage SSH key pairs safely in WSL2, and master AWS CLI v2 automation.',
      durationMinutes: 45,
      skills: ['AWS', 'Linux', 'Networking', 'DevSecOps'],
      introduction:
        'A freshly launched EC2 server is unreachable until you configure two things correctly: network access rules (Security Groups) and cryptographic authentication (SSH Key Pairs). Pairing those skills with AWS CLI v2 transforms you from a Console clicker into an automation-ready DevOps engineer.',
      definition:
        'Security Groups are stateful virtual firewalls attached to EC2 Elastic Network Interfaces (ENIs). SSH Key Pairs use asymmetric cryptography (public key stored on EC2, private `.pem` key kept on your workstation). AWS CLI v2 is the unified command-line tool for automating AWS API calls.',
      whyNeeded:
        'Opening port 22 (`0.0.0.0/0`) invites thousands of automated brute-force bots within minutes. Static passwords are weak and non-auditable. Clicking through the AWS Console is slow, error-prone, and impossible to put into Git or CI/CD—making AWS CLI v2 indispensable.',
      howItWorksInternally:
        'Because Security Groups are **stateful**, if you allow inbound TCP port 80 from `0.0.0.0/0`, the return HTTP response packets are *automatically* permitted outbound regardless of outbound rules. Security Groups contain **allow rules only** (you cannot add an explicit Deny rule—use NACLs for explicit denies). Furthermore, Security Groups evaluate **all** attached rules together as a union.\n\nWhen connecting via SSH (`ssh -i key.pem ubuntu@<ip>`), the OpenSSH client checks permissions on the private key and refuses to use it if readable by group or others (`0644` fails with `UNPROTECTED PRIVATE KEY FILE`; fix with `chmod 400`). In Windows + WSL2, files stored under `/mnt/c/...` report `0777` permissions unless WSL metadata is enabled—so always store `.pem` keys inside your Linux home directory (`~/.ssh/`), never on the Windows Desktop or Downloads folder!',
      architecture:
        'An AWS CLI v2 installation inside Ubuntu WSL2 stores credentials in `~/.aws/credentials` (chmod `600`) and non-secret defaults in `~/.aws/config`. Commands sign requests with AWS Signature Version 4 (SigV4) over HTTPS directly to `https://<service>.<region>.amazonaws.com`. SSH connects directly to the EC2 ENI over TCP/22 (or better yet, AWS Systems Manager Session Manager removes port 22 completely in production).',
      components: [
        { name: 'Security Group (SG)', role: 'Stateful, allow-only ENI-level firewall supporting CIDR ranges and SG-to-SG references.' },
        { name: 'SSH Key Pair (ed25519 / RSA)', role: 'Public key injected into `~/.ssh/authorized_keys` by cloud-init; private key stays solely in WSL2 `~/.ssh/`.' },
        { name: '~/.ssh/config', role: 'Local SSH alias file avoiding repetitive `-i`, username, and IP arguments.' },
        { name: 'AWS CLI v2', role: 'Self-contained binary supporting named profiles, SSO (`aws sso login`), pagers, and `--query` JMESPath filtering.' },
        { name: 'SSM Session Manager', role: 'Production alternative to SSH that grants shell access over outbound HTTPS with zero open inbound ports and full audit logs.' },
      ],
      realWorldUseCases: [
        'Chaining Security Groups in a 3-tier app: ALB SG allows 443 from `0.0.0.0/0`, App SG allows 8080 *only from ALB SG*, DB SG allows 5432 *only from App SG*.',
        'Restricting bastion/lab SSH ingress to `<your-public-ip>/32` instead of `0.0.0.0/0`.',
        'Scripting nightly inventory reports across multiple accounts using AWS CLI named profiles (`--profile dev`, `--profile prod`) and JMESPath.',
        'Replacing exposed SSH keys on production EC2 instances with AWS Systems Manager Session Manager.',
      ],
      detailedExplanation:
        'Notice the difference between `/32` and `/0`: `203.0.113.45/32` means *exactly your single IP address*; `0.0.0.0/0` means *the entire IPv4 Internet*. On Ubuntu/WSL2, grab your current public IPv4 with `curl -s https://checkip.amazonaws.com` and append `/32` for your SSH rule.\n\nAlso remember AWS CLI v2 defaults to paging long output through `less`. Disable paging in scripts with `--no-cli-pager` or export `AWS_PAGER=""` in `~/.bashrc`. Always pick `ed25519` over legacy RSA 2048 when creating new SSH keys where supported—they are shorter, faster, and cryptographically stronger.',
      practicalImplementation:
        'Install AWS CLI v2 natively inside Ubuntu WSL2 (NOT the Windows `.msi` version accessed from WSL2—native Linux CLI avoids path mismatches). Store your `.pem` key in `~/.ssh/day04-lab-key.pem` with `chmod 400`, configure an SSH host alias in `~/.ssh/config`, and create a dedicated named profile (`--profile devops-lab`).',
      commands: [
        {
          command: 'curl -s "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o /tmp/awscliv2.zip && unzip -q /tmp/awscliv2.zip -d /tmp && sudo /tmp/aws/install --update && aws --version',
          description: 'Install or update AWS CLI v2 cleanly inside Ubuntu WSL2.',
          explanation: 'Downloads the official Linux x86_64 bundle, extracts it, installs to `/usr/local/aws-cli`, and verifies version output.',
          expectedOutput: 'aws-cli/2.x.x Python/3.x Linux/5.15.x-microsoft-standard-WSL2 exe/x86_64.ubuntu.24',
        },
        {
          command: 'MY_IP=$(curl -s https://checkip.amazonaws.com) && aws ec2 authorize-security-group-ingress --group-id sg-0123456789abcdef0 --protocol tcp --port 22 --cidr "${MY_IP}/32"',
          description: 'Allow inbound SSH strictly from your current workstation public IP.',
          explanation: 'Queries AWS\'s lightweight IP echo endpoint and creates a tightly scoped `/32` ingress rule.',
          expectedOutput: '{\n    "Return": true,\n    "SecurityGroupRules": [ { "FromPort": 22, "ToPort": 22, "CidrIpv4": "203.0.113.45/32" } ]\n}',
        },
        {
          command: 'chmod 400 ~/.ssh/day04-lab-key.pem && ssh -i ~/.ssh/day04-lab-key.pem ubuntu@54.123.45.67 "uname -a && uptime"',
          description: 'Lock down private key permissions and verify non-interactive SSH connectivity.',
          explanation: '`chmod 400` sets owner read-only permission required by OpenSSH. Running a remote command proves authentication and connectivity in one shot.',
          expectedOutput: 'Linux ip-172-31-18-42 6.8.0-aws #... x86_64 GNU/Linux\n 16:04:12 up 4 min,  0 users,  load average: 0.02, 0.03, 0.01',
        },
      ],
      configurationExamples: [
        {
          title: 'WSL2 ~/.ssh/config Alias for EC2',
          filename: '~/.ssh/config',
          language: 'ini',
          code: `Host day04-ec2
    HostName 54.123.45.67
    User ubuntu
    IdentityFile ~/.ssh/day04-lab-key.pem
    IdentitiesOnly yes
    ServerAliveInterval 60
    ServerAliveCountMax 3`,
          explanation: 'Lets you connect simply with `ssh day04-ec2`, keeps idle connections alive, and prevents OpenSSH from offering unrelated keys (`IdentitiesOnly yes`).',
        },
        {
          title: 'AWS CLI Config Profile (~/.aws/config)',
          filename: '~/.aws/config',
          language: 'ini',
          code: `[default]
region = us-east-1
output = json
cli_pager =

[profile devops-lab]
region = ap-south-1
output = table
cli_pager =`,
          explanation: 'Separates default and lab Regions/outputs cleanly and disables interactive `less` paging (`cli_pager =`).',
        },
      ],
      commonErrors: [
        {
          error: 'Permissions 0777 for \'/mnt/c/Users/.../key.pem\' are too open',
          cause: 'Windows NTFS filesystem mounted in WSL2 ignores standard `chmod` by default.',
          fix: 'Copy the key into Linux filesystem: `cp /mnt/c/Users/<you>/Downloads/key.pem ~/.ssh/ && chmod 400 ~/.ssh/key.pem`.',
        },
        {
          error: 'ssh: connect to host <ip> port 22: Connection timed out',
          cause: 'Security Group does not allow port 22 from your current public IP (ISP IP changed), or subnet has no Internet Gateway route.',
          fix: 'Check `curl -s https://checkip.amazonaws.com` and update the SG inbound rule for port 22.',
        },
        {
          error: 'Permission denied (publickey)',
          cause: 'Wrong SSH username (`ec2-user` for Amazon Linux vs `ubuntu` for Ubuntu vs `admin` for Debian) or mismatched key pair.',
          fix: 'Verify the AMI default username and retry with `ssh -v` to inspect which key OpenSSH offers.',
        },
      ],
      troubleshooting: [
        'Use `ssh -vvv -i ~/.ssh/key.pem ubuntu@<ip>` to see exact handshake failure (timeout vs auth rejection).',
        'Use `aws ec2 describe-security-groups --group-ids <sg-id>` to confirm effective inbound rules.',
        'If your home/office Wi-Fi rotates public IPs, update the `/32` rule via CLI whenever SSH suddenly times out.',
      ],
      securityBestPractices: [
        'Never leave port 22 open to `0.0.0.0/0`—scope to your `/32` IP or switch to AWS SSM Session Manager.',
        'Never commit `.pem` files or `~/.aws/credentials` to Git; add `*.pem` and `.aws/` to your global `.gitignore`.',
        'Delete old SSH key pairs from EC2 and `~/.ssh/` once rotated or after tearing down a lab.',
        'Prefer referencing another Security Group ID instead of broad CIDR ranges inside VPC tiers.',
      ],
      awsExamples: {
        title: 'AWS Security Groups + SSM',
        description: 'Stateful ENI firewall combined with agent-based keyless shell access via Systems Manager.',
        example: '`aws ssm start-session --target i-0abc123def4567890`',
      },
      azureEquivalents: {
        title: 'Azure NSG + Azure Bastion / az CLI',
        description: 'Network Security Groups (NSGs) provide subnet/NIC firewall rules (supporting both Allow AND Deny with numeric priorities). Azure Bastion replaces jump boxes/public SSH.',
        example: '`az network nsg rule create --nsg-name nsg-web --name AllowMySSH --priority 100 --destination-port-ranges 22 --source-address-prefixes <my-ip>/32 --access Allow`',
      },
      interviewQuestions: [
        {
          question: 'Why does SSH say "Connection timed out" vs "Permission denied (publickey)"?',
          answer: '`Connection timed out` is a network/firewall problem—packets never received a response (Security Group, NACL, missing IGW route, or wrong IP). `Permission denied (publickey)` proves network connectivity succeeded and sshd responded, but the username or private key did not match `authorized_keys`.',
        },
        {
          question: 'What does it mean that AWS Security Groups are stateful?',
          answer: 'When a Security Group permits an inbound connection (e.g., TCP 80), return traffic for that tracked connection is automatically permitted outbound even if no matching outbound rule exists—and vice versa for outbound-initiated requests.',
        },
      ],
      practicalAssignment: {
        title: 'Install AWS CLI v2 & Hardened SSH Workflow',
        objective: 'Prepare your WSL2 workstation for safe cloud automation.',
        steps: [
          'Install AWS CLI v2 inside Ubuntu WSL2 and verify `aws --version`.',
          'Configure `~/.aws/config` with `cli_pager =` and your default Region.',
          'Create `~/.ssh/config` template with `IdentitiesOnly yes` and verify `chmod 700 ~/.ssh && chmod 600 ~/.ssh/config`.',
        ],
        deliverable: 'Terminal screenshot or output showing `aws --version`, `aws configure list`, and hardened `~/.ssh` permissions.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day04-l5',
      dayNumber: 4,
      orderIndex: 5,
      title: 'AWS Billing, Free Tier Guardrails & Cost Management',
      summary: 'Prevent surprise cloud bills with AWS Budgets, Cost Explorer, Cost Allocation Tags, Free Tier alerts, and CloudWatch billing alarms.',
      durationMinutes: 35,
      skills: ['AWS', 'Monitoring'],
      introduction:
        'Cloud computing shifts IT spending from upfront capital expense (CapEx) to variable pay-as-you-go operational expense (OpEx). That flexibility is incredible—until a forgotten NAT Gateway, oversized GPU instance, or unattached EBS volume quietly racks up hundreds of dollars overnight.',
      definition:
        'AWS Billing and Cost Management is the suite of monitoring, alerting, tagging, and forecasting services—including AWS Budgets, Cost Explorer, Billing Alarms, and the Free Tier Dashboard—that gives teams visibility and financial control over cloud spend.',
      whyNeeded:
        'AWS bills accrue continuously by the second or hour. You cannot set a hard built-in "auto-shutdown spending cap" in a standalone account by default—so proactive automated alerts are mandatory BEFORE you launch your very first resource.',
      howItWorksInternally:
        'AWS emits aggregated billing metrics (`AWS/Billing` -> `EstimatedCharges`) roughly every 4–6 hours exclusively in the **`us-east-1` (N. Virginia)** Region, regardless of where your resources run. CloudWatch Alarms watch that metric and fire an SNS email/Slack notification once breached. **AWS Budgets** is richer: it monitors actual spend, *forecasted* spend, Free Tier usage percentages (e.g., alerting at 80% of 750 EC2 hours), and can even trigger automated IAM/SSM budget actions to stop instances at threshold breaches. **Cost Explorer** aggregates hourly/daily spend data across services, Regions, instance types, and **Cost Allocation Tags** (like `Project`, `Environment`, `Owner`).',
      architecture:
        'A healthy beginner/learner FinOps baseline uses four layers: (1) AWS Free Tier Usage Alerts (automatic email at 85% of Free Tier limits), (2) AWS Budgets ($1.00 Zero-Spend/Micro alert + $5.00 Monthly Forecasted alert), (3) CloudWatch EstimatedCharges alarm in `us-east-1` routed to SNS email, and (4) consistent resource tagging + daily teardown verification.',
      components: [
        { name: 'AWS Budgets', role: 'Tracks actual/forecasted spend and Free Tier limits; sends email/SNS alerts and supports automated Budget Actions.' },
        { name: 'Cost Explorer', role: 'Interactive visual dashboard and API (`aws ce`) for slicing spend by service, Region, usage type, and tags.' },
        { name: 'CloudWatch Billing Alarm', role: 'Watches `AWS/Billing` `EstimatedCharges` metric (only in `us-east-1`) and triggers SNS notifications.' },
        { name: 'Cost Allocation Tags', role: 'Key/value labels (`Environment=lab`, `Project=devops-academy`) activated in Billing to attribute spend per project.' },
        { name: 'AWS Free Tier Tracker', role: 'Shows exact consumption against 12-month, Always Free, and short-term trial quotas.' },
      ],
      realWorldUseCases: [
        'Configuring a Zero-Spend Budget on every sandbox account so a developer accidentally running `terraform apply` on an expensive RDS instance triggers an email immediately.',
        'Tagging every Kubernetes node and S3 bucket with `Team=payments` and `Env=staging` so Finance can generate monthly showback reports in Cost Explorer.',
        'Catching "zombie infrastructure": unattached gp3 volumes, idle Elastic IPs, forgotten ALB/NAT Gateways, and old EBS snapshots.',
        'Right-sizing over-provisioned EC2 instances using AWS Compute Optimizer once CloudWatch reveals <10% CPU utilization.',
      ],
      detailedExplanation:
        'Know the **Top 5 Surprise Bill Traps** for AWS beginners:\n1. **NAT Gateway**: ~$0.045/hr (~$32.40/month) + $0.045/GB processed—even with zero traffic.\n2. **Public IPv4 Addresses & Idle Elastic IPs**: Since Feb 2024, AWS charges **$0.005/hr (~$3.60/month)** per public IPv4 address. Free Tier covers 750 hours/month of in-use public IPv4 on EC2, *not* unattached Elastic IPs.\n3. **Forgotten Load Balancers (ALB/NLB)**: ~$0.0225/hr (~$16/month) base fee even with 0 requests.\n4. **Non-Free-Tier Instance Types**: Launching `t3.medium`, `m5.large`, or RDS `db.m5.large` instead of `t2.micro`/`t3.micro`/`db.t3.micro`.\n5. **EBS Volumes & Snapshots**: Stopping an EC2 instance does NOT stop billing for attached EBS volumes or old snapshots.\n\nRemember: Free Tier EC2 gives **750 total hours/month** across qualifying instances—one `t3.micro` running 24/7 uses ~720 hours (free), whereas *two* running 24/7 uses 1,440 hours (billed for 690 hours!).',
      practicalImplementation:
        'Enable "Receive Billing Alerts" in Billing Preferences (required once per account so CloudWatch `EstimatedCharges` populates), enable "Receive Free Tier Usage Alerts", create a `$1.00` monthly AWS Budget (plus a Zero-Spend Budget template), and verify every lab resource includes `Project=DevOpsAcademy` and `Day=04` tags for quick teardown checks.',
      commands: [
        {
          command: 'aws ce get-cost-and-usage --time-period Start=2026-12-01,End=2026-12-25 --granularity MONTHLY --metrics "UnblendedCost" --group-by Type=DIMENSION,Key=SERVICE',
          description: 'Query current month-to-date AWS spend broken down by service via Cost Explorer API.',
          explanation: 'Note: Cost Explorer API calls cost $0.01 per request—use sparingly in scripts, or view free graphs in the Console.',
          expectedOutput: '{\n  "ResultsByTime": [{\n    "Groups": [{ "Keys": ["Amazon Elastic Compute Cloud - Compute"], "Metrics": { "UnblendedCost": { "Amount": "0.00", "Unit": "USD" } } }]\n  }]\n}',
        },
        {
          command: 'aws ec2 describe-addresses --query "Addresses[].{PublicIP:PublicIp,AllocID:AllocationId,Instance:InstanceId}" --output table',
          description: 'Audit all Elastic IP addresses to catch idle unattached IPv4 charges.',
          explanation: 'Any row where `Instance` is `None` is costing you $0.005/hr right now—release it immediately with `aws ec2 release-address`.',
          expectedOutput: '--------------------------------------------------\n|                DescribeAddresses               |\n+----------------+------------------+------------+\n|    AllocID     |     Instance     |  PublicIP  |\n+----------------+------------------+------------+\n(empty table = zero idle Elastic IPs)',
        },
        {
          command: 'aws ec2 describe-volumes --filters Name=status,Values=available --query "Volumes[].{ID:VolumeId,SizeGB:Size,AZ:AvailabilityZone}" --output table',
          description: 'Find orphaned unattached EBS volumes still incurring storage charges.',
          explanation: 'EBS volumes in status `available` are detached from all instances yet bill every hour until deleted.',
          expectedOutput: '----------------------------------------\n|           DescribeVolumes            |\n+------------+--------+----------------+\n|     AZ     |   ID   |     SizeGB     |\n+------------+--------+----------------+\n(empty table = zero orphaned volumes)',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS Budget CLI Definition ($5 Monthly Cap Alert)',
          filename: 'budget-5usd.json',
          language: 'json',
          code: `{
  "BudgetName": "DevOpsAcademy-Monthly-5USD",
  "BudgetLimit": { "Amount": "5.00", "Unit": "USD" },
  "TimeUnit": "MONTHLY",
  "BudgetType": "COST",
  "CostTypes": { "IncludeTax": true, "IncludeCredit": false }
}`,
          explanation: 'Set `IncludeCredit: false` if you want alerts before credits mask runaway usage.',
        },
      ],
      commonErrors: [
        {
          error: 'No AWS/Billing metrics appear in CloudWatch Console',
          cause: 'Wrong Region selected or "Receive Billing Alerts" checkbox is unchecked in Billing Preferences.',
          fix: 'Switch CloudWatch Region to `us-east-1` AND enable Billing Alerts in Billing and Cost Management > Billing Preferences.',
        },
        {
          error: 'Unexpected $3.60/month charge despite running only Free Tier services',
          cause: 'Unattached Elastic IP or public IPv4 usage exceeding the 750 hrs/month Free Tier allowance.',
          fix: 'Run `aws ec2 describe-addresses` and release any unused Elastic IP; check VPC Public IP Insights.',
        },
      ],
      troubleshooting: [
        'If a charge appears unexpectedly, open **Bills** > expand the specific **Service** > expand the **Region** to locate the exact billable resource.',
        'Check **Resource Groups & Tag Editor** globally across all Regions—many leftover resources hide in `us-east-1` or `us-west-2`.',
        'If you accidentally incur an unintentional first-time beginner charge after cleaning up immediately, contact AWS Support (Billing queue)—AWS often grants a one-time courtesy waiver.',
      ],
      securityBestPractices: [
        'Grant IAM users least-privilege Billing access (`Billing` job function) rather than sharing root credentials to check invoices.',
        'Configure Budgets with both actual (80%, 100%) and forecasted (100%) thresholds so spikes are caught mid-month.',
        'Always pair automated teardown scripts with post-cleanup verification queries checking EC2, EBS, EIP, NAT, and ALB.',
      ],
      awsExamples: {
        title: 'AWS Budgets + CloudWatch Billing Alarm',
        description: 'Automated FinOps alert layers protecting sandbox and production AWS accounts.',
        example: '`aws budgets create-budget --account-id 123456789012 --budget file://budget-5usd.json --notifications-with-subscribers file://notifications.json`',
      },
      azureEquivalents: {
        title: 'Microsoft Cost Management + Billing Budgets',
        description: 'Azure Budgets, Cost Analysis, and Azure Advisor cost recommendations mirror AWS Budgets, Cost Explorer, and Compute Optimizer.',
        example: '`az consumption budget create --budget-name dev-5usd --amount 5 --time-grain Monthly --category Cost`',
      },
      interviewQuestions: [
        {
          question: 'You stopped your EC2 instance after finishing work, but your AWS bill keeps growing. What are the most likely causes?',
          answer: 'Attached EBS volumes remain billed while an instance is stopped, any allocated Elastic IP incurs $0.005/hr when detached or not covered by Free Tier, EBS snapshots bill incrementally, and other resources like NAT Gateways (~$0.045/hr), ALBs, or RDS instances may still be active in the same or another Region.',
        },
        {
          question: 'Which Region must you use to create a CloudWatch Billing Alarm, and why?',
          answer: '`us-east-1` (N. Virginia). AWS publishes account-wide `AWS/Billing` (`EstimatedCharges`) metrics exclusively to `us-east-1`, regardless of which Regions host your actual infrastructure.',
        },
      ],
      practicalAssignment: {
        title: 'Activate Your FinOps Safety Net',
        objective: 'Protect your AWS account with budgets and resource audit checks before running labs.',
        steps: [
          'Enable Free Tier Usage Alerts and CloudWatch Billing Alerts in AWS Billing Preferences.',
          'Create a $1.00 monthly Budget (Zero-Spend or custom $1–$5 budget) emailing your primary inbox.',
          'Run the orphaned EBS volume and Elastic IP audit commands and confirm both return empty.',
        ],
        deliverable: 'Confirmation screenshot of active Budget + clean audit outputs.',
        estimatedMinutes: 15,
      },
    },
  ],
  lab: {
    id: 'day04-lab',
    dayNumber: 4,
    title: 'Launch, Harden & Verify an EC2 Linux Server from WSL2',
    objective: 'Using Windows 10/11 + Ubuntu WSL2 + AWS CLI v2, create a least-privilege Security Group, key pair, S3 backup bucket, and Free-Tier Ubuntu EC2 instance running Nginx with an attached encrypted EBS gp3 volume—then cleanly destroy every resource.',
    environmentNote: 'Runs in Ubuntu WSL2 (terminal inside VS Code on Windows 10/11, 16GB RAM host) controlling a Free-Tier AWS account in `us-east-1`. Estimated time: 55 minutes. Keep total active time under 2 hours and execute Step 8 teardown immediately afterward.',
    prerequisites: [
      'AWS Free Tier account with Root MFA enabled and a $1–$5 AWS Budget alert active.',
      'IAM User with programmatic access (never root keys) configured in WSL2 via `aws configure`.',
      'Ubuntu WSL2 + VS Code + AWS CLI v2 + `jq` + OpenSSH client installed.',
      'Confirmed default Region `us-east-1` (or swap consistently to your preferred Free-Tier Region).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Verify AWS Identity, Region & Clean Starting State',
        instruction: 'Open Ubuntu WSL2 inside VS Code and confirm you are authenticated as an IAM user (not root) and define reusable shell variables.',
        command: `aws sts get-caller-identity
export AWS_REGION=us-east-1
export ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
export BUCKET_NAME="devops-day04-lab-\${ACCOUNT_ID}"
export MY_IP=$(curl -s https://checkip.amazonaws.com)
echo "Region=$AWS_REGION Account=$ACCOUNT_ID MyIP=$MY_IP Bucket=$BUCKET_NAME"`,
        expectedOutput: `Region=us-east-1 Account=123456789012 MyIP=203.0.113.45 Bucket=devops-day04-lab-123456789012`,
        explanation: 'Setting shell variables avoids copy-paste typos across commands and dynamically binds your unique AWS Account ID and current public IP.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Create SSH Key Pair Stored Safely Inside WSL2 ~/.ssh/',
        instruction: 'Generate an AWS EC2 key pair directly into your Linux home folder (never `/mnt/c/...`) and enforce strict `0400` permissions.',
        command: `mkdir -p ~/.ssh && chmod 700 ~/.ssh
aws ec2 create-key-pair --key-name day04-lab-key --key-type ed25519 --query "KeyMaterial" --output text > ~/.ssh/day04-lab-key.pem
chmod 400 ~/.ssh/day04-lab-key.pem
ls -l ~/.ssh/day04-lab-key.pem`,
        expectedOutput: `-r-------- 1 user user 411 Dec 25 16:00 /home/user/.ssh/day04-lab-key.pem`,
        explanation: 'Modern `ed25519` keys are fast, compact, and secure. Storing inside `~/.ssh/` avoids WSL NTFS permission failures.',
        environment: 'AWS',
      },
      {
        stepNumber: 3,
        title: 'Create a Hardened Security Group (SSH from Your IP Only + HTTP)',
        instruction: 'Look up your default VPC ID, create a Security Group, and add minimal inbound rules for port 22 (`/32` only) and port 80.',
        command: `export VPC_ID=$(aws ec2 describe-vpcs --filters Name=isDefault,Values=true --query "Vpcs[0].VpcId" --output text)
export SG_ID=$(aws ec2 create-security-group --group-name day04-web-sg --description "Day 04 hardened web SG" --vpc-id "$VPC_ID" --query "GroupId" --output text)
aws ec2 authorize-security-group-ingress --group-id "$SG_ID" --protocol tcp --port 22 --cidr "\${MY_IP}/32"
aws ec2 authorize-security-group-ingress --group-id "$SG_ID" --protocol tcp --port 80 --cidr 0.0.0.0/0
echo "Created SG_ID=$SG_ID in VPC_ID=$VPC_ID"`,
        expectedOutput: `Created SG_ID=sg-0abc123def4567890 in VPC_ID=vpc-0123456789abcdef0`,
        explanation: 'Port 22 is strictly limited to your single `/32` workstation IP to eliminate brute-force scans, while HTTP port 80 serves the Nginx page.',
        environment: 'AWS',
      },
      {
        stepNumber: 4,
        title: 'Create an Encrypted, Private S3 Bucket for Instance Backups',
        instruction: 'Create an S3 bucket, enforce Block Public Access, and enable Versioning.',
        command: `aws s3api create-bucket --bucket "$BUCKET_NAME" --region "$AWS_REGION"
aws s3api put-public-access-block --bucket "$BUCKET_NAME" --public-access-block-configuration BlockPublicAcls=true,IgnorePublicAcls=true,BlockPublicPolicy=true,RestrictPublicBuckets=true
aws s3api put-bucket-versioning --bucket "$BUCKET_NAME" --versioning-configuration Status=Enabled
echo "Bucket secured: $BUCKET_NAME"`,
        expectedOutput: `Bucket secured: devops-day04-lab-123456789012`,
        explanation: 'Note: `create-bucket` in `us-east-1` omits `LocationConstraint` by AWS API design. Other Regions require `--create-bucket-configuration LocationConstraint=$AWS_REGION`.',
        environment: 'AWS',
      },
      {
        stepNumber: 5,
        title: 'Launch Free-Tier Ubuntu 24.04 EC2 Instance with IMDSv2 & User Data',
        instruction: 'Resolve the latest official Canonical Ubuntu 24.04 AMI via SSM Parameter Store, write a bootstrap script installing Nginx, and launch a `t3.micro` (or `t2.micro`).',
        command: `cat <<'EOF' > /tmp/day04-userdata.sh
#!/bin/bash
set -euxo pipefail
apt-get update -y
apt-get install -y nginx jq
INSTANCE_ID=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600" | xargs -I{} curl -s -H "X-aws-ec2-metadata-token: {}" http://169.254.169.254/latest/meta-data/instance-id)
cat <<HTML > /var/www/html/index.html
<h1>DevOps Academy Day 04 - EC2 Online</h1>
<p>Instance ID: \${INSTANCE_ID}</p>
<p>IMDSv2: Enforced</p>
HTML
systemctl enable --now nginx
EOF

export AMI_ID=$(aws ssm get-parameter --name /aws/service/canonical/ubuntu/server/24.04/stable/current/amd64/hvm/ebs-gp3/ami-id --query "Parameter.Value" --output text)
export INSTANCE_ID=$(aws ec2 run-instances \\
  --image-id "$AMI_ID" \\
  --instance-type t3.micro \\
  --key-name day04-lab-key \\
  --security-group-ids "$SG_ID" \\
  --metadata-options "HttpTokens=required,HttpPutResponseHopLimit=1,HttpEndpoint=enabled" \\
  --block-device-mappings 'DeviceName=/dev/sda1,Ebs={VolumeSize=8,VolumeType=gp3,Encrypted=true,DeleteOnTermination=true}' \\
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=day04-web-01},{Key=Project,Value=DevOpsAcademy}]' \\
  --user-data file:///tmp/day04-userdata.sh \\
  --query "Instances[0].InstanceId" --output text)

aws ec2 wait instance-status-ok --instance-ids "$INSTANCE_ID"
export PUBLIC_IP=$(aws ec2 describe-instances --instance-ids "$INSTANCE_ID" --query "Reservations[0].Instances[0].PublicIpAddress" --output text)
echo "Instance READY: $INSTANCE_ID at $PUBLIC_IP"`,
        expectedOutput: `Instance READY: i-0abc123def4567890 at 54.123.45.67`,
        explanation: 'Uses SSM Parameter Store so you never hardcode stale AMI IDs, enforces IMDSv2 in both launch options and the User Data curl, encrypts the gp3 root disk, and waits until 2/2 health checks pass.',
        environment: 'AWS',
      },
      {
        stepNumber: 6,
        title: 'Create, Attach & Mount a 2 GB Encrypted EBS gp3 Data Volume',
        instruction: 'Provision a 2 GB gp3 volume in the exact same Availability Zone as the instance, attach it, format it as ext4, and mount it at `/data`.',
        command: `export INST_AZ=$(aws ec2 describe-instances --instance-ids "$INSTANCE_ID" --query "Reservations[0].Instances[0].Placement.AvailabilityZone" --output text)
export VOL_ID=$(aws ec2 create-volume --availability-zone "$INST_AZ" --size 2 --volume-type gp3 --encrypted --tag-specifications 'ResourceType=volume,Tags=[{Key=Name,Value=day04-data-vol}]' --query "VolumeId" --output text)
aws ec2 wait volume-available --volume-ids "$VOL_ID"
aws ec2 attach-volume --volume-id "$VOL_ID" --instance-id "$INSTANCE_ID" --device /dev/sdf
aws ec2 wait volume-in-use --volume-ids "$VOL_ID"
ssh -o StrictHostKeyChecking=accept-new -i ~/.ssh/day04-lab-key.pem ubuntu@"$PUBLIC_IP" "lsblk && sudo mkfs -t ext4 /dev/nvme1n1 && sudo mkdir -p /data && sudo mount /dev/nvme1n1 /data && echo 'Day 04 EBS OK' | sudo tee /data/health.txt && df -h /data"`,
        expectedOutput: `/dev/nvme1n1      1.9G   24K  1.8G   1% /data\nDay 04 EBS OK`,
        explanation: 'Note that AWS maps `/dev/sdf` to `/dev/nvme1n1` inside modern Nitro Ubuntu kernels. Matching `$INST_AZ` prevents `InvalidVolume.ZoneMismatch`.',
        environment: 'AWS',
      },
      {
        stepNumber: 7,
        title: 'Verify Web Server, IMDSv2 Enforcement & S3 Upload',
        instruction: 'Confirm HTTP serves your custom page, verify IMDSv1 fails with 401 inside the instance, and push a test artifact to your S3 bucket.',
        command: `curl -s "http://\${PUBLIC_IP}"
echo "--- Confirming IMDSv1 is blocked (expect 401) ---"
ssh -i ~/.ssh/day04-lab-key.pem ubuntu@"$PUBLIC_IP" "curl -s -o /dev/null -w 'IMDSv1 HTTP Status: %{http_code}\\n' http://169.254.169.254/latest/meta-data/instance-id"
echo "day04-backup-check $(date -u)" > /tmp/day04-check.txt
aws s3 cp /tmp/day04-check.txt "s3://\${BUCKET_NAME}/ec2-logs/day04-check.txt"
aws s3 ls "s3://\${BUCKET_NAME}/ec2-logs/"`,
        expectedOutput: `<h1>DevOps Academy Day 04 - EC2 Online</h1>
<p>Instance ID: i-0abc123def4567890</p>
<p>IMDSv2: Enforced</p>
--- Confirming IMDSv1 is blocked (expect 401) ---
IMDSv1 HTTP Status: 401
2026-12-25 16:12:40         46 day04-check.txt`,
        explanation: 'HTTP 401 proves SSRF-vulnerable IMDSv1 is disabled. Uploading to S3 confirms bucket security and CLI access end-to-end.',
        environment: 'AWS',
      },
      {
        stepNumber: 8,
        title: 'Full Cost Cleanup & Zero-Resource Verification',
        instruction: 'Terminate the EC2 instance, detach/delete the 2 GB data volume, delete the Security Group, remove the key pair, and empty/delete the versioned S3 bucket.',
        command: `aws ec2 detach-volume --volume-id "$VOL_ID"
aws ec2 wait volume-available --volume-ids "$VOL_ID"
aws ec2 delete-volume --volume-id "$VOL_ID"
aws ec2 terminate-instances --instance-ids "$INSTANCE_ID"
aws ec2 wait instance-terminated --instance-ids "$INSTANCE_ID"
aws ec2 delete-security-group --group-id "$SG_ID"
aws ec2 delete-key-pair --key-name day04-lab-key && rm -f ~/.ssh/day04-lab-key.pem
# Delete all object versions before deleting versioned bucket
aws s3api list-object-versions --bucket "$BUCKET_NAME" --query '{Objects: Versions[].{Key:Key,VersionId:VersionId}}' --output json > /tmp/versions.json
if jq -e '.Objects != null' /tmp/versions.json >/dev/null; then aws s3api delete-objects --bucket "$BUCKET_NAME" --delete file:///tmp/versions.json; fi
aws s3api delete-bucket --bucket "$BUCKET_NAME"
rm -f /tmp/day04-userdata.sh /tmp/day04-check.txt /tmp/versions.json`,
        expectedOutput: `All AWS lab resources terminated and deleted cleanly.`,
        explanation: 'Because the S3 bucket has Versioning enabled, `aws s3 rb --force` fails unless all object versions (and delete markers) are removed first. Deleting the extra 2 GB volume explicitly guarantees zero orphaned EBS billing.',
        environment: 'AWS',
      },
    ],
    verificationSteps: [
      { check: 'Zero running or stopped EC2 instances remain', command: 'aws ec2 describe-instances --filters Name=instance-state-name,Values=pending,running,stopping,stopped --query "Reservations[].Instances[].InstanceId" --output text', expected: '(empty output)' },
      { check: 'Zero orphaned EBS volumes remain', command: 'aws ec2 describe-volumes --filters Name=status,Values=available --query "Volumes[].VolumeId" --output text', expected: '(empty output)' },
      { check: 'Zero idle Elastic IPs allocated', command: 'aws ec2 describe-addresses --query "Addresses[].PublicIp" --output text', expected: '(empty output)' },
      { check: 'Lab S3 bucket deleted', command: 'aws s3 ls | grep day04-lab || echo "Clean"', expected: 'Clean' },
    ],
    commonFailures: [
      {
        error: 'InstanceTypeNotEligibleForFreeTier when using t3.micro',
        cause: 'Some AWS Regions designate `t2.micro` instead of `t3.micro` as the Free Tier eligible instance type.',
        fix: 'Check Free Tier eligibility in EC2 Console or change `--instance-type t3.micro` to `t2.micro`.',
      },
      {
        error: 'BucketNotEmpty when deleting versioned S3 bucket',
        cause: 'Previous object versions or delete markers remain inside the bucket.',
        fix: 'Delete all `Versions` AND `DeleteMarkers` returned by `aws s3api list-object-versions` before running `delete-bucket`.',
      },
      {
        error: 'mkfs: cannot open /dev/nvme1n1: No such file or directory',
        cause: 'On `t2.micro` (Xen-based rather than Nitro), EBS volumes appear as `/dev/xvdf` instead of `/dev/nvme1n1`.',
        fix: 'Inspect `lsblk` output first and format whichever unpartitioned 2G block device appears (`/dev/xvdf` or `/dev/nvme1n1`).',
      },
    ],
    troubleshooting: [
      'If `curl http://$PUBLIC_IP` refuses connection, wait 30–60s for `cloud-init` to finish installing Nginx and inspect `/var/log/cloud-init-output.log` over SSH.',
      'If `aws s3api create-bucket` fails outside `us-east-1`, append `--create-bucket-configuration LocationConstraint=$AWS_REGION`.',
      'If `delete-security-group` says `DependencyViolation`, wait 10–20 seconds after `instance-terminated` finishes releasing the ENI.',
    ],
    checklist: [
      { id: 'd4-c1', text: 'AWS Budget ($1–$5) and CloudWatch billing alarm configured before lab start' },
      { id: 'd4-c2', text: 'Authenticated via IAM User (NOT root) in WSL2' },
      { id: 'd4-c3', text: 'SSH key stored in `~/.ssh/` with `chmod 400`' },
      { id: 'd4-c4', text: 'Security Group SSH ingress restricted to `<MY_IP>/32`' },
      { id: 'd4-c5', text: 'IMDSv2 confirmed enforced (IMDSv1 returns HTTP 401)' },
      { id: 'd4-c6', text: 'Encrypted 2 GB gp3 EBS volume formatted and mounted at `/data`' },
      { id: 'd4-c7', text: 'Test object uploaded to private, versioned S3 bucket' },
      { id: 'd4-c8', text: 'Full cleanup verified: 0 EC2, 0 orphaned EBS, 0 EIPs, bucket deleted' },
    ],
    downloadableFiles: [
      {
        filename: 'userdata-nginx.sh',
        language: 'bash',
        description: 'Automated EC2 bootstrap script installing Nginx and querying instance metadata via IMDSv2.',
        content: `#!/bin/bash
set -euxo pipefail
apt-get update -y
apt-get install -y nginx jq awscli
TOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
INSTANCE_ID=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id)
AZ=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/availability-zone)
cat <<HTML > /var/www/html/index.html
<!DOCTYPE html>
<html><head><title>DevOps Academy EC2</title></head>
<body>
  <h1>EC2 Linux Server Running</h1>
  <p>Instance ID: $INSTANCE_ID</p>
  <p>Availability Zone: $AZ</p>
</body></html>
HTML
systemctl enable --now nginx`,
      },
      {
        filename: 's3-backup-policy.json',
        language: 'json',
        description: 'Least-privilege IAM policy allowing an EC2 Instance Profile to upload backups to one S3 prefix.',
        content: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": "arn:aws:s3:::REPLACE_WITH_BUCKET_NAME",
      "Condition": { "StringLike": { "s3:prefix": ["ec2-logs/*"] } }
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::REPLACE_WITH_BUCKET_NAME/ec2-logs/*"
    }
  ]
}`,
      },
    ],
  },
  project: {
    title: 'Launch and Configure a Hardened EC2 Linux Web Server',
    summary: 'Build a repeatable, script-driven AWS deployment repository that provisions a Free-Tier EC2 Ubuntu server with Nginx, IMDSv2, IAM Instance Profile for S3 backups, encrypted gp3 data volume, and a safe one-command teardown script.',
    estimatedMinutes: 75,
    deliverables: [
      'Git repository containing `deploy.sh`, `userdata.sh`, `iam-policy.json`, `backup-to-s3.sh`, and `teardown.sh`.',
      'Screenshot or curl output proving Nginx renders the instance ID and AZ dynamically via IMDSv2.',
      'Proof that IMDSv1 returns HTTP 401 and SSH ingress is restricted to `/32`.',
      'Proof of clean teardown showing 0 running EC2 instances, 0 orphaned EBS volumes, and 0 test S3 buckets.',
    ],
    repositoryStructure: `aws-day04-ec2-server/
├── README.md
├── policies/
│   ├── ec2-trust-policy.json
│   └── s3-backup-policy.json
├── scripts/
│   ├── deploy.sh
│   ├── userdata.sh
│   ├── backup-to-s3.sh
│   └── teardown.sh
└── evidence/
    └── verification-output.txt`,
    instructions: [
      'Initialize a local Git repo in WSL2 (`mkdir -p ~/projects/aws-day04-ec2-server && cd $_ && git init`).',
      'Add a `.gitignore` blocking `*.pem`, `.env`, and `state.env` so secrets and resource IDs are never pushed.',
      'Implement `scripts/deploy.sh` creating the IAM role + Instance Profile, Security Group (SSH `/32` + HTTP 80), encrypted S3 bucket, EC2 instance with IMDSv2, and saving created resource IDs to `state.env`.',
      'Add a cron-ready `scripts/backup-to-s3.sh` inside the server that archives `/var/log/nginx/` to S3 using the attached IAM role (NO static access keys!).',
      'Run `scripts/teardown.sh` reading `state.env` to cleanly delete every created resource in reverse dependency order.',
    ],
    starterFiles: [
      {
        filename: 'scripts/backup-to-s3.sh',
        language: 'bash',
        description: 'Zero-static-credential log backup script relying on the EC2 IAM Instance Profile.',
        content: `#!/bin/bash
set -euo pipefail
BUCKET="\${1:?Usage: backup-to-s3.sh <bucket-name>}"
TIMESTAMP=$(date -u +%Y%m%dT%H%M%SZ)
ARCHIVE="/tmp/nginx-logs-\${TIMESTAMP}.tar.gz"
tar -czf "$ARCHIVE" /var/log/nginx/
aws s3 cp "$ARCHIVE" "s3://\${BUCKET}/ec2-logs/nginx-logs-\${TIMESTAMP}.tar.gz"
rm -f "$ARCHIVE"
echo "Backup complete: s3://\${BUCKET}/ec2-logs/nginx-logs-\${TIMESTAMP}.tar.gz"`,
      },
      {
        filename: '.gitignore',
        language: 'gitignore',
        description: 'Prevents accidental commits of private keys, credentials, and temporary state files.',
        content: `*.pem
*.key
.env
state.env
.aws/
evidence/*.png`,
      },
    ],
    evaluationCriteria: [
      'Zero hardcoded AWS access keys or private `.pem` files anywhere in the repository or EC2 disk.',
      'IMDSv2 enforced (`HttpTokens=required`) and verified by HTTP 401 on IMDSv1 requests.',
      'Least-privilege IAM policy uses explicit bucket + prefix ARNs without `s3:*` or `Resource: "*"`.',
      'Security Group restricts TCP/22 strictly to the engineer\'s `/32` public IP.',
      'Teardown script cleanly removes EC2, EBS, SG, Key Pair, IAM Role/Profile, and versioned S3 bucket.',
    ],
  },
  assessment: {
    dayNumber: 4,
    passingScore: 75,
    mcqs: [
      { id: 'd4-m01', topic: 'Global Infrastructure', question: 'What is the primary purpose of placing EC2 instances across multiple Availability Zones in the same Region?', options: ['To reduce cross-country DNS latency', 'To achieve high availability against a single data center failure', 'To comply with multiple country data residency laws', 'To automatically share a single EBS volume without snapshots'], correctIndex: 1, explanation: 'AZs are physically separated data centers connected by low-latency fiber so one facility outage does not take down the app.' },
      { id: 'd4-m02', topic: 'Global Infrastructure', question: 'Which identifier guarantees two AWS accounts are referring to the exact same physical Availability Zone?', options: ['ZoneName (e.g. us-east-1a)', 'RegionName (e.g. us-east-1)', 'ZoneId (e.g. use1-az1)', 'VpcId'], correctIndex: 2, explanation: 'AWS randomizes ZoneName letter mappings per account; `ZoneId` is immutable across all accounts.' },
      { id: 'd4-m03', topic: 'Shared Responsibility', question: 'Under the AWS Shared Responsibility Model, who is responsible for patching the Linux kernel inside an EC2 instance?', options: ['AWS exclusively', 'The customer', 'AWS Support Tier Business only', 'Canonical automatically without configuration'], correctIndex: 1, explanation: 'For EC2 (IaaS), the customer manages everything inside the guest OS, including patches, firewall rules, and applications.' },
      { id: 'd4-m04', topic: 'IAM', question: 'What happens if an IAM user has an attached policy allowing `s3:*` AND another policy explicitly denying `s3:DeleteObject`?', options: ['Allow wins because it is broader', 'The most recently attached policy wins', 'Explicit Deny always overrides any Allow', 'AWS prompts the root user to decide'], correctIndex: 2, explanation: 'In IAM policy evaluation, an Explicit Deny ALWAYS wins over any Allow.' },
      { id: 'd4-m05', topic: 'IAM', question: 'Which ARN correctly authorizes `s3:GetObject` on every file inside bucket `my-app-logs`?', options: ['arn:aws:s3:::my-app-logs', 'arn:aws:s3:::my-app-logs/*', 'arn:aws:ec2:::my-app-logs/*', 's3://my-app-logs/*'], correctIndex: 1, explanation: 'Object-level actions like `GetObject`/`PutObject` require the trailing `/*` on the bucket ARN; `ListBucket` uses the bucket ARN without `/*`.' },
      { id: 'd4-m06', topic: 'IAM', question: 'What is the safest way for an application running on EC2 to read objects from an S3 bucket?', options: ['Embed IAM User access keys in source code', 'Store keys in `/etc/environment`', 'Attach an IAM Role via an EC2 Instance Profile', 'Make the S3 bucket public read'], correctIndex: 2, explanation: 'IAM Roles provide short-lived auto-rotating STS credentials via IMDSv2 with zero static secrets stored on disk.' },
      { id: 'd4-m07', topic: 'IAM', question: 'Which AWS service issues temporary security credentials when assuming an IAM Role?', options: ['AWS KMS', 'AWS STS', 'AWS Secrets Manager', 'AWS IAM Identity Center only'], correctIndex: 1, explanation: 'AWS Security Token Service (STS) generates short-lived AccessKeyId, SecretAccessKey, and SessionToken credentials.' },
      { id: 'd4-m08', topic: 'EC2', question: 'Why should IMDSv2 (`HttpTokens=required`) be enforced on all EC2 instances?', options: ['It lowers hourly EC2 cost by 10%', 'It mitigates SSRF-based credential theft by requiring a session token', 'It enables IPv6 addressing', 'It doubles EBS IOPS'], correctIndex: 1, explanation: 'IMDSv2 requires an HTTP PUT session token and custom header, stopping simple SSRF GET exploits from stealing role credentials.' },
      { id: 'd4-m09', topic: 'EC2', question: 'Which default SSH username is used for official Ubuntu Server AMIs on EC2?', options: ['root', 'ec2-user', 'ubuntu', 'admin'], correctIndex: 2, explanation: 'Ubuntu AMIs use `ubuntu`, Amazon Linux uses `ec2-user`, and Debian uses `admin`.' },
      { id: 'd4-m10', topic: 'EC2', question: 'What happens to a dynamic (non-Elastic) EC2 public IPv4 address when you STOP and then START an instance?', options: ['It remains permanently identical', 'It is released on stop and a new public IPv4 may be assigned on start', 'It turns into an IPv6 address', 'It is billed for 30 days'], correctIndex: 1, explanation: 'Dynamic public IPv4 addresses are released when an instance stops; only Elastic IPs stay attached (and may incur charges).' },
      { id: 'd4-m11', topic: 'EBS', question: 'Which statement accurately describes an Amazon EBS volume?', options: ['It is globally accessible across all Regions simultaneously', 'It is scoped to a single Availability Zone', 'It is accessed solely via HTTPS REST APIs', 'It deletes automatically whenever you reboot Linux'], correctIndex: 1, explanation: 'EBS is AZ-scoped persistent block storage. To move data to another AZ, create a snapshot and restore it in the target AZ.' },
      { id: 'd4-m12', topic: 'EBS', question: 'What is the modern recommended general-purpose SSD EBS volume type offering baseline 3,000 IOPS independent of size?', options: ['gp2', 'gp3', 'st1', 'sc1'], correctIndex: 1, explanation: '`gp3` decouples storage size from IOPS/throughput and costs ~20% less per GB than legacy `gp2`.' },
      { id: 'd4-m13', topic: 'S3', question: 'Which durability rating does Amazon S3 Standard provide by replicating objects across at least 3 AZs?', options: ['99.9%', '99.99%', '99.999999999% (11 nines)', '99.5%'], correctIndex: 2, explanation: 'S3 Standard is engineered for 11 nines of annual durability.' },
      { id: 'd4-m14', topic: 'S3', question: 'Why might creating an S3 bucket named `backups` fail with `BucketAlreadyExists`?', options: ['`backups` is longer than 63 characters', 'S3 bucket names are globally unique across all AWS accounts', 'S3 requires uppercase letters', 'You must attach an EC2 instance first'], correctIndex: 1, explanation: 'Every S3 bucket shares a single global DNS namespace across all AWS customers.' },
      { id: 'd4-m15', topic: 'Security Groups', question: 'Which statement is TRUE about AWS Security Groups?', options: ['They are stateless and require explicit return rules', 'They support both Allow and explicit Deny rules', 'They are stateful and support Allow rules only', 'They can only block ICMP traffic'], correctIndex: 2, explanation: 'Security Groups are stateful ENI firewalls supporting Allow rules only; use NACLs for explicit Deny rules.' },
      { id: 'd4-m16', topic: 'SSH', question: 'Why does OpenSSH inside Ubuntu WSL2 refuse a `.pem` key located at `/mnt/c/Users/Alice/Downloads/key.pem`?', options: ['Windows blocks TCP port 22', 'WSL2 default NTFS mounts expose overly open permissions (0777)', 'AWS forbids Windows users from running SSH', 'PEM files require root ownership'], correctIndex: 1, explanation: 'Copy the `.pem` file into `~/.ssh/` on the Linux ext4 filesystem and run `chmod 400`.' },
      { id: 'd4-m17', topic: 'AWS CLI', question: 'Which AWS CLI command safely prints the active account ID, user ID, and IAM ARN without needing special permissions?', options: ['aws iam whoami', 'aws sts get-caller-identity', 'aws ec2 get-account', 'aws configure show-user'], correctIndex: 1, explanation: '`aws sts get-caller-identity` works for every valid IAM principal and confirms exact active credentials.' },
      { id: 'd4-m18', topic: 'AWS CLI', question: 'Which flag filters JSON output from AWS CLI using JMESPath expressions?', options: ['--jq', '--query', '--select', '--grep'], correctIndex: 1, explanation: '`--query` applies built-in JMESPath expressions before output formatting (`--output table|text|json`).' },
      { id: 'd4-m19', topic: 'Billing', question: 'In which AWS Region must CloudWatch Billing Alarms (`EstimatedCharges`) be created?', options: ['Your nearest Region only', 'Every Region you deploy into', 'us-east-1 (N. Virginia)', 'eu-west-1'], correctIndex: 2, explanation: 'AWS publishes `AWS/Billing` metrics exclusively in `us-east-1`.' },
      { id: 'd4-m20', topic: 'Billing', question: 'Which resource silently accrues hourly charges even when ZERO traffic flows and all EC2 instances are stopped?', options: ['Security Group', 'VPC Subnet', 'NAT Gateway (~$0.045/hr) and unattached Elastic IP', 'IAM Policy'], correctIndex: 2, explanation: 'NAT Gateways, Load Balancers, orphaned EBS volumes, and unattached Elastic IPs continue billing 24/7 until deleted/released.' },
    ],
    technicalQuestions: [
      { id: 'd4-t01', topic: 'Global Infrastructure', question: 'Explain the relationship between AWS Regions, Availability Zones, and Edge Locations.', modelAnswer: 'Regions are isolated geographic areas controlling latency, compliance, and pricing. Each Region contains 3+ AZs—independent data center clusters connected by low-latency private fiber for HA/DR. Edge Locations are globally distributed PoPs used by CloudFront and Route 53 for caching and DNS resolution close to end users.', keyPoints: ['Data residency at Region level', 'Fault isolation at AZ level', 'Global caching at Edge Locations'] },
      { id: 'd4-t02', topic: 'IAM', question: 'Walk through the exact AWS IAM policy evaluation order for a same-account API call.', modelAnswer: 'AWS starts with implicit deny. It checks for any explicit Deny in SCPs, permission boundaries, session policies, resource policies, or identity policies—if found, the request is denied immediately. Otherwise, all applicable boundary layers (SCP, permission boundary, session policy) must permit the action, and at least one identity-based or resource-based policy must explicitly Allow it.', keyPoints: ['Default implicit deny', 'Explicit Deny always overrides Allow', 'Boundaries act as intersection caps'] },
      { id: 'd4-t03', topic: 'IAM', question: 'Compare an IAM Trust Policy and an IAM Permissions Policy on an IAM Role.', modelAnswer: 'The Trust Policy is a resource-based policy attached to the role specifying WHO (principal) may call `sts:AssumeRole`. The Permissions Policy defines WHAT actions on WHICH resources the assumed session is allowed to execute.', keyPoints: ['Trust = who can assume', 'Permissions = what it can do'] },
      { id: 'd4-t04', topic: 'Shared Responsibility', question: 'How does the Shared Responsibility Model shift between EC2, RDS, and S3?', modelAnswer: 'On EC2 (IaaS), AWS stops at the hypervisor/host, so customers manage OS patching, firewalls, and apps. On RDS (managed), AWS manages OS and DB engine patching and automated backups while customers manage schema, security rules, and data access. On S3 (abstracted), AWS owns the entire storage stack and durability, leaving bucket policies, versioning, and encryption choices to customers.', keyPoints: ['Higher abstraction shifts operational patching to AWS', 'Customer always owns IAM and data classification'] },
      { id: 'd4-t05', topic: 'EC2', question: 'Describe how EC2 User Data works and where you inspect errors if bootstrap fails.', modelAnswer: 'User Data is a script or cloud-config YAML passed at instance launch and executed once as root by `cloud-init` during initial boot. Logs are written to `/var/log/cloud-init.log` and stdout/stderr to `/var/log/cloud-init-output.log`.', keyPoints: ['Runs once as root on first boot', 'Logs at `/var/log/cloud-init-output.log`'] },
      { id: 'd4-t06', topic: 'EBS', question: 'How do you move an EBS volume\'s data from `us-east-1a` to `us-east-1b`?', modelAnswer: 'EBS volumes cannot attach across AZs. Create a snapshot of the volume (stored durably in S3 regionally), then create a new EBS volume from that snapshot specifying `us-east-1b` as the Availability Zone, and attach it to the target instance.', keyPoints: ['Snapshot is regional', 'Restore new volume in target AZ'] },
      { id: 'd4-t07', topic: 'S3', question: 'Why should `s3:ListBucket` and `s3:GetObject` be placed in separate IAM statements?', modelAnswer: 'Because they target different ARN shapes: `s3:ListBucket` operates on the bucket resource itself (`arn:aws:s3:::bucket-name`), whereas `s3:GetObject` operates on object keys (`arn:aws:s3:::bucket-name/*`). Combining them incorrectly leads to subtle `AccessDenied` bugs or over-broad permissions.', keyPoints: ['Bucket ARN vs Object ARN `/*`', 'Prefix conditions use `s3:prefix` on ListBucket'] },
      { id: 'd4-t08', topic: 'Security Groups', question: 'Why do experienced DevOps engineers reference Security Group IDs instead of IP addresses in multi-tier architectures?', modelAnswer: 'EC2 instances and autoscaling nodes continuously get new private IP addresses. Referencing a Security Group ID (e.g., allowing TCP 5432 from `sg-app-tier`) automatically updates permitted members dynamically without brittle CIDR maintenance.', keyPoints: ['Dynamic autoscaling friendly', 'Tighter least-privilege isolation'] },
      { id: 'd4-t09', topic: 'AWS CLI', question: 'Why is keeping AWS CLI keys inside `~/.aws/credentials` risky on developer laptops, and what is the modern alternative?', modelAnswer: 'Static access keys never expire unless rotated and can be stolen by malware, screen-shares, or accidental commits. The modern alternative is AWS IAM Identity Center (SSO) issuing short-lived session credentials via `aws sso login`.', keyPoints: ['No long-lived secrets on disk', 'Short-lived SSO sessions'] },
      { id: 'd4-t10', topic: 'Billing', question: 'Name four AWS billing traps that catch beginners and how to detect them via CLI.', modelAnswer: '1) Unattached Elastic IPs (`aws ec2 describe-addresses`), 2) Orphaned EBS volumes (`aws ec2 describe-volumes --filters Name=status,Values=available`), 3) Idle NAT Gateways (`aws ec2 describe-nat-gateways`), and 4) Running instances forgotten in another Region (query across Regions or check Tag Editor/Cost Explorer).', keyPoints: ['EIP, EBS, NAT GW, cross-Region forgotten EC2'] },
    ],
    commandTasks: [
      { id: 'd4-cmd01', topic: 'AWS CLI Identity', prompt: 'Display your current AWS Account ID, UserId, and caller ARN.', expectedCommand: 'aws sts get-caller-identity', acceptedPatterns: ['aws sts get-caller-identity'], explanation: 'Confirms active credentials safely before running any mutations.', hint: 'Use the `sts` service.' },
      { id: 'd4-cmd02', topic: 'SSH Permissions', prompt: 'Restrict permissions on private key `~/.ssh/day04-lab-key.pem` so OpenSSH accepts it.', expectedCommand: 'chmod 400 ~/.ssh/day04-lab-key.pem', acceptedPatterns: ['chmod 400 ~/.ssh/day04-lab-key.pem', 'chmod 0400 ~/.ssh/day04-lab-key.pem', 'chmod 600 ~/.ssh/day04-lab-key.pem'], explanation: 'OpenSSH requires owner-only permissions on private keys.', hint: 'Use `chmod` with `400` or `600`.' },
      { id: 'd4-cmd03', topic: 'EC2 Audit', prompt: 'List all running EC2 instances using the AWS CLI.', expectedCommand: 'aws ec2 describe-instances --filters Name=instance-state-name,Values=running', acceptedPatterns: ['aws ec2 describe-instances --filters Name=instance-state-name,Values=running', 'aws ec2 describe-instances --filters "Name=instance-state-name,Values=running"'], explanation: 'Filters out terminated instances for clear active inventory audits.', hint: 'Combine `describe-instances` with `--filters`.' },
      { id: 'd4-cmd04', topic: 'S3 Copy', prompt: 'Upload `/tmp/backup.tar.gz` to `s3://my-devops-bucket/logs/backup.tar.gz`.', expectedCommand: 'aws s3 cp /tmp/backup.tar.gz s3://my-devops-bucket/logs/backup.tar.gz', acceptedPatterns: ['aws s3 cp /tmp/backup.tar.gz s3://my-devops-bucket/logs/backup.tar.gz', 'aws s3 cp /tmp/backup.tar.gz s3://my-devops-bucket/logs/'], explanation: '`aws s3 cp` uploads local files securely over HTTPS.', hint: 'Use high-level `aws s3 cp`.' },
      { id: 'd4-cmd05', topic: 'Billing Audit', prompt: 'Find orphaned unattached EBS volumes in your current Region.', expectedCommand: 'aws ec2 describe-volumes --filters Name=status,Values=available', acceptedPatterns: ['aws ec2 describe-volumes --filters Name=status,Values=available', 'aws ec2 describe-volumes --filters "Name=status,Values=available"'], explanation: 'Volumes in `available` status are detached yet still billed hourly.', hint: 'Use `ec2 describe-volumes` with status `available`.' },
    ],
    troubleshootingQuestions: [
      { id: 'd4-tr01', topic: 'SSH', symptom: '`ssh -i key.pem ubuntu@54.123.45.67` hangs and eventually prints `Connection timed out`.', question: 'What are the top three causes and how do you fix them?', rootCause: 'Network path is blocked—usually Security Group lacks TCP/22 from your current public IP, instance is in a private subnet with no Internet Gateway route, or wrong IP address.', resolutionSteps: ['Run `curl -s https://checkip.amazonaws.com` and compare against the Security Group inbound TCP/22 rule.', 'Verify the EC2 instance is in a Public Subnet with a `0.0.0.0/0 -> igw-xxx` route.', 'Confirm NACL inbound/outbound ephemeral ports (1024-65535) are not blocking return traffic.'] },
      { id: 'd4-tr02', topic: 'IAM', symptom: 'An EC2 backup script fails with `AccessDenied` when running `aws s3 cp`, even though its IAM policy allows `s3:PutObject` on `arn:aws:s3:::my-backups`.', question: 'Why is AWS denying the upload?', rootCause: 'Object-level actions like `s3:PutObject` require `/*` at the end of the bucket ARN (`arn:aws:s3:::my-backups/*`).', resolutionSteps: ['Update the IAM policy Resource to `arn:aws:s3:::my-backups/*` (and keep `s3:ListBucket` on the bare bucket ARN if needed).', 'Check for any Explicit Deny in the S3 bucket policy or SCP.', 'Test using `aws iam simulate-principal-policy`.'] },
      { id: 'd4-tr03', topic: 'EC2', symptom: 'EC2 instance fails to start cleanly after mounting a new EBS volume in `/etc/fstab` and rebooting.', question: 'What likely broke and how do you recover?', rootCause: 'A typo or shifted NVMe device name in `/etc/fstab` without the `nofail` option halted boot in emergency mode.', resolutionSteps: ['Stop the instance, detach the broken root volume, attach it temporarily as a secondary volume to a healthy rescue EC2 instance.', 'Mount the rescued volume, fix `/etc/fstab` using `UUID=...` and `defaults,nofail 0 2`.', 'Detach, reattach as `/dev/sda1` on the original instance, and boot.'] },
      { id: 'd4-tr04', topic: 'S3', symptom: '`aws s3api delete-bucket` returns `BucketNotEmpty` even though `aws s3 ls s3://my-bucket` shows nothing.', question: 'Why does AWS think the bucket is not empty?', rootCause: 'Versioning is enabled, so hidden noncurrent object versions or delete markers remain inside the bucket.', resolutionSteps: ['Run `aws s3api list-object-versions --bucket my-bucket`.', 'Delete all listed `Versions` and `DeleteMarkers` via `delete-objects`.', 'Re-run `aws s3api delete-bucket`.'] },
      { id: 'd4-tr05', topic: 'Billing', symptom: 'CloudWatch Alarm for `EstimatedCharges` stays in `INSUFFICIENT_DATA` indefinitely.', question: 'How do you make billing metrics populate?', rootCause: 'Either the alarm was created outside `us-east-1`, or "Receive Billing Alerts" is disabled in Billing Preferences.', resolutionSteps: ['Open Billing and Cost Management > Billing Preferences > enable "Receive Billing Alerts".', 'Switch CloudWatch Region explicitly to `us-east-1`.', 'Recreate the alarm under `AWS/Billing` > `EstimatedCharges` and wait up to 6 hours for the first data point.'] },
    ],
    realWorldScenarios: [
      { id: 'd4-sc01', topic: 'IAM Security Incident', title: 'Leaked AWS Access Key in Public GitHub Repo', scenario: 'A junior engineer accidentally pushes `.env` containing `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` for an IAM user with `AdministratorAccess` to a public GitHub repository. Within 9 minutes, CloudTrail shows suspicious `RunInstances` calls in `ap-northeast-1` spinning up GPU instances.', question: 'Outline your immediate 5-step containment and remediation plan.', modelSolution: '1) Immediately DEACTIVATE (and later delete) the compromised access key in IAM. 2) Check CloudTrail Event History across all Regions for newly created IAM users, roles, access keys, and resources (especially `RunInstances`). 3) Terminate rogue instances, release EIPs, and remove backdoor IAM users/keys. 4) Purge secrets from Git history (assume burned forever regardless) and contact AWS Support Fraud/Billing team immediately. 5) Replace human static keys with IAM Identity Center (SSO) and EC2 roles, enforce MFA, and add pre-commit secret scanning.', tradeoffs: ['Deactivating immediately stops further damage but could break legitimate scripts relying on the key—always prioritize stopping active breach first.'] },
      { id: 'd4-sc02', topic: 'EC2 + Storage Architecture', title: 'Single-AZ Outage & Database Recovery', scenario: 'A startup runs a critical PostgreSQL database on a single `t3.small` EC2 instance in `us-east-1a` with data on the root volume. An AZ power event hits `us-east-1a` for 2 hours, causing total outage.', question: 'How do you redesign this setup safely without exploding cost?', modelSolution: 'Separate DB data onto an encrypted `gp3` EBS volume with automated daily/hourly snapshots (via Data Lifecycle Manager) so backups live regionally in S3. Even better, migrate PostgreSQL to Amazon RDS Multi-AZ for automated synchronous standby failover across AZs. For the stateless web tier, deploy across 2+ AZs behind an Application Load Balancer with an Auto Scaling Group. Enforce IMDSv2 and store static uploads in S3.', tradeoffs: ['RDS Multi-AZ doubles DB compute cost compared to single-AZ EC2, but eliminates manual recovery labor and shrinks RTO from hours to ~60 seconds.'] },
      { id: 'd4-sc03', topic: 'FinOps Governance', title: 'Startup Cloud Bill Jumped from $80 to $640', scenario: 'Over one month, a small dev team\'s AWS sandbox bill jumped 8x with no major traffic increase.', question: 'How do you systematically pinpoint the spike and prevent repeats?', modelSolution: 'Open Cost Explorer grouped by Service and Usage Type for the spike window to isolate the top 3 drivers (commonly forgotten NAT Gateways, oversized non-prod EC2/RDS, idle ALBs, unattached gp3 volumes/snapshots, or public IPv4 bloat). Tag every resource with `Owner` and `Environment`, run tag-based cleanup scripts for idle non-prod resources, set AWS Budgets ($100/$200/$300 actual + forecasted alerts), and configure scheduled night/weekend stop/start Lambda or Instance Scheduler for dev servers.', tradeoffs: ['Auto-stopping dev servers saves ~65% compute cost, though stateful services take 1–2 minutes to warm up in the morning.'] },
    ],
    miniProject: {
      title: 'Zero-Cost AWS Account Security & Hardening Baseline',
      prompt: 'Audit your personal AWS learning account and build a reusable hardening script + markdown report verifying root protection, IAM least privilege, billing guardrails, and zero orphaned billable resources.',
      requirements: [
        'Confirm via screenshot/checklist that root user has MFA enabled and zero root access keys exist.',
        'Create an IAM Group (`DevOpsLearners`) and attach policies to the Group rather than directly to your User.',
        'Configure at least two AWS Budgets ($1.00 and $5.00 monthly) plus Free Tier Usage Alerts.',
        'Write a bash script `aws-audit.sh` checking running EC2, orphaned EBS, idle Elastic IPs, and S3 bucket public access blocks across `us-east-1` and `ap-south-1`.',
      ],
      acceptanceCriteria: [
        '`aws-audit.sh` executes cleanly with zero errors inside Ubuntu WSL2.',
        'No secrets or access keys appear in the script or report.',
        'Report documents exact status of MFA, Budgets, and resource counts.',
      ],
      estimatedMinutes: 30,
    },
  },
  interviews: [
    {
      id: 'd4-i01', dayNumber: 4, category: 'Beginner', topic: 'AWS Global Infrastructure',
      question: 'Explain the difference between an AWS Region, an Availability Zone, and an Edge Location.',
      modelAnswer: 'A Region is a geographically distinct area containing 3+ Availability Zones, determining latency, compliance, and pricing. An Availability Zone is one or more isolated data centers with independent power, cooling, and networking linked by redundant fiber for fault tolerance. An Edge Location is a globally distributed caching site used by CloudFront and Route 53 to serve content and DNS close to end users.',
      keyTerms: ['Data Residency', 'Fault Isolation', 'Low-Latency Fiber', 'CloudFront PoP'],
      followUpQuestion: 'Are Availability Zone names like `us-east-1a` the same physical building across all AWS accounts?',
      followUpAnswer: 'No—AWS randomizes AZ letter mappings per account to balance load. To verify exact physical alignment between accounts, compare the immutable `ZoneId` (e.g., `use1-az1`).',
    },
    {
      id: 'd4-i02', dayNumber: 4, category: 'Intermediate', topic: 'IAM & Least Privilege',
      question: 'How would you grant an EC2 instance permission to upload logs to a single S3 bucket without storing AWS access keys on the server?',
      modelAnswer: 'Create an IAM Role with a Trust Policy permitting `ec2.amazonaws.com` to call `sts:AssumeRole`. Attach a least-privilege customer-managed policy allowing `s3:PutObject` strictly on `arn:aws:s3:::<bucket>/logs/*`. Attach the role to the EC2 instance via an Instance Profile. The AWS SDK/CLI automatically fetches short-lived auto-rotating STS credentials through IMDSv2.',
      keyTerms: ['IAM Role', 'Instance Profile', 'STS', 'Trust Policy', 'IMDSv2'],
      followUpQuestion: 'What happens if the role also needs to list existing objects under the `logs/` prefix?',
      followUpAnswer: 'Add a separate statement granting `s3:ListBucket` on the *bucket ARN itself* (no `/*`) with a Condition `"StringLike": {"s3:prefix": ["logs/*"]}`.',
    },
    {
      id: 'd4-i03', dayNumber: 4, category: 'Advanced', topic: 'EC2 Security & IMDSv2',
      question: 'Explain how an SSRF vulnerability lets attackers steal EC2 credentials under IMDSv1, and how IMDSv2 eliminates it.',
      modelAnswer: 'Under IMDSv1, any code able to trigger a blind HTTP GET request to `http://169.254.169.254/latest/meta-data/iam/security-credentials/<role>` returns valid temporary AWS credentials. IMDSv2 enforces session-oriented requests: the client must first send an HTTP `PUT` to `/latest/api/token` with header `X-aws-ec2-metadata-token-ttl-seconds`, then pass that returned token on subsequent GET requests. Typical SSRF vulnerabilities only issue GETs and cannot inject custom PUT headers, blocking credential theft. Setting `HttpPutResponseHopLimit=1` further blocks container workloads from grabbing host instance credentials.',
      keyTerms: ['SSRF', 'Session Token', 'PUT Request', 'HttpPutResponseHopLimit'],
      followUpQuestion: 'Where do you enforce IMDSv2 across an entire AWS account?',
      followUpAnswer: 'Use `aws ec2 modify-instance-metadata-defaults` at the Region/account level, plus SCPs or AWS Config rules (`ec2-imdsv2-check`) denying launches with `HttpTokens=optional`.',
    },
    {
      id: 'd4-i04', dayNumber: 4, category: 'Scenario', topic: 'EBS & Storage Sizing',
      question: 'Your app writes 500 GB of user uploads monthly and runs a transactional PostgreSQL database. Which AWS storage services do you choose?',
      modelAnswer: 'Put PostgreSQL data files on an encrypted EBS `gp3` (or `io2` if strict high IOPS/low-latency SLA is required) volume with automated snapshots via Data Lifecycle Manager (or use RDS). Store user uploads in Amazon S3 behind private Block Public Access, served via CloudFront with Origin Access Control, and apply S3 Lifecycle policies moving old uploads to Standard-IA or Intelligent-Tiering.',
      keyTerms: ['EBS gp3', 'S3', 'Lifecycle Rules', 'CloudFront OAC'],
      followUpQuestion: 'If the EC2 instance terminates unexpectedly, what happens to the EBS data volume?',
      followUpAnswer: 'It depends on `DeleteOnTermination`. Root volumes default to `true` (deleted on termination), while separately attached data volumes default to `false` (retained in `available` state—and still billed—so data can be reattached).',
    },
    {
      id: 'd4-i05', dayNumber: 4, category: 'Troubleshooting', topic: 'SSH Connectivity',
      question: 'A developer says they can ping nothing and SSH hangs with `Connection timed out` on their brand-new EC2 instance. Walk through your debugging steps.',
      modelAnswer: '1) Confirm the instance is in `running` state and passed 2/2 Status Checks. 2) Verify the Security Group permits inbound TCP/22 from the developer\'s current public `/32` IP (`checkip.amazonaws.com`). 3) Confirm the instance resides in a Public Subnet whose route table points `0.0.0.0/0` to an Internet Gateway (`igw-`), and has a public IPv4 address. 4) Check subnet NACLs for accidental Deny rules or missing ephemeral return ports (1024–65535). 5) Test with `ssh -vvv` or bypass SSH using SSM Session Manager.',
      keyTerms: ['Security Group', 'IGW Route', 'NACL', 'Ephemeral Ports', 'SSM'],
      followUpQuestion: 'What if the error immediately changed to `Permission denied (publickey)`?',
      followUpAnswer: 'That proves networking and sshd are working! Now verify the username (`ubuntu` vs `ec2-user`), ensure the right `.pem` key matches the launch key pair, and verify `chmod 400` permissions.',
    },
    {
      id: 'd4-i06', dayNumber: 4, category: 'Command', topic: 'AWS CLI Automation',
      question: 'How would you quickly audit every AWS Region or your active Region for forgotten EC2 instances and orphaned EBS volumes using the CLI?',
      modelAnswer: 'Run `aws ec2 describe-instances --filters Name=instance-state-name,Values=running --query "Reservations[].Instances[].{ID:InstanceId,Type:InstanceType,IP:PublicIpAddress}" --output table`, `aws ec2 describe-volumes --filters Name=status,Values=available`, and `aws ec2 describe-addresses` to find unattached Elastic IPs. Wrap them in a `for r in $(aws ec2 describe-regions --query "Regions[].RegionName" --output text)` loop to scan globally.',
      keyTerms: ['JMESPath', 'describe-instances', 'describe-volumes', 'describe-addresses'],
      followUpQuestion: 'How do you stop AWS CLI v2 from pausing output inside `less` during bash scripts?',
      followUpAnswer: 'Pass `--no-cli-pager`, set `export AWS_PAGER=""`, or add `cli_pager =` under `[default]` in `~/.aws/config`.',
    },
    {
      id: 'd4-i07', dayNumber: 4, category: 'Incident', topic: 'FinOps & Compromised Keys',
      question: 'At 2 AM you receive an AWS Budget email saying spend jumped from $12 to $400 overnight. What do you do in the first 30 minutes?',
      modelAnswer: '1) Open Cost Explorer / Bills immediately to identify which Service and Region drove the spike (e.g., `ap-northeast-1` GPU EC2). 2) Check CloudTrail Event History for unauthorized `RunInstances` or `CreateAccessKey` events. 3) If compromised keys are detected, deactivate them immediately, terminate unauthorized instances, remove attacker IAM principals, and isolate affected accounts. 4) Rotate secrets and notify stakeholders + AWS Support Fraud/Billing team.',
      keyTerms: ['Cost Explorer', 'CloudTrail', 'Key Deactivation', 'Blast Radius'],
      followUpQuestion: 'Why did your team not catch this until $400 instead of $25?',
      followUpAnswer: 'AWS billing metrics update roughly every 4–6 hours. Pair smaller forecasted/actual Budget thresholds with real-time EventBridge + CloudTrail alerts on high-risk actions (`RunInstances` on large families, `CreateAccessKey`, root login).',
    },
  ],
  resources: [
    { title: 'AWS Global Infrastructure Documentation', type: 'Architecture', url: 'https://docs.aws.amazon.com/whitepapers/latest/aws-overview/global-infrastructure.html', description: 'Official AWS whitepaper covering Regions, Availability Zones, and Edge Locations.', technology: 'AWS' },
    { title: 'AWS Shared Responsibility Model', type: 'Official Docs', url: 'https://docs.aws.amazon.com/wellarchitected/latest/security-pillar/shared-responsibility-model.html', description: 'Clear boundary between security of the cloud and security in the cloud.', technology: 'AWS' },
    { title: 'AWS IAM User Guide & Policy Evaluation', type: 'Official Docs', url: 'https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html', description: 'Authoritative flowchart explaining IAM Allow, Deny, SCP, and permission boundaries.', technology: 'AWS' },
    { title: 'Amazon EC2 User Guide (IMDSv2 & EBS)', type: 'Official Docs', url: 'https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/configuring-instance-metadata-service.html', description: 'Official guide to configuring IMDSv2 securely on EC2 instances.', technology: 'AWS' },
    { title: 'Amazon S3 User Guide', type: 'Official Docs', url: 'https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html', description: 'Comprehensive documentation for buckets, versioning, encryption, and lifecycle policies.', technology: 'AWS' },
    { title: 'AWS CLI v2 Installation & Reference', type: 'Official Docs', url: 'https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html', description: 'Official instructions to install and configure AWS CLI v2 on Linux and WSL2.', technology: 'AWS' },
  ],
};
