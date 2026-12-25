import type { DayCurriculum } from '../../../../shared/types.js';

export const day13: DayCurriculum = {
  dayNumber: 13,
  slug: 'ansible-and-configuration-management',
  title: 'Ansible and Configuration Management',
  subtitle: 'Agentless Linux automation, inventories, playbooks, Vault, Jinja2 templates, roles, and SSH hardening',
  phase: 'Phase 4 · Infrastructure & Configuration Automation',
  estimatedHours: 6,
  difficulty: 'Intermediate',
  skills: ['Ansible', 'Linux', 'Networking', 'AWS', 'Azure', 'Docker'],
  overview:
    'Day 13 transitions from provisioning cloud infrastructure (Terraform) to configuring operating systems, runtimes, security baselines, and application services reliably with Ansible. You will master Ansible’s agentless SSH architecture, static and dynamic AWS/Azure inventories, idempotent playbooks, variable precedence, Ansible Vault encryption, Jinja2 templates, handlers, Galaxy-standard roles, privilege escalation, and SSH hardening. Every hands-on task runs locally against Docker-hosted Ubuntu SSH target containers on WSL2 at zero cloud cost.',
  objectives: [
    'Explain Ansible’s agentless push architecture, control node execution pipeline, modules, and gathered facts.',
    'Build INI, YAML, and dynamic cloud inventories (AWS EC2 `aws_ec2` and Azure `azure_rm`) and target fleets with ad-hoc commands.',
    'Author idempotent YAML playbooks leveraging loops, conditionals, registers, variable precedence rules, and Ansible Vault secrets.',
    'Design dynamic configuration files using Jinja2 templates, manage service reloads cleanly with handlers and `notify`, and inspect diffs safely with `--check --diff`.',
    'Structure reusable Ansible roles following Galaxy layout and implement production SSH hardening and least-privilege `become` escalation.',
    'Automate a multi-node Ubuntu Linux web-tier baseline locally using Docker containers over SSH with zero cloud spend.',
  ],
  costWarning: {
    level: 'FREE_LOCAL',
    summary: '100% free local execution using Docker Ubuntu containers acting as SSH-managed Linux servers inside WSL2.',
    estimatedCost: '$0.00 (no AWS or Azure resources required)',
    cleanupReminder: 'Run `docker compose down -v` after completing the lab to stop and remove the simulated managed nodes and free RAM.',
    tips: [
      'Each Ubuntu SSH container uses only ~25–40 MB RAM, well within a 16 GB Windows + WSL2 setup.',
      'Dynamic AWS (`amazon.aws.aws_ec2`) and Azure (`azure.azcollection.azure_rm`) inventory plugins are taught with real configs you can optionally test later with free-tier VMs.',
      'Store SSH keys inside `~/.ssh` inside WSL2 (not `/mnt/c`) so OpenSSH accepts `0600` file permissions without errors.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1', duration: '60 min', focus: 'Ansible architecture, agentless SSH flow, modules & facts' },
    { block: 'Block 2', duration: '60 min', focus: 'Inventories (INI/YAML/AWS/Azure dynamic) & ad-hoc commands' },
    { block: 'Block 3', duration: '75 min', focus: 'Playbooks, variable precedence, loops, conditionals & Ansible Vault' },
    { block: 'Block 4', duration: '60 min', focus: 'Jinja2 templates, handlers/notify & roles (Galaxy layout)' },
    { block: 'Block 5', duration: '60 min', focus: 'SSH hardening, `become` escalation & Docker SSH hands-on lab' },
    { block: 'Block 6', duration: '45 min', focus: 'Project completion, 20-MCQ assessment & interview prep' },
  ],
  architectureDiagram: `┌──────────────────────────────────────────────────────────────────────────────┐
│                     ANSIBLE AGENTLESS PUSH ARCHITECTURE                      │
│                                                                              │
│  ┌────────────────────────────────────────────────────────────────────────┐  │
│  │               CONTROL NODE (Ubuntu WSL2 / CI Runner)                   │  │
│  │                                                                        │  │
│  │  ┌──────────────┐   ┌──────────────┐   ┌──────────────┐   ┌─────────┐ │  │
│  │  │ ansible.cfg  │   │  Inventory   │   │  Playbooks   │   │  Vault  │ │  │
│  │  │ SSH/Forks/   │   │ INI / YAML / │   │  & Roles     │   │ AES-256 │ │  │
│  │  │ Escalation   │   │ aws_ec2 / az │   │  + Jinja2    │   │ Secrets │ │  │
│  │  └──────┬───────┘   └──────┬───────┘   └──────┬───────┘   └────┬────┘ │  │
│  │         └──────────────────┴────────┬─────────┴────────────────┘      │  │
│  │                                     ▼                                 │  │
│  │                     ┌─────────────────────────────┐                   │  │
│  │                     │   Ansible Core Engine       │                   │  │
│  │                     │ (Task Queue + Module Pack)  │                   │  │
│  │                     └──────────────┬──────────────┘                   │  │
│  └────────────────────────────────────┼──────────────────────────────────┘  │
│                                       │ SSH (Port 22 / ControlPersist)      │
│                       NO AGENT NEEDED │ Python module pushed -> executed    │
│                                       │ -> JSON returned -> temp cleaned    │
│            ┌──────────────────────────┼──────────────────────────┐          │
│            ▼                          ▼                          ▼          │
│  ┌──────────────────┐       ┌──────────────────┐       ┌──────────────────┐ │
│  │  web-01 (Ubuntu) │       │  web-02 (Ubuntu) │       │  app-01 (Ubuntu) │ │
│  │  Docker / EC2 /  │       │  Docker / EC2 /  │       │  Docker / EC2 /  │ │
│  │  Azure VM        │       │  Azure VM        │       │  Azure VM        │ │
│  │  • sshd + sudo   │       │  • sshd + sudo   │       │  • sshd + sudo   │ │
│  │  • python3       │       │  • python3       │       │  • python3       │ │
│  │  • nginx         │       │  • nginx         │       │  • app runtime   │ │
│  └──────────────────┘       └──────────────────┘       └──────────────────┘ │
│                                                                              │
│  Terraform vs Ansible: Terraform creates/manages the VMs & networks;        │
│  Ansible configures the OS packages, users, SSH rules, files & services.    │
└──────────────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'd13-l1',
      dayNumber: 13,
      orderIndex: 1,
      title: 'Ansible Architecture, Agentless Automation, Modules & Facts',
      summary: 'Understand how Ansible executes Python modules over SSH without remote agents, gathers host facts, and enforces idempotency across Linux fleets.',
      durationMinutes: 55,
      skills: ['Ansible', 'Linux', 'Networking'],
      introduction:
        'Manual SSH administration breaks down the moment you manage more than two servers. Configuration drift creeps in, one host gets an older OpenSSL package, another misses a sysctl flag, and outages become impossible to reproduce. Ansible solves this by describing desired server state in readable YAML and applying it consistently over standard SSH—without installing any daemon or agent on target machines.',
      definition:
        'Ansible is an open-source, agentless IT automation and configuration management engine that uses SSH (Linux/Unix) or WinRM (Windows) to push self-contained execution modules to managed nodes, verify current state, apply only required changes (idempotency), and return structured JSON results to the control node.',
      whyNeeded:
        'Unlike older configuration management tools (Puppet, Chef) that required dedicated master servers, PKI certificates, and resident Ruby/Java agents consuming memory on every node, Ansible requires only Python and SSH on Linux managed nodes. This drastically simplifies bootstrapping fresh EC2 instances, Azure VMs, on-prem bare metal, and CI/CD runners, while keeping infrastructure changes auditable in Git.',
      howItWorksInternally:
        'When you execute `ansible` or `ansible-playbook`, the control node parses `ansible.cfg`, builds the host inventory graph, compiles plays into tasks, and spawns worker processes equal to `forks` (default 5). For each host and task, Ansible compiles a Python script (AnsiballZ wrapper) combining the module code, arguments, and module_utils, transfers it over SSH/SFTP (or pipelined stdin when `pipelining = True`) into the remote user’s `~/.ansible/tmp/` directory, executes it with Python, captures the JSON stdout (`changed`, `failed`, `rc`, `stdout`, `diff`), and deletes the temporary directory. Unless `gather_facts: false` is set, Ansible first runs the `setup` module to populate `ansible_facts` (OS family, IPv4 addresses, CPU count, RAM, mounts, kernel version).',
      architecture:
        'Control Node (Linux/WSL2/CI Runner with `ansible-core`) → Inventory & Vars → Playbook & Roles → Connection Plugin (`ssh` with ControlMaster/ControlPersist) → Managed Nodes (Python 3 + OpenSSH, zero background agent). For Windows targets, WinRM or OpenSSH replaces standard POSIX SSH. In enterprise setups, Ansible Automation Platform (AAP) or AWX wraps `ansible-core` with RBAC, job scheduling, and encrypted credentials.',
      components: [
        { name: 'Control Node', role: 'Machine where `ansible-core` is installed and commands/playbooks are executed (never native Windows; use WSL2).' },
        { name: 'Managed Node', role: 'Target host (Linux server, container, VM, network device) managed over SSH with Python 3 installed.' },
        { name: 'Inventory', role: 'List of managed nodes organized into logical groups (`web`, `db`, `prod`) with host/group variables.' },
        { name: 'Modules', role: 'Discrete, idempotent execution units (`ansible.builtin.apt`, `service`, `copy`, `user`, `lineinfile`) bundled into Collections.' },
        { name: 'Plugins', role: 'Control-node extensions for connections, callbacks, lookups, filters, and dynamic inventories.' },
        { name: 'Facts (`ansible_facts`)', role: 'Host telemetry discovered by `setup` at play start and usable in conditionals and Jinja2 templates.' },
      ],
      realWorldUseCases: [
        'Applying CIS Linux security benchmarks and SSH hardening across 200 newly provisioned EC2 or Azure VM instances.',
        'Configuring Kubernetes worker prerequisites (sysctl flags, disabling swap, installing `containerd`) before `kubeadm init`.',
        'Rolling zero-downtime OS patching and kernel updates using `serial: 2` and load balancer drain hooks.',
        'Installing Prometheus `node_exporter` and Fluent Bit agents consistently across hybrid on-prem and cloud fleets.',
        'Managing immutable golden image builds by invoking Ansible as a Packer provisioner.',
      ],
      detailedExplanation:
        'Idempotency is the foundational principle of Ansible: running a playbook once configures the system to the desired state (`changed=N`), and running it a second time with no input changes makes zero modifications (`changed=0, ok=N`). Built-in declarative modules like `apt`, `user`, `file`, `copy`, `template`, and `systemd` check current state before mutating anything.\n\nBy contrast, imperative escape-hatch modules (`command`, `shell`, `raw`) always report `changed` unless guarded with `creates:`, `removes:`, or `changed_when:`. Engineers frequently misuse `shell` when a native module exists, breaking idempotency and auditability.\n\nUnderstanding the boundary between Terraform and Ansible prevents anti-patterns: Terraform excels at stateful CRUD lifecycle of cloud infrastructure (VPCs, subnets, load balancers, VMs, RDS, EKS) using a state file. Ansible excels at stateless procedural/declarative configuration inside those VMs (OS packages, config files, systemd services, users, firewall rules). In production, Terraform outputs host IPs or tags, and Ansible consumes them via dynamic inventory.',
      practicalImplementation:
        'Install Ansible inside WSL2 Ubuntu using a Python virtual environment or `apt` (preferring `pip` or `pipx` for up-to-date `ansible-core` and collections). Always keep a project-local `ansible.cfg` in your repository root so every teammate and CI runner uses identical SSH multiplexing, retry disabling, output formatting, and inventory defaults. Notice that Ansible ignores `ansible.cfg` inside world-writable directories (like `/mnt/c/...` on WSL2) for security—keep all Ansible repos inside your native Linux home directory (`~/devops-labs/`).',
      commands: [
        {
          command: 'ansible --version',
          description: 'Inspect installed Ansible Core version, config file path, Python version, and collection paths.',
          explanation: 'Always check which `ansible.cfg` is active because Ansible stops at the first matching config file in precedence order (`ANSIBLE_CONFIG` → `./ansible.cfg` → `~/.ansible.cfg` → `/etc/ansible/ansible.cfg`).',
          expectedOutput: 'ansible [core 2.16.x]\n  config file = /home/user/ansible-lab/ansible.cfg\n  configured module search path = [...]\n  python version = 3.12.x',
        },
        {
          command: 'ansible all -m ansible.builtin.ping',
          description: 'Verify SSH connectivity and remote Python availability across all inventory hosts.',
          explanation: 'Unlike ICMP `ping`, `ansible.builtin.ping` actually establishes SSH, uploads a tiny Python module, runs it, and returns `pong`.',
          expectedOutput: 'web-01 | SUCCESS => {\n    "changed": false,\n    "ping": "pong"\n}',
        },
        {
          command: 'ansible web-01 -m ansible.builtin.setup -a "filter=ansible_distribution*"',
          description: 'Gather OS distribution facts for a single host using a fact filter.',
          explanation: 'Filtering prevents hundreds of lines of JSON output and lets you quickly discover exact fact keys for `when:` conditions and Jinja2 templates.',
          expectedOutput: 'web-01 | SUCCESS => {\n    "ansible_facts": {\n        "ansible_distribution": "Ubuntu",\n        "ansible_distribution_release": "jammy",\n        "ansible_distribution_version": "22.04"\n    }\n}',
        },
        {
          command: 'ansible-doc ansible.builtin.user',
          description: 'Read offline module documentation, parameters, and examples right in the terminal.',
          explanation: 'Faster and more accurate than searching outdated blog posts because it matches your exact installed `ansible-core` version.',
          expectedOutput: '> ANSIBLE.BUILTIN.USER (/usr/lib/python3/...)\n  Manage user accounts and user attributes.\nOPTIONS (= is mandatory): ...',
        },
      ],
      configurationExamples: [
        {
          title: 'Production-Ready Local ansible.cfg',
          filename: 'ansible.cfg',
          language: 'ini',
          code: `[defaults]
inventory          = inventory/hosts.yml
roles_path         = roles
host_key_checking  = True
retry_files_enabled = False
forks              = 10
timeout            = 30
stdout_callback    = yaml
interpreter_python = auto_silent

[ssh_connection]
pipelining         = True
ssh_args           = -o ControlMaster=auto -o ControlPersist=60s -o ServerAliveInterval=30`,
          explanation: 'Configures YAML inventory defaults, clean readable YAML stdout callbacks, SSH multiplexing (`ControlPersist=60s`) for dramatic speedups, and `pipelining = True` to cut SSH round-trips in half. Keep `host_key_checking = True` in production (use `known_hosts` properly instead of disabling security checks).',
        },
      ],
      commonErrors: [
        {
          error: 'Ansible is being run in a world writable directory, ignoring it as an ansible.cfg source',
          cause: 'Running Ansible inside `/mnt/c/...` on WSL2 where Windows mounts files with `777` permissions.',
          fix: 'Move the project into your native WSL2 home directory (e.g., `~/projects/ansible-lab`) and verify permissions with `chmod 755 .`.',
        },
        {
          error: '/bin/sh: 1: /usr/bin/python: not found',
          cause: 'Managed node lacks Python 3 or has it in a non-standard location.',
          fix: 'Install `python3` using `raw` module in a bootstrap play or set `ansible_python_interpreter: /usr/bin/python3`.',
        },
        {
          error: 'Failed to connect to the host via ssh: Host key verification failed',
          cause: 'Remote host fingerprint is missing from `~/.ssh/known_hosts` or the container was recreated with a new host key.',
          fix: 'Scan the new key with `ssh-keyscan -p <port> <host> >> ~/.ssh/known_hosts` (for ephemeral Docker labs, clear the old key with `ssh-keygen -R "[localhost]:2221"`).',
        },
      ],
      troubleshooting: [
        'Re-run failing commands with `-vvv` (connection/SSH debug) or `-vvvv` to inspect the exact OpenSSH command, identity file, and remote stderr.',
        'Test raw SSH manually first (`ssh -i ~/.ssh/id_ed25519 -p 2221 ansible@127.0.0.1`) before debugging Ansible.',
        'Verify `ansible-config dump --only-changed` to confirm which config overrides are actually active.',
        'Disable fact gathering (`gather_facts: false`) only when bootstrapping Python or running pure API tasks without OS facts.',
      ],
      securityBestPractices: [
        'Never disable `host_key_checking` globally in production—populate `known_hosts` via Terraform outputs, SSH CA certificates, or `ssh-keyscan` during immutable builds.',
        'Keep `ansible.cfg` in a non-world-writable directory and pin collection versions in `requirements.yml`.',
        'Never embed plaintext SSH private keys or passwords inside repositories; use `ssh-agent` or CI secret stores.',
        'Use FQCNs (Fully Qualified Collection Names like `ansible.builtin.copy` instead of `copy`) to prevent module shadowing collisions.',
      ],
      awsExamples: {
        title: 'Ansible over AWS Systems Manager Session Manager (Zero Open Port 22)',
        description: 'In hardened AWS VPCs, engineers eliminate SSH port 22 completely by running Ansible via the `amazon.aws.aws_ssm` connection plugin.',
        example: `ansible_connection: amazon.aws.aws_ssm
ansible_aws_ssm_region: ap-south-1
ansible_aws_ssm_bucket_name: my-org-ansible-ssm-temp`,
      },
      azureEquivalents: {
        title: 'Ansible on Azure VMs via Bastion or Run Command',
        description: 'On Azure, private VMs are managed through an Azure Bastion jump box (`ProxyCommand`), private ExpressRoute/VPN control node, or `azure.azcollection` modules.',
        example: `ansible_ssh_common_args: '-o ProxyJump=azureuser@<bastion-public-ip>'
ansible_python_interpreter: /usr/bin/python3`,
      },
      interviewQuestions: [
        {
          question: 'Why is Ansible called agentless, and what does it still require on managed Linux nodes?',
          answer: 'Ansible does not require a persistent daemon or agent service running on managed nodes. The control node connects over SSH on demand, executes temporary Python modules, and cleans them up. Managed Linux nodes only need an SSH server, a user account (with sudo if escalating), and Python 3 (except for the `raw` module).',
        },
        {
          question: 'How does Ansible guarantee idempotency, and which modules break it?',
          answer: 'Native modules inspect current target state before making edits and return `changed: false` when state already matches. Imperative modules like `shell`, `command`, and `raw` always report `changed: true` unless paired with `creates`, `removes`, or `changed_when` guards.',
        },
      ],
      practicalAssignment: {
        title: 'Control Node Audit & Fact Exploration',
        objective: 'Validate your local WSL2 Ansible installation and inspect gathered facts.',
        steps: [
          'Check `ansible --version` and `ansible-config dump --only-changed`.',
          'Run `ansible localhost -c local -m ansible.builtin.ping`.',
          'Run `ansible localhost -c local -m ansible.builtin.setup -a "filter=ansible_memtotal_mb"` and record your WSL2 RAM limit.',
          'Read `ansible-doc ansible.builtin.service` and note the difference between `state: restarted` and `state: reloaded`.',
        ],
        deliverable: 'Terminal output confirming Ansible core version, localhost ping `pong`, and WSL2 memory fact.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'd13-l2',
      dayNumber: 13,
      orderIndex: 2,
      title: 'Inventories (INI, YAML, Dynamic AWS & Azure) & Ad-Hoc Commands',
      summary: 'Model complex server topologies using INI and YAML inventories, auto-discover cloud VMs with AWS and Azure dynamic inventory plugins, and run targeted ad-hoc commands.',
      durationMinutes: 55,
      skills: ['Ansible', 'AWS', 'Azure', 'Linux'],
      introduction:
        'Static IP spreadsheets rot the same afternoon autoscaling kicks in. Modern teams mix clean YAML inventories for stable local/on-prem hosts with dynamic cloud inventory plugins that query AWS EC2 or Azure VM APIs at runtime and automatically group instances by tags, region, and environment.',
      definition:
        'An Ansible inventory is a structured catalog of managed hosts, logical host groups, parent/child group hierarchies, and host/group variables. Ad-hoc commands are single-task CLI invocations (`ansible <pattern> -m <module> -a "<args>"`) ideal for rapid diagnostics, one-off remediation, and verifying connectivity without writing a full playbook.',
      whyNeeded:
        'Static inventories keep local labs and small environments transparent, while dynamic inventories prevent outages caused by stale IPs in autoscaling groups (AWS ASG / Azure VMSS). Host patterns (`web:&prod:!canary`) allow surgical execution across hundreds of servers.',
      howItWorksInternally:
        'Ansible parses inventory sources in order specified by `-i` (which can be a file OR a directory combining static and dynamic files). Dynamic inventory plugins must end in `.aws_ec2.yml` (AWS) or `.azure_rm.yml` (Azure) and implement the inventory plugin contract: Ansible calls `boto3` (`ec2:DescribeInstances`) or Azure SDK (`compute.virtual_machines.list_all`), filters instances (e.g., running state only), constructs hostnames/IPs via `compose`, and synthesizes groups automatically via `keyed_groups`. `ansible-inventory --graph` prints the resolved tree before you touch a single host.',
      architecture:
        'Static (`inventory/hosts.yml`) + Dynamic (`inventory/aws_ec2.yml` or `inventory/azure_rm.yml`) → Merged In-Memory Host Graph → Group/Host Vars Resolution (`group_vars/`, `host_vars/`) → Host Pattern Filter (`--limit`, intersections `:&`, exclusions `:!`).',
      components: [
        { name: 'Default Groups (`all`, `ungrouped`)', role: 'Implicit root groups created automatically by Ansible for every inventory.' },
        { name: 'Children Groups', role: 'Parent groups (e.g., `production: children: [web, db]`) enabling nested variable inheritance.' },
        { name: 'Dynamic Inventory Plugin', role: 'Queries AWS EC2 or Azure RM APIs live to discover ephemeral VMs and group them by cloud tags.' },
        { name: 'Host Patterns', role: 'Targeting expressions like `web`, `web[0:1]`, `web:db` (union), `web:&prod` (intersection), `all:!db` (exclusion).' },
      ],
      realWorldUseCases: [
        'Auto-grouping AWS EC2 instances by `tag:Environment` and `tag:Role` so newly scaled instances get configured without editing Git.',
        'Targeting only `staging` Azure VMs tagged `os=ubuntu` during canary patching.',
        'Running an urgent `ansible all -m ansible.builtin.shell -a "df -h"` disk check during a P1 alert.',
        'Validating `ansible-inventory --graph` in CI before running deployment playbooks.',
      ],
      detailedExplanation:
        'Prefer YAML inventory format over INI in production teams: YAML enforces strict quoting/typing (so booleans and integers aren’t accidentally parsed as strings), supports nested `children:` cleanly, and matches playbook syntax.\n\nFor AWS dynamic inventory, install `amazon.aws` collection and `boto3`. Name your file `aws_ec2.yml` and ensure the plugin name is `amazon.aws.aws_ec2`. Use `filters:` to include only `instance-state-name: running` so stopped instances don’t cause SSH timeouts. Use `compose:` to map `ansible_host` to `private_ip_address` (inside VPC/SSM) or `public_ip_address`.\n\nFor Azure dynamic inventory, install `azure.azcollection` and name the file `azure_rm.yml` with `plugin: azure.azcollection.azure_rm`. Authenticate via Managed Identity, Service Principal, or `az login` (`auth_source: auto`). Group VMs using `keyed_groups` on `tags.env` or `location`.\n\nRemember: ad-hoc commands are awesome for quick read-only inspection and one-off fixes, but any repeatable configuration change belongs in a version-controlled playbook.',
      practicalImplementation:
        'Separate inventories by environment (`inventory/local/hosts.yml`, `inventory/staging/aws_ec2.yml`, `inventory/prod/aws_ec2.yml`) and run `ansible-inventory -i <path> --graph --vars` before executing destructive tasks. Always pass `--limit` when testing a change against a single canary host.',
      commands: [
        {
          command: 'ansible-inventory -i inventory/local/hosts.yml --graph',
          description: 'Visualize the complete resolved host group hierarchy.',
          explanation: 'Confirms parent/child groups and ensures no host accidentally landed in `ungrouped` before running a playbook.',
          expectedOutput: '@all:\n  |--@ungrouped:\n  |--@web:\n  |  |--web-01\n  |  |--web-02\n  |--@app:\n     |--app-01',
        },
        {
          command: 'ansible "web:&prod" -m ansible.builtin.command -a "uptime" --one-line',
          description: 'Ad-hoc intersection pattern targeting only hosts in BOTH `web` and `prod` groups.',
          explanation: 'Prevents accidentally executing production commands against staging web servers.',
          expectedOutput: 'web-01 | CHANGED | rc=0 | (stdout) 10:15:02 up 12 days,  load average: 0.08, 0.05, 0.01',
        },
        {
          command: 'ansible web -b -m ansible.builtin.apt -a "name=htop state=present update_cache=yes"',
          description: 'Install a package declaratively across the `web` group with sudo (`-b`).',
          explanation: 'Demonstrates privilege escalation (`-b` / `--become`) and idempotent package management in a single command.',
          expectedOutput: 'web-01 | CHANGED => { "changed": true, ... }\nweb-02 | CHANGED => { "changed": true, ... }',
        },
        {
          command: 'ansible all -m ansible.builtin.copy -a "src=banner.txt dest=/etc/motd mode=0644" -b --check --diff',
          description: 'Preview a file copy with dry-run mode and unified diff.',
          explanation: '`--check --diff` lets you verify exact remote changes without mutating production servers.',
          expectedOutput: '--- before: /etc/motd\n+++ after: banner.txt\n@@ -0,0 +1 @@\n+Managed by Ansible',
        },
      ],
      configurationExamples: [
        {
          title: 'INI vs YAML Static Inventory (Local Docker Lab)',
          filename: 'inventory/local/hosts.yml',
          language: 'yaml',
          code: `all:
  children:
    web:
      hosts:
        web-01:
          ansible_port: 2221
        web-02:
          ansible_port: 2222
    app:
      hosts:
        app-01:
          ansible_port: 2223
  vars:
    ansible_host: 127.0.0.1
    ansible_user: ansible
    ansible_ssh_private_key_file: ~/.ssh/ansible_lab_ed25519
    ansible_python_interpreter: /usr/bin/python3`,
          explanation: 'Clean YAML inventory mapping three local Docker SSH containers on localhost ports 2221–2223 into `web` and `app` groups with shared SSH defaults.',
        },
        {
          title: 'AWS EC2 Dynamic Inventory Plugin',
          filename: 'inventory/prod/aws_ec2.yml',
          language: 'yaml',
          code: `plugin: amazon.aws.aws_ec2
regions:
  - ap-south-1
filters:
  instance-state-name: running
  tag:ManagedBy: terraform
keyed_groups:
  - key: tags.Environment
    prefix: env
    separator: "_"
  - key: tags.Role
    prefix: role
    separator: "_"
compose:
  ansible_host: private_ip_address`,
          explanation: 'Dynamically discovers running EC2 instances tagged `ManagedBy=terraform`, groups them into `env_prod`, `role_web`, etc., and connects via private IP (pair with SSM or VPN).',
        },
        {
          title: 'Azure RM Dynamic Inventory Plugin',
          filename: 'inventory/prod/azure_rm.yml',
          language: 'yaml',
          code: `plugin: azure.azcollection.azure_rm
auth_source: auto
include_vm_resource_groups:
  - rg-cloudpulse-prod
conditional_groups:
  web: "'web' in (tags.role | default(''))"
  app: "'app' in (tags.role | default(''))"
keyed_groups:
  - key: location
    prefix: az
hostvar_expressions:
  ansible_host: private_ipv4_addresses | first`,
          explanation: 'Queries Azure Resource Manager to discover Ubuntu VMs in `rg-cloudpulse-prod`, grouping them dynamically by Azure tag and region.',
        },
      ],
      commonErrors: [
        {
          error: 'Parsed inventory/aws_ec2.yml with ini plugin / Failed to load plugin',
          cause: 'Missing `.aws_ec2.yml` suffix or `amazon.aws` collection / `boto3` not installed.',
          fix: 'Install `ansible-galaxy collection install amazon.aws && pip install boto3 botocore`, and ensure filename ends with `aws_ec2.yml`.',
        },
        {
          error: 'Could not match supplied host pattern, ignoring: prod-web',
          cause: 'Typo in group/host name or forgetting `-i <inventory>` flag.',
          fix: 'Verify exact group names using `ansible-inventory -i <path> --graph`.',
        },
      ],
      troubleshooting: [
        'Use `ansible-inventory --list` to verify merged variables including `group_vars` and `host_vars`.',
        'When testing dynamic inventory scripts, always run `--graph` with `ANSIBLE_DEBUG=1` if AWS/Azure auth fails.',
        'Watch out for YAML quoting of port numbers, passwords starting with `!`, or strings like `yes`/`no`.',
      ],
      securityBestPractices: [
        'Use IAM Instance Profiles / OIDC / Managed Identities instead of embedding AWS/Azure secret keys in inventory configs.',
        'Restrict EC2/Azure dynamic inventory discovery to specific `resource_groups` or `tag:ManagedBy` filters with read-only IAM policies (`ec2:DescribeInstances`).',
        'Never store secrets directly inside `hosts.yml`—use Vault-encrypted `group_vars/all/vault.yml`.',
      ],
      awsExamples: {
        title: 'Tag-Driven EC2 Group Filtering',
        description: 'Pair Terraform `tags` (`Environment`, `Role`, `PatchGroup`) with `aws_ec2` `keyed_groups` for zero-touch inventory management.',
        example: `ansible-playbook -i inventory/prod/aws_ec2.yml site.yml --limit "env_prod:&role_web"`,
      },
      azureEquivalents: {
        title: 'Azure VM Tagging with azure_rm Inventory',
        description: 'Query only running VMs inside a dedicated resource group with `az_login` or Managed Identity.',
        example: `ansible-inventory -i inventory/prod/azure_rm.yml --graph`,
      },
      interviewQuestions: [
        {
          question: 'When would you choose dynamic inventory over static inventory?',
          answer: 'Static inventories work best for fixed local labs, jump hosts, or bare-metal appliances. Dynamic inventories (`aws_ec2`, `azure_rm`) are essential in cloud autoscaling environments where instances are constantly created, replaced, and assigned new IPs.',
        },
        {
          question: 'How do you target all servers in `web` that are NOT in `canary`?',
          answer: 'Use the exclusion host pattern: `ansible "web:!canary" ...` or pass `--limit "web:!canary"` to `ansible-playbook`.',
        },
      ],
      practicalAssignment: {
        title: 'Build Static & Dynamic Inventory Blueprints',
        objective: 'Create a valid YAML inventory and verify grouping patterns.',
        steps: [
          'Write `inventory/local/hosts.yml` with `web` and `app` groups.',
          'Run `ansible-inventory -i inventory/local/hosts.yml --graph --vars`.',
          'Write a reference `inventory/prod/aws_ec2.yml` and `azure_rm.yml` documenting tag filters.',
        ],
        deliverable: 'Screenshot/output of `ansible-inventory --graph` showing `web` and `app` hierarchies.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd13-l3',
      dayNumber: 13,
      orderIndex: 3,
      title: 'Playbooks, Variables, Precedence Rules & Ansible Vault',
      summary: 'Author declarative YAML playbooks with loops, conditionals, registers, error handling, deterministic variable precedence, and AES-256 encrypted secrets via Ansible Vault.',
      durationMinutes: 65,
      skills: ['Ansible', 'Linux', 'AWS', 'Azure'],
      introduction:
        'Ad-hoc commands solve emergencies; playbooks build repeatable systems. A playbook captures the complete desired lifecycle of one or more server tiers—packages, users, config files, secrets, health checks—as auditable, peer-reviewed YAML in Git.',
      definition:
        'An Ansible playbook is an ordered list of plays mapping host groups to sequential tasks, variables, handlers, and roles. Ansible Vault is a built-in AES-256 encryption utility that encrypts entire YAML files or individual inline variable values so secrets can safely live in Git.',
      whyNeeded:
        'Complex environments require overriding defaults per environment (dev vs prod), per region, and per host without duplicating playbooks. Ansible’s 22-level variable precedence system guarantees deterministic overrides, while Vault prevents plaintext database passwords, API tokens, and TLS keys from leaking into Git history.',
      howItWorksInternally:
        'Ansible executes plays sequentially and executes each task across all targeted hosts in batches (`forks`) before moving to the next task (default `linear` strategy). Task return values captured via `register:` become host-scoped variables usable in subsequent `when:` conditionals or `ansible.builtin.assert` checks. During Vault execution, the control node prompts for or reads the vault password (via `--ask-vault-pass`, `--vault-password-file`, or Vault IDs) and decrypts `$ANSIBLE_VAULT;1.1;AES256` blobs strictly in memory—never writing decrypted copies to disk.',
      architecture:
        'Playbook (`site.yml`) → Plays (Host Group + `become` + `vars`) → Pre-tasks → Roles → Tasks (`loop`, `when`, `register`, `block/rescue/always`) → Post-tasks → Vault In-Memory Decryption (AES-256).',
      components: [
        { name: 'Play', role: 'Binds a target host pattern (`hosts: web`) with execution rules (`become`, `serial`, `vars`, `tasks`).' },
        { name: 'Task', role: 'Single named module invocation with idempotent parameters and optional `when`, `loop`, `tags`, and `notify`.' },
        { name: 'Register & Conditionals', role: 'Saves module JSON output (`register: result`) to gate follow-up tasks (`when: result.changed`).' },
        { name: 'Blocks (`block/rescue/always`)', role: 'Structured try/catch/finally error handling for safe rollbacks and cleanup.' },
        { name: 'Ansible Vault', role: 'AES-256 encryption for secret variable files (`vault.yml`) or single strings (`encrypt_string`).' },
      ],
      realWorldUseCases: [
        'Using `block/rescue/always` to roll back an Nginx config change if `nginx -t` fails.',
        'Passing `-e "app_version=2.4.1"` extra-vars from GitHub Actions or Jenkins to deploy a pinned release.',
        'Separating public non-secret defaults (`group_vars/prod/vars.yml`) from Vault-encrypted credentials (`group_vars/prod/vault.yml`).',
        'Running selective maintenance tasks with `--tags ssh,firewall` or skipping slow package updates with `--skip-tags apt_upgrade`.',
      ],
      detailedExplanation:
        'You do not need to memorize all 22 Ansible variable precedence levels, but memorize the critical hierarchy from LOWEST to HIGHEST:\n1. Role `defaults/main.yml` (lowest — designed to be overridden)\n2. Inventory `group_vars/all` → `group_vars/<group>`\n3. Inventory `host_vars/<host>`\n4. Playbook `vars:` and `vars_files:`\n5. Host facts / `set_fact`\n6. Role `vars/main.yml` and `include_vars`\n7. Extra vars passed via CLI `-e` / `--extra-vars` (ALWAYS WINS — level 22!).\n\nFor secrets management with Vault, the clean pattern is prefixing encrypted keys with `vault_` inside `group_vars/prod/vault.yml` (e.g., `vault_db_password: ...`) and referencing them inside unencrypted `group_vars/prod/vars.yml` (`db_password: "{{ vault_db_password }}"`). This keeps variable names searchable in Git PR diffs while keeping every actual secret AES-256 encrypted. Add `no_log: true` on any task handling passwords, tokens, or private keys so secrets never print in CI logs or `-vvv` output.',
      practicalImplementation:
        'Always validate playbooks with `ansible-playbook --syntax-check`, lint with `ansible-lint`, and dry-run with `--check --diff` before applying. Use `vault-id` labels (`prod@prompt` or `prod@~/.vault_pass`) in multi-environment repos so staging and production never share a single Vault password.',
      commands: [
        {
          command: 'ansible-playbook site.yml --syntax-check',
          description: 'Validate YAML syntax and playbook structure without connecting to any host.',
          explanation: 'Fast CI gate to catch indentation errors, duplicate keys, or invalid directives before execution.',
          expectedOutput: 'playbook: site.yml',
        },
        {
          command: 'ansible-vault create group_vars/all/vault.yml',
          description: 'Create a new AES-256 encrypted YAML file in your editor.',
          explanation: 'Encrypts contents on save so plaintext never touches the Git working tree.',
          expectedOutput: 'New Vault password: \nConfirm New Vault password: ',
        },
        {
          command: 'ansible-vault encrypt_string "SuperSecretDbPass!" --name "vault_db_password"',
          description: 'Encrypt a single inline secret value while keeping surrounding YAML readable.',
          explanation: 'Lets reviewers audit non-sensitive config keys in Git PRs while encrypting only sensitive fields.',
          expectedOutput: 'vault_db_password: !vault |\n          $ANSIBLE_VAULT;1.1;AES256\n          396231343...',
        },
        {
          command: 'ansible-playbook site.yml --vault-password-file ~/.vault_pass --tags nginx --check --diff',
          description: 'Dry-run only `nginx`-tagged tasks using an encrypted Vault file.',
          explanation: 'Combines tag filtering, Vault decryption, and safe diff previewing.',
          expectedOutput: 'PLAY RECAP *********************************************************************\nweb-01 : ok=5  changed=1  unreachable=0  failed=0',
        },
      ],
      configurationExamples: [
        {
          title: 'Idempotent Playbook with Variables, Register, Loop & Block/Rescue',
          filename: 'playbooks/app_config.yml',
          language: 'yaml',
          code: `---
- name: Configure Ubuntu web tier with safety checks
  hosts: web
  become: true
  vars:
    required_packages:
      - curl
      - jq
      - ufw
      - nginx
    app_port: 8080

  tasks:
    - name: Ensure baseline packages are installed
      ansible.builtin.apt:
        name: "{{ required_packages }}"
        state: present
        update_cache: true
        cache_valid_time: 3600
      tags: [packages]

    - name: Safely apply API token secret without logging
      ansible.builtin.copy:
        content: "APP_TOKEN={{ vault_app_token | default('local-dev-only') }}\n"
        dest: /etc/cloudpulse.env
        owner: root
        group: www-data
        mode: "0640"
      no_log: true
      tags: [secrets]

    - name: Validate Nginx configuration with rollback guard
      block:
        - name: Test Nginx syntax
          ansible.builtin.command: nginx -t
          changed_when: false
          register: nginx_check
      rescue:
        - name: Log diagnostic message on syntax failure
          ansible.builtin.debug:
            msg: "Nginx validation failed on {{ inventory_hostname }}! Restoring backup."
        - name: Fail explicitly after alert
          ansible.builtin.fail:
            msg: "Aborting deployment due to invalid Nginx configuration."
      always:
        - name: Confirm validation task finished
          ansible.builtin.debug:
            msg: "Config validation completed for {{ inventory_hostname }}"
      tags: [nginx]`,
          explanation: 'Demonstrates list-based apt installation (much faster than looping one package at a time), `cache_valid_time` for speed, `no_log: true` for secret protection, `changed_when: false` for read-only command idempotency, and `block/rescue/always`.',
        },
      ],
      commonErrors: [
        {
          error: 'Attempting to decrypt but no vault secrets found',
          cause: 'Playbook references a Vault-encrypted file or string without `--ask-vault-pass` or `--vault-password-file`.',
          fix: 'Pass `--ask-vault-pass` or configure `vault_password_file` via environment variable `ANSIBLE_VAULT_PASSWORD_FILE` (never commit the password file!).',
        },
        {
          error: 'The field `vars` is supposed to be a dictionary / YAML mapping error',
          cause: 'Incorrect indentation or unquoted Jinja2 expressions starting a YAML value (`key: {{ var }}`).',
          fix: 'Always double-quote values starting with Jinja2 braces: `key: "{{ var }}"`.',
        },
      ],
      troubleshooting: [
        'Use `ansible-playbook --step` to interactively confirm each task during debugging.',
        'Inspect runtime variable values with `ansible.builtin.debug: var=my_var` (never for secrets).',
        'Use `no_log: true` cautiously during initial debugging—temporarily check exit status via `register` without printing the secret.',
      ],
      securityBestPractices: [
        'Always add `no_log: true` to tasks setting passwords, writing API tokens, or calling cloud secrets APIs.',
        'Commit `.vault_pass` to `.gitignore` immediately; rotate Vault passwords with `ansible-vault rekey` whenever an engineer leaves the team.',
        'In CI/CD pipelines, inject the Vault password from GitHub Actions Secrets, Jenkins Credentials, or Azure Key Vault into a temporary `0600` file deleted in `post { always }`.',
      ],
      awsExamples: {
        title: 'Fetching Secrets Dynamically from AWS Secrets Manager',
        description: 'Avoid duplicating production secrets in Ansible Vault by pulling live rotated values via AWS lookup plugins.',
        example: `db_password: "{{ lookup('amazon.aws.aws_secret', 'prod/cloudpulse/db', region='ap-south-1') }}"`,
      },
      azureEquivalents: {
        title: 'Fetching Secrets Dynamically from Azure Key Vault',
        description: 'Integrate Azure Key Vault directly using `azure.azcollection.azure_keyvault_secret` lookup plugin.',
        example: `db_password: "{{ lookup('azure.azcollection.azure_keyvault_secret', 'db-password', vault_url='https://kv-cloudpulse.vault.azure.net/') }}"`,
      },
      interviewQuestions: [
        {
          question: 'Which Ansible variable source has the highest precedence?',
          answer: 'Extra variables passed on the command line via `-e` or `--extra-vars` always override all other variable sources (defaults, group_vars, host_vars, playbook vars, role vars, and facts).',
        },
        {
          question: 'How do you prevent secret values from leaking in Ansible console output and CI logs?',
          answer: 'Encrypt secrets with Ansible Vault (or pull from AWS Secrets Manager / Azure Key Vault at runtime) AND set `no_log: true` on every task that manipulates sensitive values.',
        },
      ],
      practicalAssignment: {
        title: 'Vault Secret & Variable Precedence Drill',
        objective: 'Practice encrypting secrets and proving `-e` overrides `group_vars` and `defaults`.',
        steps: [
          'Create `group_vars/all/vault.yml` using `ansible-vault create`.',
          'Add `vault_api_key: "demo-secret-123"`.',
          'Write a playbook task that references `{{ vault_api_key }}` with `no_log: true` and prints a non-secret `env_name` variable.',
          'Run once with defaults and once with `-e "env_name=staging"` to confirm precedence.',
        ],
        deliverable: 'Encrypted `vault.yml` header (starting with `$ANSIBLE_VAULT;1.1;AES256`) and playbook run output.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd13-l4',
      dayNumber: 13,
      orderIndex: 4,
      title: 'Jinja2 Templates, Handlers, Notify & Idempotent Configuration',
      summary: 'Generate environment-specific configs with Jinja2 templates and trigger graceful service reloads only when underlying files actually change.',
      durationMinutes: 55,
      skills: ['Ansible', 'Linux', 'Networking'],
      introduction:
        'Static `copy` modules break down as soon as Nginx needs each server’s unique hostname, CPU worker count, or environment-specific upstream backend. Combining Jinja2 templates (`.j2`) with `notify` handlers lets you generate dynamic, validated configs and reload services with zero unnecessary downtime.',
      definition:
        'Jinja2 is Python’s templating engine embedded in Ansible (`ansible.builtin.template`) to dynamically render configuration files using variables, `ansible_facts`, loops, conditionals, and filters. Handlers are special tasks executed only once at the end of a play—and ONLY when triggered (`notify`) by a task that actually reported `changed: true`.',
      whyNeeded:
        'Restarting Nginx or PostgreSQL unconditionally on every playbook run causes avoidable traffic blips and broken connections. Handlers guarantee services reload strictly when a configuration file, TLS certificate, or unit file changes, and even if five tasks notify the same handler, it runs just once.',
      howItWorksInternally:
        'When `ansible.builtin.template` runs, Jinja2 compiles and renders the `.j2` template on the **control node** (not the target host), computes its SHA-1 checksum, and compares it against the remote destination checksum. If identical, nothing is transferred and `changed: false` is returned (so handlers are NOT triggered). If different, Ansible optionally validates the temporary file using the `validate:` parameter (e.g., `nginx -t -c %s` or `visudo -cf %s`), atomically replaces the target, records `changed: true`, and queues any `notify:` handler name in the host’s handler queue. At the end of the play (or immediately on `meta: flush_handlers`), queued handlers execute in the exact order they are defined—NOT the order they were notified.',
      architecture:
        'Control Node Template Render (`.j2` + vars + `ansible_facts`) → Checksum Compare → Optional `validate:` syntax check → Atomic File Replace → If `changed: true` → Queue `notify` Handler → Execute Once at End of Play (or `flush_handlers`).',
      components: [
        { name: 'Jinja2 Expressions `{{ }}`', role: 'Outputs variable values and filter pipelines (`{{ ansible_processor_vcpus | default(2) }}`).' },
        { name: 'Jinja2 Control Blocks `{% %}`', role: 'Supports `for` loops, `if/elif/else` branches, and whitespace trimming (`{%- -%}`).' },
        { name: '`validate:` Guard', role: 'Runs a syntax checker on the temp file before replacing live production configs.' },
        { name: 'Handlers & `listen:`', role: 'Event-driven tasks triggered by `notify` to restart/reload daemons once per play.' },
        { name: '`meta: flush_handlers`', role: 'Forces queued handlers to run immediately mid-play (e.g., restart DB before running migrations).' },
      ],
      realWorldUseCases: [
        'Rendering `/etc/nginx/sites-available/app.conf` with upstream servers generated dynamically from `groups["app"]`.',
        'Generating `/etc/ssh/sshd_config` validated with `validate: "/usr/sbin/sshd -t -f %s"` to prevent locking yourself out of production.',
        'Rendering Prometheus scrape target lists or HAProxy backends automatically as nodes join the inventory.',
        'Using `listen: "reload web stack"` to trigger both Nginx syntax test and graceful reload from a single notification.',
      ],
      detailedExplanation:
        'Two subtle Jinja2 traps trip up engineers constantly: first, `state: reloaded` vs `state: restarted`. Always prefer `reloaded` for daemons like Nginx, HAProxy, and sshd whenever configuration changes permit zero-downtime SIGHUP reloads. Second, if a playbook fails *before* reaching the end of the play, queued handlers do NOT run by default unless you run with `force_handlers: true`. Enable `force_handlers: true` when leaving a half-configured daemon would cause drift.\n\nAlso remember Jinja2 filters transform data cleanly without ugly shell pipes: `default()`, `upper`, `lower`, `regex_replace()`, `join(",")`, `to_nice_yaml`, `to_json`, `ipaddr()`, and `basename`. Always include a descriptive `# Managed by Ansible - Do not edit manually` banner comment at the top of generated config templates so operators know not to hand-edit them.',
      practicalImplementation:
        'Pair every critical config template (`sshd_config`, `nginx.conf`, `sudoers`) with a `validate:` command. That single line prevents bad templates from ever overwriting working production files.',
      commands: [
        {
          command: 'ansible-playbook playbooks/site.yml --check --diff --tags nginx',
          description: 'Preview the exact rendered Jinja2 output diff against the remote server before writing anything.',
          explanation: 'Shows line-by-line additions/removals produced by Jinja2 on each managed node without reloading Nginx.',
          expectedOutput: '--- before: /etc/nginx/conf.d/app.conf\n+++ after: /tmp/tmpXYZ/nginx.conf.j2\n+    server 127.0.0.1:8080;',
        },
        {
          command: 'ansible-playbook playbooks/site.yml --tags nginx',
          description: 'Apply template changes twice to verify handler runs on Run 1 and is skipped on Run 2.',
          explanation: 'Proves true idempotency: Run 2 shows `changed=0` and zero handler executions.',
          expectedOutput: 'Run 1: changed=2 (template + handler)\nRun 2: ok=2 changed=0 failed=0',
        },
      ],
      configurationExamples: [
        {
          title: 'Dynamic Nginx Reverse Proxy Template',
          filename: 'roles/nginx_app/templates/nginx.conf.j2',
          language: 'nginx',
          code: `# {{ ansible_managed }}
worker_processes {{ ansible_processor_vcpus | default(1) }};

events {
    worker_connections {{ nginx_worker_connections | default(1024) }};
}

http {
    server_tokens off;
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen {{ nginx_listen_port | default(80) }};
        server_name {{ nginx_server_name | default(inventory_hostname) }};

        location /healthz {
            access_log off;
            return 200 "healthy from {{ inventory_hostname }}\n";
            add_header Content-Type text/plain;
        }

        location / {
            root /var/www/html;
            index index.html;
        }
    }
}`,
          explanation: 'Adapts `worker_processes` to each host’s CPU count, disables version disclosure (`server_tokens off`), and injects `inventory_hostname` into `/healthz` so load balancer checks identify which node responded.',
        },
        {
          title: 'Template Task with Validation & Handler',
          filename: 'roles/nginx_app/tasks/main.yml',
          language: 'yaml',
          code: `- name: Deploy Nginx configuration from Jinja2 template
  ansible.builtin.template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
    owner: root
    group: root
    mode: "0644"
    validate: /usr/sbin/nginx -t -c %s
  notify: Reload nginx`,
          explanation: 'If the Jinja2 render produces broken Nginx syntax, `validate:` aborts BEFORE overwriting `/etc/nginx/nginx.conf`, keeping the server online.',
        },
      ],
      commonErrors: [
        {
          error: 'The requested handler "Reload Nginx" was not found',
          cause: 'Case sensitivity mismatch between `notify: Reload Nginx` and handler name `name: Reload nginx`.',
          fix: 'Ensure exact case match, or use `listen:` topic names for decoupled notifications.',
        },
        {
          error: 'AnsibleUndefinedVariable: `app_port` is undefined',
          cause: 'Template references a variable without a fallback default.',
          fix: 'Define the variable in `defaults/main.yml` or guard with `{{ app_port | default(8080) }}`.',
        },
      ],
      troubleshooting: [
        'If a handler did not run, check whether the notifying task actually reported `changed: true` AND whether a previous task failed.',
        'Remember that when a task with `notify` succeeds and changes state, wait until play end (or add `meta: flush_handlers`) before expecting the service to reflect new settings.',
        'Debug rendered template issues quickly using `-m ansible.builtin.template ... --check --diff`.',
      ],
      securityBestPractices: [
        'Always use `validate:` for `/etc/ssh/sshd_config`, `/etc/sudoers`, `/etc/nginx/nginx.conf`, and `/etc/haproxy/haproxy.cfg`.',
        'Set strict file modes (`0640` or `0600`) on templates containing credentials, TLS keys, or internal service endpoints.',
        'Avoid injecting untrusted user input into Jinja2 templates rendered with root privileges.',
      ],
      awsExamples: {
        title: 'Dynamic Upstream Config from EC2 Private IPs',
        description: 'Loop over dynamically discovered `groups["app"]` hosts inside a Jinja2 Nginx upstream template.',
        example: `{% for host in groups['app'] %}
    server {{ hostvars[host]['ansible_host'] }}:8080;
{% endfor %}`,
      },
      azureEquivalents: {
        title: 'Azure Private VM Backend Generation',
        description: 'Use the exact same `hostvars` Jinja2 loop with `azure_rm` dynamic inventory to render reverse proxy or Prometheus scrape configs.',
        example: `{% for host in groups['app'] %}
  - targets: ['{{ hostvars[host]["ansible_host"] }}:9100']
{% endfor %}`,
      },
      interviewQuestions: [
        {
          question: 'When does an Ansible handler execute, and how many times does it run if notified by three tasks?',
          answer: 'By default, a handler runs once at the end of the play even if notified by three separate tasks—and only if at least one notifying task reported `changed: true`. Handlers execute in definition order, not notification order.',
        },
        {
          question: 'Why should you pass `validate:` when templating `/etc/ssh/sshd_config`?',
          answer: 'Ansible renders the template to a temp file and executes `/usr/sbin/sshd -t -f %s` before replacing the live file. If the generated syntax is invalid, the task fails safely without locking administrators out of the server.',
        },
      ],
      practicalAssignment: {
        title: 'Idempotent Template + Handler Verification',
        objective: 'Prove that modifying a template variable triggers a single handler reload and re-running causes zero changes.',
        steps: [
          'Deploy `nginx.conf.j2` and verify `/healthz` returns the container hostname.',
          'Re-run the playbook immediately and verify `changed=0`.',
          'Override `nginx_listen_port` with `-e` and confirm the template changes AND the handler fires once.',
        ],
        deliverable: 'Two consecutive `PLAY RECAP` outputs proving Run 1 changed and Run 2 stayed idempotent (`changed=0`).',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'd13-l5',
      dayNumber: 13,
      orderIndex: 5,
      title: 'Roles (Galaxy Layout), SSH Hardening & Privilege Escalation (`become`)',
      summary: 'Refactor monolithic playbooks into reusable Galaxy-standard Ansible roles, harden Linux SSH daemons safely, and enforce least-privilege sudo escalation.',
      durationMinutes: 60,
      skills: ['Ansible', 'Linux', 'Networking', 'DevSecOps'],
      introduction:
        'A 500-line single-file playbook quickly becomes unmaintainable across teams. Roles break automation into clean, composable, versionable building blocks—one role for SSH hardening, one for Nginx, one for Docker, one for Prometheus `node_exporter`—so every project reuses battle-tested automation.',
      definition:
        'An Ansible Role is a standardized directory layout (defined by Ansible Galaxy) that encapsulates tasks, handlers, defaults, variables, templates, static files, and metadata into a reusable component. Privilege escalation (`become`) executes tasks as `root` or another service account via `sudo` without logging in directly as `root` over SSH.',
      whyNeeded:
        'Direct `root` SSH login with passwords is the #1 brute-force target on internet-facing Linux servers. Production baselines disable root login and password authentication, mandate Ed25519 keys, restrict allowed users/groups, and enforce non-root automation accounts using audited `sudo` (`become`). Roles make that baseline repeatable across every environment and team.',
      howItWorksInternally:
        'When a play lists `roles: [ssh_hardening, nginx_app]`, Ansible automatically discovers and loads each role’s `defaults/main.yml` (lowest precedence), `vars/main.yml` (higher precedence), `tasks/main.yml`, `handlers/main.yml`, `templates/`, `files/`, and `meta/main.yml` (role dependencies). When `become: true` is set, Ansible connects as the unprivileged SSH user (`ansible`), wraps the module invocation in `sudo -H -S -n -u root ...` (or `become_user: appuser`), and executes with minimal scope. Using task-level `become: true` instead of blanket play-level escalation keeps least privilege tight.',
      architecture:
        'Role (`roles/<name>/`) → `defaults/` (overridable API) + `vars/` (internal constants) + `tasks/` + `handlers/` + `templates/` + `files/` + `meta/` + `tests/` → Invoked via `site.yml` or pulled from Ansible Galaxy (`requirements.yml`).',
      components: [
        { name: '`defaults/main.yml`', role: 'Public, easily overridable role parameters (lowest precedence).' },
        { name: '`vars/main.yml`', role: 'Internal role constants rarely meant to be overridden by callers.' },
        { name: '`tasks/main.yml`', role: 'Entry point for role tasks (can include OS-specific files via `include_tasks`).' },
        { name: '`handlers/main.yml`', role: 'Event-driven daemon reload/restart tasks.' },
        { name: '`templates/` & `files/`', role: 'Auto-resolved Jinja2 templates (`.j2`) and static binary/config files.' },
        { name: '`meta/main.yml`', role: 'Galaxy metadata, supported OS versions, and role dependencies.' },
      ],
      realWorldUseCases: [
        'Applying a standardized `ssh_hardening` CIS baseline role across AWS EC2, Azure VMs, and on-prem Ubuntu hosts.',
        'Sharing vetted `geerlingguy.docker` or `prometheus.prometheus.node_exporter` roles across repos via `requirements.yml`.',
        'Separating DB administration tasks (`become_user: postgres`) from root package installation tasks (`become_user: root`).',
        'Testing roles in isolation using Molecule + Docker before merging into production branches.',
      ],
      detailedExplanation:
        'Essential Linux SSH hardening controls every DevOps engineer should automate with Ansible:\n- `PermitRootLogin no`: block direct root SSH logins.\n- `PasswordAuthentication no` and `KbdInteractiveAuthentication no`: enforce SSH public-key authentication only.\n- `PermitEmptyPasswords no`: forbid empty passwords.\n- `X11Forwarding no`: disable unused attack surface.\n- `MaxAuthTries 3`: reduce brute-force attempts.\n- `AllowUsers ansible` or `AllowGroups sshusers`: restrict login surface strictly.\n- `ClientAliveInterval 300` and `ClientAliveCountMax 2`: terminate idle hung sessions.\n\n**Critical safety rule for SSH hardening:** NEVER restart `sshd` blindly without validating config (`validate: "/usr/sbin/sshd -t -f %s"`) AND always keep a second terminal open to test logging in as the new key-based user before closing your current session. In Docker lab containers without systemd, reload `sshd` gracefully with `kill -HUP $(cat /run/sshd.pid)` or check PID 1 safely.\n\nFor `become`, prefer SSH user `ansible` with passwordless `sudo` restricted via `/etc/sudoers.d/ansible` in controlled automation accounts, or pass `-K` (`--ask-become-pass`) for interactive operator accounts.',
      practicalImplementation:
        'Scaffold new roles with `ansible-galaxy init roles/ssh_hardening`. Use `ansible.builtin.lineinfile` or drop-in files in `/etc/ssh/sshd_config.d/99-hardening.conf` (supported natively on Ubuntu 22.04+) rather than recklessly rewriting the entire vendor `/etc/ssh/sshd_config`.',
      commands: [
        {
          command: 'ansible-galaxy init roles/ssh_hardening',
          description: 'Generate the standard Galaxy role directory layout.',
          explanation: 'Creates `defaults`, `files`, `handlers`, `meta`, `tasks`, `templates`, `tests`, and `vars` automatically.',
          expectedOutput: '- Role roles/ssh_hardening was created successfully',
        },
        {
          command: 'ansible-galaxy collection install -r requirements.yml',
          description: 'Install pinned Ansible collections and community roles from a manifest file.',
          explanation: 'Makes CI runners and teammate laptops reproducible—exact same concept as `package-lock.json` or `requirements.txt`.',
          expectedOutput: 'Starting galaxy collection install process\nInstalled amazon.aws:7.x.x',
        },
        {
          command: 'ansible-lint playbooks/site.yml roles/',
          description: 'Static-analyze playbooks and roles for best-practice violations, missing FQCNs, and idempotency bugs.',
          explanation: 'Essential CI quality gate before merging Ansible pull requests.',
          expectedOutput: 'Passed: 0 failure(s), 0 warning(s) on 6 files.',
        },
      ],
      configurationExamples: [
        {
          title: 'Drop-In SSH Hardening Task (Safe Ubuntu 22.04+ Pattern)',
          filename: 'roles/ssh_hardening/tasks/main.yml',
          language: 'yaml',
          code: `---
- name: Deploy hardened SSH drop-in configuration
  ansible.builtin.copy:
    dest: /etc/ssh/sshd_config.d/99-hardening.conf
    owner: root
    group: root
    mode: "0600"
    validate: /usr/sbin/sshd -t -f %s
    content: |
      # Managed by Ansible - SSH Hardening Baseline
      PermitRootLogin {{ ssh_permit_root_login }}
      PasswordAuthentication {{ ssh_password_auth }}
      KbdInteractiveAuthentication no
      PermitEmptyPasswords no
      PubkeyAuthentication yes
      X11Forwarding no
      MaxAuthTries {{ ssh_max_auth_tries }}
      ClientAliveInterval 300
      ClientAliveCountMax 2
  notify: Reload sshd`,
          explanation: 'Uses OpenSSH drop-in config (`/etc/ssh/sshd_config.d/99-hardening.conf`) with `validate:` so vendor defaults remain intact and syntax errors never brick SSH access.',
        },
        {
          title: 'Role Default Variables',
          filename: 'roles/ssh_hardening/defaults/main.yml',
          language: 'yaml',
          code: `---
ssh_permit_root_login: "no"
ssh_password_auth: "no"
ssh_max_auth_tries: 3`,
          explanation: 'Exposes safe hardened defaults while allowing specific environments (like recovery labs) to override them cleanly.',
        },
      ],
      commonErrors: [
        {
          error: 'Missing sudo password',
          cause: 'Playbook uses `become: true` but the SSH user requires a sudo password and `-K` wasn’t passed.',
          fix: 'Pass `--ask-become-pass` (`-K`) interactively or configure scoped NOPASSWD sudo for the dedicated automation user in `/etc/sudoers.d/`.',
        },
        {
          error: 'Locked out of server after SSH hardening',
          cause: 'Disabled `PasswordAuthentication` before confirming public key login worked.',
          fix: 'Always deploy `authorized_keys` BEFORE disabling password auth, run `sshd -t`, and test a second SSH session before closing the first.',
        },
      ],
      troubleshooting: [
        'Inspect effective sshd runtime settings with `sudo sshd -T | grep -E "permitrootlogin|passwordauthentication|maxauthtries"` (note that OpenSSH uses the FIRST matching value!).',
        'When testing inside Docker containers without systemd, avoid `ansible.builtin.service` and use a conditional check for `systemctl` vs `kill -HUP` or `service nginx reload`.',
        'Run `ansible-playbook --list-tasks site.yml` to verify role execution order and tags.',
      ],
      securityBestPractices: [
        'Always copy SSH public keys (`ansible.posix.authorized_key`) and verify key login works BEFORE setting `PasswordAuthentication no`.',
        'Enforce `0600` on `/etc/ssh/sshd_config.d/99-hardening.conf` and `~/.ssh/authorized_keys`, and `0700` on `~/.ssh`.',
        'Set `become: true` only on plays/tasks requiring elevated privileges rather than blindly running everything as root.',
        'Use `ansible_become_user` (`www-data`, `appuser`) when running app setup or file extractions.',
      ],
      awsExamples: {
        title: 'Hardening EC2 Golden AMIs with Packer + Ansible',
        description: 'Run your `ssh_hardening` and `nginx_app` roles during Packer builds so every autoscaled EC2 instance boots pre-hardened in seconds.',
        example: `provisioner "ansible" {
  playbook_file = "./playbooks/site.yml"
  extra_arguments = ["--extra-vars", "ansible_python_interpreter=/usr/bin/python3"]
}`,
      },
      azureEquivalents: {
        title: 'Azure Image Builder / Packer + Ansible Baseline',
        description: 'Bake identical Galaxy roles into Azure Shared Image Gallery images deployed across Azure VM Scale Sets.',
        example: `az sig image-version create --resource-group rg-images --gallery-name gal_prod`,
      },
      interviewQuestions: [
        {
          question: 'What is the difference between `defaults/main.yml` and `vars/main.yml` inside an Ansible role?',
          answer: '`defaults/main.yml` has the lowest precedence in Ansible and is meant for customizable role parameters overridden by inventory or playbooks. `vars/main.yml` has very high precedence and should hold internal role constants that callers should rarely override.',
        },
        {
          question: 'How do you safely automate disabling SSH password authentication without locking yourself out?',
          answer: '1) Push the automation user’s Ed25519 public key via `authorized_key`, 2) confirm key-based login works, 3) template/write `sshd_config.d/99-hardening.conf` with `validate: "/usr/sbin/sshd -t -f %s"`, and 4) gracefully reload `sshd` (never blind restart) while keeping a backup session open.',
        },
      ],
      practicalAssignment: {
        title: 'Build Two Reusable Galaxy Roles',
        objective: 'Create `ssh_hardening` and `nginx_app` roles and verify effective runtime SSH settings.',
        steps: [
          'Scaffold both roles using `ansible-galaxy init`.',
          'Add hardened SSH drop-in task with `validate:` and reload handler.',
          'Run `sshd -T` on the target node to verify `permitrootlogin no` and `passwordauthentication no`.',
        ],
        deliverable: 'Output of `sshd -T | grep -E "permitrootlogin|passwordauthentication"` on managed nodes.',
        estimatedMinutes: 25,
      },
    },
  ],
  lab: {
    id: 'day13-lab',
    dayNumber: 13,
    title: 'Automate Multi-Node Ubuntu Linux Servers Over SSH (100% Free Local Docker Lab)',
    objective:
      'Spin up three lightweight Ubuntu 22.04 Docker containers running OpenSSH (`web-01`, `web-02`, `app-01`), bootstrap SSH key auth, and run an idempotent multi-role Ansible playbook applying SSH hardening and dynamic Jinja2 Nginx configuration—at $0 cloud cost.',
    environmentNote: 'Windows 10/11 + Ubuntu WSL2 + Docker Desktop (WSL2 integration enabled) + VS Code + 16 GB RAM. Keep the lab folder inside `~/devops-labs/day13-ansible` (NOT `/mnt/c`).',
    prerequisites: [
      'Docker Desktop or Docker Engine running inside WSL2 (`docker version` succeeds).',
      'Python 3 + `ansible-core` installed in WSL2 (`pip3 install --user ansible-core` or `sudo apt install -y ansible`).',
      'OpenSSH client installed in WSL2 (`ssh -V`).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create Native WSL2 Lab Workspace & Ed25519 SSH Key',
        instruction: 'Create the lab folder inside your Linux home directory (avoiding world-writable `/mnt/c`) and generate a dedicated passwordless lab SSH key pair.',
        command: 'mkdir -p ~/devops-labs/day13-ansible/{inventory/local,group_vars/all,playbooks,roles} && cd ~/devops-labs/day13-ansible && ssh-keygen -t ed25519 -f ~/.ssh/ansible_lab_ed25519 -N "" -C "ansible-lab"',
        expectedOutput: 'Your identification has been saved in /home/<user>/.ssh/ansible_lab_ed25519\nYour public key has been saved in /home/<user>/.ssh/ansible_lab_ed25519.pub',
        explanation: 'Using a dedicated key inside `~/.ssh` preserves `0600` permissions and isolates lab keys from your personal GitHub/cloud keys.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Stage Public Key & Create Ubuntu SSH Managed-Node Dockerfile',
        instruction: 'Copy the generated public key into the build context and create `Dockerfile.node` and `docker-compose.yml` from the downloadable files below.',
        command: 'cp ~/.ssh/ansible_lab_ed25519.pub ./authorized_keys',
        expectedOutput: '(no output, exit code 0)',
        explanation: 'Embedding your public key at image build time simulates cloud-init / EC2 KeyPair provisioning on AWS and Azure.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 3,
        title: 'Launch 3 Ubuntu SSH Target Containers',
        instruction: 'Build and start `web-01` (port 2221 / HTTP 8081), `web-02` (port 2222 / HTTP 8082), and `app-01` (port 2223).',
        command: 'docker compose up -d --build && docker compose ps',
        expectedOutput: 'NAME      STATUS    PORTS\nweb-01    Up        0.0.0.0:2221->22/tcp, 0.0.0.0:8081->80/tcp\nweb-02    Up        0.0.0.0:2222->22/tcp, 0.0.0.0:8082->80/tcp\napp-01    Up        0.0.0.0:2223->22/tcp',
        explanation: 'Three isolated Ubuntu nodes start in under 5 seconds using ~100 MB total RAM.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 4,
        title: 'Populate `known_hosts` Safely (Keep Host Key Checking Enabled)',
        instruction: 'Clear stale fingerprints for ports 2221–2223 and scan the fresh container SSH host keys into `~/.ssh/known_hosts`.',
        command: 'for p in 2221 2222 2223; do ssh-keygen -R "[127.0.0.1]:$p" >/dev/null 2>&1 || true; ssh-keyscan -p $p 127.0.0.1 >> ~/.ssh/known_hosts 2>/dev/null; done',
        expectedOutput: '(exit code 0, known_hosts updated)',
        explanation: 'Preserves `host_key_checking = True` in `ansible.cfg` just like production environments.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 5,
        title: 'Verify Connectivity & Inspect Inventory Graph',
        instruction: 'Inspect the YAML inventory tree and execute an ad-hoc `ansible.builtin.ping` across all three nodes.',
        command: 'ansible-inventory --graph && ansible all -m ansible.builtin.ping',
        expectedOutput: 'web-01 | SUCCESS => { "changed": false, "ping": "pong" }\nweb-02 | SUCCESS => { "changed": false, "ping": "pong" }\napp-01 | SUCCESS => { "changed": false, "ping": "pong" }',
        explanation: 'Confirms SSH authentication, host key verification, and remote Python 3 availability simultaneously.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 6,
        title: 'Dry-Run Playbook with `--check --diff`',
        instruction: 'Syntax-check and execute your multi-role baseline playbook (`site.yml`) in dry-run diff mode.',
        command: 'ansible-playbook playbooks/site.yml --syntax-check && ansible-playbook playbooks/site.yml --check --diff',
        expectedOutput: 'PLAY RECAP showing ok/changed counts with zero failed/unreachable tasks.',
        explanation: 'Catches YAML, template, and variable bugs before modifying any server.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 7,
        title: 'Apply Playbook Twice to Prove Idempotency',
        instruction: 'Run the playbook for real, then immediately run it a second time and verify `changed=0`.',
        command: 'ansible-playbook playbooks/site.yml && ansible-playbook playbooks/site.yml',
        expectedOutput: 'First run: changed > 0, failed=0. Second run: web-01 changed=0, web-02 changed=0, app-01 changed=0.',
        explanation: 'Proves that declarative Ansible tasks converge reliably without unnecessary restarts or drift.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 8,
        title: 'Verify Hardened SSH & Live Jinja2 Web Endpoints',
        instruction: 'Curl both Nginx endpoints and inspect live `sshd -T` settings on `web-01`.',
        command: 'curl -s http://localhost:8081/healthz && curl -s http://localhost:8082/healthz && ansible web-01 -b -m ansible.builtin.command -a "sshd -T" | grep -E "permitrootlogin|passwordauthentication"',
        expectedOutput: 'healthy from web-01\nhealthy from web-02\npermitrootlogin no\npasswordauthentication no',
        explanation: 'Confirms dynamic Jinja2 templates rendered unique hostnames and SSH hardening took effect cleanly.',
        environment: 'WSL2_LOCAL',
      },
    ],
    verificationSteps: [
      {
        check: 'All 3 Docker Ubuntu SSH nodes respond to Ansible ping',
        command: 'ansible all -m ansible.builtin.ping',
        expected: '3 hosts return SUCCESS / ping: pong',
      },
      {
        check: 'Idempotency confirmed on re-run',
        command: 'ansible-playbook playbooks/site.yml',
        expected: 'changed=0, unreachable=0, failed=0 on all nodes',
      },
      {
        check: 'Nginx Jinja2 `/healthz` returns unique hostnames',
        command: 'curl -s http://localhost:8081/healthz && curl -s http://localhost:8082/healthz',
        expected: 'healthy from web-01 and healthy from web-02',
      },
      {
        check: 'SSH root login and password auth disabled',
        command: 'ansible all -b -m ansible.builtin.shell -a "sshd -T | grep -E \'^(permitrootlogin|passwordauthentication) \'"',
        expected: 'permitrootlogin no and passwordauthentication no on all 3 nodes',
      },
    ],
    commonFailures: [
      {
        error: 'Permissions 0777 for ansible_lab_ed25519 are too open',
        cause: 'Private key saved on `/mnt/c` instead of native WSL2 `~/.ssh`.',
        fix: 'Move key to `~/.ssh/ansible_lab_ed25519` and run `chmod 600 ~/.ssh/ansible_lab_ed25519`.',
      },
      {
        error: 'Connection refused on port 2221',
        cause: 'Docker Compose containers not started or `sshd` failed to launch.',
        fix: 'Check `docker compose ps` and `docker compose logs web-01`.',
      },
      {
        error: 'nginx: [emerg] bind() to 0.0.0.0:80 failed',
        cause: 'Nginx worker process already bound from previous non-graceful start inside container.',
        fix: 'Run `nginx -s reload` or recreate container via `docker compose restart web-01`.',
      },
    ],
    troubleshooting: [
      'Always keep `docker compose down -v` in mind if you edit `Dockerfile.node` or regenerate SSH keys.',
      'Inside Docker Ubuntu containers without systemd, reload daemons using `service ssh reload` / `nginx -s reload` instead of `systemctl`.',
      'Pass `-vvv` to `ansible-playbook` to inspect exact SSH connection arguments and remote stdout.',
    ],
    checklist: [
      { id: 'd13-c1', text: 'Created lab folder in native WSL2 home directory (not `/mnt/c`)' },
      { id: 'd13-c2', text: 'Started 3 Ubuntu SSH containers (`web-01`, `web-02`, `app-01`)' },
      { id: 'd13-c3', text: 'Kept `host_key_checking = True` by scanning keys into `known_hosts`' },
      { id: 'd13-c4', text: 'Verified `ansible all -m ansible.builtin.ping` returns `pong`' },
      { id: 'd13-c5', text: 'Ran playbook twice and confirmed `changed=0` idempotency' },
      { id: 'd13-c6', text: 'Verified SSH hardening (`permitrootlogin no`, `passwordauthentication no`)' },
      { id: 'd13-c7', text: 'Cleaned up containers with `docker compose down -v` when finished' },
    ],
    downloadableFiles: [
      {
        filename: 'Dockerfile.node',
        language: 'dockerfile',
        description: 'Lightweight Ubuntu 22.04 managed node image with OpenSSH server, Python 3, sudo, and `ansible` user.',
        content: `FROM ubuntu:22.04

ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y --no-install-recommends \\
    openssh-server sudo python3 ca-certificates curl && \\
    rm -rf /var/lib/apt/lists/* && \\
    mkdir -p /run/sshd && \\
    useradd -m -s /bin/bash ansible && \\
    echo "ansible ALL=(ALL) NOPASSWD:ALL" > /etc/sudoers.d/ansible && \\
    chmod 0440 /etc/sudoers.d/ansible && \\
    mkdir -p /home/ansible/.ssh && chmod 700 /home/ansible/.ssh

COPY authorized_keys /home/ansible/.ssh/authorized_keys
RUN chown -R ansible:ansible /home/ansible/.ssh && \\
    chmod 600 /home/ansible/.ssh/authorized_keys && \\
    sed -i 's/#PasswordAuthentication yes/PasswordAuthentication yes/' /etc/ssh/sshd_config

EXPOSE 22
CMD ["/usr/sbin/sshd", "-D", "-e"]`,
      },
      {
        filename: 'docker-compose.yml',
        language: 'yaml',
        description: 'Spins up 3 Ubuntu SSH managed nodes (`web-01`, `web-02`, `app-01`) locally.',
        content: `services:
  web-01:
    build:
      context: .
      dockerfile: Dockerfile.node
    container_name: web-01
    hostname: web-01
    ports:
      - "2221:22"
      - "8081:80"
  web-02:
    build:
      context: .
      dockerfile: Dockerfile.node
    container_name: web-02
    hostname: web-02
    ports:
      - "2222:22"
      - "8082:80"
  app-01:
    build:
      context: .
      dockerfile: Dockerfile.node
    container_name: app-01
    hostname: app-01
    ports:
      - "2223:22"`,
      },
    ],
  },
  project: {
    title: 'Automated Multi-Node Linux Server Baseline & Web Tier Configuration',
    summary:
      'Build a production-grade, Git-ready Ansible repository with reusable Galaxy roles (`common`, `ssh_hardening`, `nginx_app`), Vault-encrypted secrets, Jinja2 templates, handlers, and local Docker SSH simulation—with drop-in AWS EC2 and Azure RM dynamic inventory configs.',
    estimatedMinutes: 75,
    deliverables: [
      'Complete Ansible repository structured with `ansible.cfg`, static YAML inventory, and dynamic AWS/Azure blueprints.',
      'Three idempotent Galaxy-standard roles (`ssh_hardening`, `nginx_app`, plus baseline packages).',
      'Encrypted `group_vars/all/vault.yml` containing a sample secret referenced via `no_log: true`.',
      'Verification log proving `changed=0` on the second playbook run and `sshd -T` hardening compliance.',
    ],
    repositoryStructure: `day13-ansible-baseline/
├── ansible.cfg
├── requirements.yml
├── Dockerfile.node
├── docker-compose.yml
├── inventory/
│   ├── local/hosts.yml
│   └── prod/
│       ├── aws_ec2.yml
│       └── azure_rm.yml
├── group_vars/
│   └── all/
│       ├── vars.yml
│       └── vault.yml          # Encrypted with ansible-vault
├── playbooks/
│   └── site.yml
└── roles/
    ├── ssh_hardening/
    │   ├── defaults/main.yml
    │   ├── tasks/main.yml
    │   └── handlers/main.yml
    └── nginx_app/
        ├── defaults/main.yml
        ├── tasks/main.yml
        ├── handlers/main.yml
        └── templates/
            ├── nginx.conf.j2
            └── index.html.j2`,
    instructions: [
      'Create the directory tree above inside `~/devops-labs/day13-ansible-baseline` and save all starter files.',
      'Generate your Ed25519 key pair, copy the public key to `authorized_keys`, and launch `docker compose up -d --build`.',
      'Scan container SSH host keys into `~/.ssh/known_hosts` and verify `ansible all -m ansible.builtin.ping`.',
      'Create `group_vars/all/vault.yml` using `ansible-vault create` and define `vault_app_secret: "demo-rotated-secret"`.',
      'Execute `ansible-playbook playbooks/site.yml --ask-vault-pass` twice; confirm Run 2 reports `changed=0`.',
      'Verify HTTP responses from `http://localhost:8081` and `http://localhost:8082` plus `/healthz` and `sshd -T` hardening checks.',
      'Run `docker compose down -v` once captured evidence is saved.',
    ],
    starterFiles: [
      {
        filename: 'ansible.cfg',
        language: 'ini',
        description: 'Project-scoped Ansible configuration enabling SSH multiplexing, YAML output, and strict host key checking.',
        content: `[defaults]
inventory           = inventory/local/hosts.yml
roles_path          = roles
host_key_checking   = True
retry_files_enabled = False
forks               = 5
timeout             = 30
stdout_callback     = yaml
interpreter_python  = auto_silent

[ssh_connection]
pipelining          = True
ssh_args            = -o ControlMaster=auto -o ControlPersist=60s`,
      },
      {
        filename: 'inventory/local/hosts.yml',
        language: 'yaml',
        description: 'Static YAML inventory targeting local Docker Ubuntu SSH nodes.',
        content: `all:
  children:
    web:
      hosts:
        web-01:
          ansible_port: 2221
        web-02:
          ansible_port: 2222
    app:
      hosts:
        app-01:
          ansible_port: 2223
  vars:
    ansible_host: 127.0.0.1
    ansible_user: ansible
    ansible_ssh_private_key_file: ~/.ssh/ansible_lab_ed25519
    ansible_python_interpreter: /usr/bin/python3`,
      },
      {
        filename: 'group_vars/all/vars.yml',
        language: 'yaml',
        description: 'Shared non-sensitive baseline configuration.',
        content: `---
env_name: local-lab
baseline_packages:
  - curl
  - jq
  - git
  - ufw
nginx_listen_port: 80
nginx_worker_connections: 1024`,
      },
      {
        filename: 'playbooks/site.yml',
        language: 'yaml',
        description: 'Master orchestration playbook applying SSH hardening to all nodes and Nginx to the web tier.',
        content: `---
- name: Apply common baseline and SSH hardening to all Linux nodes
  hosts: all
  become: true
  force_handlers: true
  tasks:
    - name: Install baseline CLI & security packages
      ansible.builtin.apt:
        name: "{{ baseline_packages }}"
        state: present
        update_cache: true
        cache_valid_time: 3600

    - name: Write Vault-protected application env file
      ansible.builtin.copy:
        content: "APP_SECRET={{ vault_app_secret | default('change-me') }}\nENV={{ env_name }}\n"
        dest: /etc/cloudpulse.env
        owner: root
        group: root
        mode: "0600"
      no_log: true
  roles:
    - ssh_hardening

- name: Configure Nginx web tier
  hosts: web
  become: true
  force_handlers: true
  roles:
    - nginx_app`,
      },
      {
        filename: 'roles/ssh_hardening/defaults/main.yml',
        language: 'yaml',
        description: 'Overridable defaults for SSH hardening baseline.',
        content: `---
ssh_permit_root_login: "no"
ssh_password_auth: "no"
ssh_max_auth_tries: 3`,
      },
      {
        filename: 'roles/ssh_hardening/tasks/main.yml',
        language: 'yaml',
        description: 'Drop-in OpenSSH hardening with pre-commit `sshd -t` validation.',
        content: `---
- name: Ensure /etc/ssh/sshd_config.d exists
  ansible.builtin.file:
    path: /etc/ssh/sshd_config.d
    state: directory
    owner: root
    group: root
    mode: "0755"

- name: Deploy hardened SSH drop-in config
  ansible.builtin.copy:
    dest: /etc/ssh/sshd_config.d/99-hardening.conf
    owner: root
    group: root
    mode: "0600"
    validate: /usr/sbin/sshd -t -f %s
    content: |
      # Managed by Ansible
      PermitRootLogin {{ ssh_permit_root_login }}
      PasswordAuthentication {{ ssh_password_auth }}
      KbdInteractiveAuthentication no
      PermitEmptyPasswords no
      PubkeyAuthentication yes
      X11Forwarding no
      MaxAuthTries {{ ssh_max_auth_tries }}
      ClientAliveInterval 300
      ClientAliveCountMax 2
  notify: Reload sshd`,
      },
      {
        filename: 'roles/ssh_hardening/handlers/main.yml',
        language: 'yaml',
        description: 'Container- and systemd-compatible SSH reload handler.',
        content: `---
- name: Reload sshd
  ansible.builtin.shell: |
    if command -v systemctl >/dev/null 2>&1 && [ -d /run/systemd/system ]; then
      systemctl reload ssh || systemctl reload sshd
    else
      kill -HUP $(cat /run/sshd.pid)
    fi
  changed_when: true`,
      },
      {
        filename: 'roles/nginx_app/defaults/main.yml',
        language: 'yaml',
        description: 'Default Nginx tuning variables.',
        content: `---
nginx_listen_port: 80
nginx_worker_connections: 1024
app_title: "CloudPulse Web Tier"`,
      },
      {
        filename: 'roles/nginx_app/tasks/main.yml',
        language: 'yaml',
        description: 'Installs Nginx, deploys Jinja2 config and landing page, and starts daemon idempotently.',
        content: `---
- name: Install Nginx
  ansible.builtin.apt:
    name: nginx
    state: present
    update_cache: true
    cache_valid_time: 3600

- name: Render Nginx config from Jinja2 template
  ansible.builtin.template:
    src: nginx.conf.j2
    dest: /etc/nginx/nginx.conf
    owner: root
    group: root
    mode: "0644"
    validate: /usr/sbin/nginx -t -c %s
  notify: Reload nginx

- name: Render landing page
  ansible.builtin.template:
    src: index.html.j2
    dest: /var/www/html/index.html
    owner: www-data
    group: www-data
    mode: "0644"

- name: Ensure Nginx is running
  ansible.builtin.shell: |
    if [ -f /run/nginx.pid ] && kill -0 $(cat /run/nginx.pid) 2>/dev/null; then
      echo "running"
    else
      nginx && echo "started"
    fi
  register: nginx_state
  changed_when: "'started' in nginx_state.stdout"`,
      },
      {
        filename: 'roles/nginx_app/handlers/main.yml',
        language: 'yaml',
        description: 'Graceful zero-downtime Nginx reload handler.',
        content: `---
- name: Reload nginx
  ansible.builtin.command: nginx -s reload
  changed_when: true`,
      },
      {
        filename: 'roles/nginx_app/templates/nginx.conf.j2',
        language: 'nginx',
        description: 'Dynamic Jinja2 Nginx configuration template.',
        content: `# Managed by Ansible - Do not edit manually
worker_processes {{ ansible_processor_vcpus | default(1) }};
pid /run/nginx.pid;

events {
    worker_connections {{ nginx_worker_connections }};
}

http {
    server_tokens off;
    include       /etc/nginx/mime.types;
    default_type  application/octet-stream;

    server {
        listen {{ nginx_listen_port }};
        server_name {{ inventory_hostname }};

        location /healthz {
            access_log off;
            return 200 "healthy from {{ inventory_hostname }}\n";
            add_header Content-Type text/plain;
        }

        location / {
            root /var/www/html;
            index index.html;
        }
    }
}`,
      },
      {
        filename: 'roles/nginx_app/templates/index.html.j2',
        language: 'html',
        description: 'Host-aware verification page rendered with Ansible facts.',
        content: `<!DOCTYPE html>
<html>
<head><title>{{ app_title }} - {{ inventory_hostname }}</title></head>
<body>
  <h1>{{ app_title }}</h1>
  <p>Node: <strong>{{ inventory_hostname }}</strong></p>
  <p>OS: {{ ansible_distribution }} {{ ansible_distribution_version }}</p>
  <p>Environment: {{ env_name }}</p>
</body>
</html>`,
      },
    ],
    evaluationCriteria: [
      'Playbook runs end-to-end with zero errors across all 3 Docker Ubuntu SSH nodes.',
      'Second consecutive run reports `changed=0` on every managed node (true idempotency).',
      '`sshd -T` confirms `permitrootlogin no` and `passwordauthentication no`.',
      'Both `http://localhost:8081/healthz` and `http://localhost:8082/healthz` return distinct container hostnames.',
      'Secrets are encrypted with Ansible Vault and tasks use `no_log: true`.',
    ],
  },
  assessment: {
    dayNumber: 13,
    passingScore: 70,
    mcqs: [
      {
        id: 'd13-mcq-1',
        topic: 'Architecture',
        question: 'Which statement accurately describes Ansible’s architecture on Linux targets?',
        options: [
          'Requires a persistent Go agent running on port 8140',
          'Agentless push architecture over SSH using Python modules',
          'Requires a mandatory etcd cluster on every target node',
          'Pulls encrypted recipes from a Puppet master every 30 minutes',
        ],
        correctIndex: 1,
        explanation: 'Ansible connects over SSH from the control node, executes temporary Python modules, returns JSON, and cleans up—no resident agent daemon is needed.',
      },
      {
        id: 'd13-mcq-2',
        topic: 'Modules',
        question: 'Which built-in module verifies SSH connectivity AND remote Python availability?',
        options: ['ansible.builtin.icmp', 'ansible.builtin.ping', 'ansible.builtin.telnet', 'ansible.builtin.ssh_check'],
        correctIndex: 1,
        explanation: '`ansible.builtin.ping` runs a real Python module over SSH and returns `pong`, proving both SSH and Python work.',
      },
      {
        id: 'd13-mcq-3',
        topic: 'Idempotency',
        question: 'What does idempotency mean in Ansible?',
        options: [
          'Playbooks always run in parallel with zero memory',
          'Running the same playbook repeatedly yields the same desired state with `changed=0` on subsequent runs',
          'Every task forces a full OS reboot after execution',
          'Playbooks automatically roll back cloud VPCs',
        ],
        correctIndex: 1,
        explanation: 'Declarative modules check current state first and apply edits only when drift exists.',
      },
      {
        id: 'd13-mcq-4',
        topic: 'Modules',
        question: 'Which modules are NOT idempotent by default and report `changed: true` every run unless guarded?',
        options: ['`apt` and `yum`', '`copy` and `template`', '`command`, `shell`, and `raw`', '`user` and `group`'],
        correctIndex: 2,
        explanation: 'Imperative modules need `creates`, `removes`, or `changed_when` to enforce accurate change reporting.',
      },
      {
        id: 'd13-mcq-5',
        topic: 'Precedence',
        question: 'Which variable source always has the HIGHEST precedence in Ansible?',
        options: ['Role `defaults/main.yml`', 'Inventory `group_vars/all`', 'Playbook `vars:`', 'Extra vars passed via `-e` / `--extra-vars`'],
        correctIndex: 3,
        explanation: 'CLI extra vars (`-e`) occupy the highest precedence level (level 22) and override everything else.',
      },
      {
        id: 'd13-mcq-6',
        topic: 'Precedence',
        question: 'Where should overridable role parameters with the LOWEST precedence be placed?',
        options: ['`vars/main.yml`', '`defaults/main.yml`', '`meta/main.yml`', '`tasks/main.yml`'],
        correctIndex: 1,
        explanation: '`defaults/main.yml` has the lowest precedence specifically so callers can override defaults cleanly.',
      },
      {
        id: 'd13-mcq-7',
        topic: 'Config',
        question: 'In what order does Ansible search for `ansible.cfg`?',
        options: [
          '`/etc/ansible/ansible.cfg` first, then current directory',
          '`ANSIBLE_CONFIG` env var → `./ansible.cfg` → `~/.ansible.cfg` → `/etc/ansible/ansible.cfg`',
          '`~/.ansible.cfg` always wins over `ANSIBLE_CONFIG`',
          'Alphabetically across `/opt`',
        ],
        correctIndex: 1,
        explanation: 'Ansible uses the first config file found in that exact precedence chain (ignoring world-writable current directories).',
      },
      {
        id: 'd13-mcq-8',
        topic: 'Inventory',
        question: 'What does the host pattern `"web:&prod:!canary"` select?',
        options: [
          'All hosts in `web` OR `prod`',
          'Hosts in `web` AND `prod`, excluding `canary`',
          'Only hosts in `canary`',
          'Hosts in `web` excluding `prod`',
        ],
        correctIndex: 1,
        explanation: '`:&` means intersection (AND), and `:!` means exclusion (NOT).',
      },
      {
        id: 'd13-mcq-9',
        topic: 'Dynamic Inventory',
        question: 'Which filename suffix is required for the AWS EC2 dynamic inventory plugin?',
        options: ['.ec2_dynamic.ini', '.aws_ec2.yml', '.boto.yaml', '.cloud_hosts.json'],
        correctIndex: 1,
        explanation: 'The `amazon.aws.aws_ec2` plugin validates that the inventory file ends with `aws_ec2.yml` or `aws_ec2.yaml`.',
      },
      {
        id: 'd13-mcq-10',
        topic: 'Dynamic Inventory',
        question: 'Which collection provides the `azure_rm` dynamic inventory plugin?',
        options: ['`ansible.builtin`', '`azure.azcollection`', '`microsoft.cloud`', '`community.azure_vm`'],
        correctIndex: 1,
        explanation: '`azure.azcollection.azure_rm` queries Azure Resource Manager to discover VMs dynamically.',
      },
      {
        id: 'd13-mcq-11',
        topic: 'Templates',
        question: 'Where are Jinja2 templates (`.j2`) rendered during `ansible.builtin.template` execution?',
        options: ['On the managed node inside `/tmp`', 'On the control node before transferring the rendered file', 'Inside AWS S3', 'Inside Nginx worker threads'],
        correctIndex: 1,
        explanation: 'Rendering happens locally on the control node using gathered facts and variables, then the checksum is compared remotely.',
      },
      {
        id: 'd13-mcq-12',
        topic: 'Templates',
        question: 'What is the purpose of the `validate:` parameter in `ansible.builtin.template`?',
        options: [
          'Compresses the template with gzip',
          'Tests the rendered temp file syntax (e.g., `nginx -t -c %s`) before replacing the live config',
          'Runs unit tests on Python modules',
          'Encrypts the file with AES-256',
        ],
        correctIndex: 1,
        explanation: '`validate:` prevents invalid generated configs from overwriting healthy production files.',
      },
      {
        id: 'd13-mcq-13',
        topic: 'Handlers',
        question: 'If three tasks in a play report `changed: true` and all notify `Reload nginx`, how many times does `Reload nginx` run?',
        options: ['Three times immediately', 'Once at the end of the play', 'Zero times', 'Once per CPU core'],
        correctIndex: 1,
        explanation: 'Handlers are deduplicated and executed once at the end of the play (unless `meta: flush_handlers` is called).',
      },
      {
        id: 'd13-mcq-14',
        topic: 'Handlers',
        question: 'Which directive forces queued handlers to run even if a subsequent task in the play fails?',
        options: ['`ignore_errors: true`', '`force_handlers: true`', '`always_notify: true`', '`run_once: true`'],
        correctIndex: 1,
        explanation: '`force_handlers: true` ensures already-notified daemon reloads execute despite a later task failure.',
      },
      {
        id: 'd13-mcq-15',
        topic: 'Vault',
        question: 'Which encryption cipher does Ansible Vault use by default?',
        options: ['MD5', 'Base64 encoding', 'AES-256', 'ROT13'],
        correctIndex: 2,
        explanation: 'Ansible Vault encrypts files and inline strings using AES-256 (`$ANSIBLE_VAULT;1.1;AES256`).',
      },
      {
        id: 'd13-mcq-16',
        topic: 'Security',
        question: 'Which task attribute prevents passwords or API tokens from appearing in stdout and CI logs?',
        options: ['`hide_vars: true`', '`no_log: true`', '`private: true`', '`mask_output: true`'],
        correctIndex: 1,
        explanation: '`no_log: true` censors task parameters and return data from console output and logs.',
      },
      {
        id: 'd13-mcq-17',
        topic: 'Privilege Escalation',
        question: 'What does the `-b` flag do when running `ansible` or `ansible-playbook`?',
        options: [
          'Backs up all modified files',
          'Enables privilege escalation (`become: true`, typically via `sudo`)',
          'Runs tasks in background mode',
          'Builds Docker images remotely',
        ],
        correctIndex: 1,
        explanation: '`-b` / `--become` tells Ansible to escalate privileges (default method `sudo`, default target `root`).',
      },
      {
        id: 'd13-mcq-18',
        topic: 'Execution',
        question: 'What does `--check --diff` do?',
        options: [
          'Deletes unused packages and prints logs',
          'Performs a dry-run without changing target state and prints line-by-line diffs',
          'Validates only YAML indentation without SSH',
          'Forces every handler to run twice',
        ],
        correctIndex: 1,
        explanation: 'Safe preview mode used before applying risky production changes.',
      },
      {
        id: 'd13-mcq-19',
        topic: 'SSH Hardening',
        question: 'Which `sshd_config` command prints the effective compiled runtime configuration on Ubuntu?',
        options: ['`ssh-keygen -l`', '`sshd -T`', '`ssh -V`', '`systemctl edit ssh`'],
        correctIndex: 1,
        explanation: '`sshd -T` dumps the effective active settings after evaluating drop-ins in `/etc/ssh/sshd_config.d/`.',
      },
      {
        id: 'd13-mcq-20',
        topic: 'Facts',
        question: 'Which module runs automatically at the start of a play when `gather_facts: true`?',
        options: ['`ansible.builtin.stat`', '`ansible.builtin.setup`', '`ansible.builtin.meta`', '`ansible.builtin.debug`'],
        correctIndex: 1,
        explanation: '`setup` inspects OS, hardware, networking, and mounts and populates `ansible_facts`.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd13-tq-1',
        topic: 'Architecture',
        question: 'Compare Terraform and Ansible. When should you use each, and how do they integrate in production?',
        modelAnswer: 'Terraform is stateful infrastructure provisioning (VPCs, subnets, EC2/Azure VMs, RDS, AKS/EKS) tracked in state files. Ansible is stateless configuration management inside VMs (OS packages, users, SSH hardening, Nginx configs, systemd services). Terraform provisions hosts with tags and outputs, then Ansible discovers them via dynamic inventory (`aws_ec2` / `azure_rm`) or Packer builds.',
        keyPoints: ['Terraform = stateful infra CRUD', 'Ansible = OS/app config & drift remediation', 'Integration via tags + dynamic inventory or Packer'],
      },
      {
        id: 'd13-tq-2',
        topic: 'Variables',
        question: 'Explain the key variable precedence tiers from lowest to highest that every engineer relies on daily.',
        modelAnswer: 'Role `defaults/main.yml` (lowest) → inventory `group_vars/all` → specific `group_vars/<group>` → `host_vars/<host>` → play `vars`/`vars_files` → facts/`set_fact` → role `vars/main.yml` → CLI extra vars `-e` (highest, always wins).',
        keyPoints: ['`defaults` lowest', '`group_vars` overridden by `host_vars`', '`-e` extra vars highest'],
      },
      {
        id: 'd13-tq-3',
        topic: 'Idempotency',
        question: 'How do you make an unavoidable `ansible.builtin.shell` task idempotent?',
        modelAnswer: 'Use `creates:` / `removes:` arguments when the command produces or removes a file, OR capture stdout/rc via `register:` and evaluate `changed_when:` accurately (plus `failed_when:` for custom exit codes). For read-only inspections set `changed_when: false`.',
        keyPoints: ['`creates:` / `removes:`', '`changed_when:` evaluation', '`changed_when: false` for read-only'],
      },
      {
        id: 'd13-tq-4',
        topic: 'Vault',
        question: 'Describe the clean pattern for organizing Vault secrets alongside readable configuration variables in Git.',
        modelAnswer: 'Keep non-secret variables readable in `group_vars/prod/vars.yml`, store AES-256 encrypted values prefixed with `vault_` inside `group_vars/prod/vault.yml`, and reference them (`db_pass: "{{ vault_db_pass }}"`) in `vars.yml`. Always apply `no_log: true` on tasks consuming those secrets and rotate keys with `ansible-vault rekey`.',
        keyPoints: ['Split `vars.yml` and `vault.yml`', '`vault_` prefix convention', '`no_log: true` and `rekey`'],
      },
      {
        id: 'd13-tq-5',
        topic: 'Handlers',
        question: 'When would you use `ansible.builtin.meta: flush_handlers` inside a playbook?',
        modelAnswer: 'By default handlers run only once at the end of a play. If Task 2 edits PostgreSQL config and notifies `Restart postgres`, and Task 3 immediately runs a schema migration requiring the new setting, insert `meta: flush_handlers` between Task 2 and Task 3 so the restart happens immediately.',
        keyPoints: ['Default end-of-play handler timing', 'Mid-play dependency ordering', '`flush_handlers` runs queued handlers immediately'],
      },
      {
        id: 'd13-tq-6',
        topic: 'Performance',
        question: 'What settings dramatically speed up slow Ansible runs across 100+ Linux servers?',
        modelAnswer: 'Increase `forks` (e.g. 20–50), enable SSH multiplexing (`ControlMaster=auto`, `ControlPersist=60s`), turn on `pipelining = True` (disabling `requiretty` in sudoers if needed), pass lists directly to `apt`/`dnf` instead of looping, enable fact caching (`jsonfile` or Redis), or use `strategy: free` when task lockstep isn’t needed.',
        keyPoints: ['SSH `ControlPersist` & `pipelining`', 'Higher `forks`', 'List-based package install & fact caching'],
      },
      {
        id: 'd13-tq-7',
        topic: 'Templates',
        question: 'Why is combining `ansible.builtin.template` with `validate:` mandatory for critical Linux configs?',
        modelAnswer: 'Ansible renders the template to a staging temp file and executes the validator (`nginx -t -c %s`, `sshd -t -f %s`, `visudo -cf %s`) before replacing the target. Syntax mistakes fail immediately without overwriting the running config or locking admins out.',
        keyPoints: ['Validates staging temp file', 'Atomic replacement only if exit code 0', 'Prevents outages & SSH lockouts'],
      },
      {
        id: 'd13-tq-8',
        topic: 'Roles',
        question: 'How do Galaxy-standard roles improve scalability across DevOps teams?',
        modelAnswer: 'They standardize directory layout (`defaults`, `vars`, `tasks`, `handlers`, `templates`, `files`, `meta`), decouple reusable capabilities from environment inventories, allow version-pinning via `requirements.yml`, and enable isolated CI testing with Molecule and `ansible-lint`.',
        keyPoints: ['Standardized layout', 'Versioned via `requirements.yml`', 'Isolated testing via Molecule/lint'],
      },
      {
        id: 'd13-tq-9',
        topic: 'Dynamic Inventory',
        question: 'How does `amazon.aws.aws_ec2` or `azure.azcollection.azure_rm` eliminate stale inventory drift?',
        modelAnswer: 'Instead of maintaining static IP lists in Git, the plugin calls cloud APIs at runtime, filters running tagged instances, maps `ansible_host` via `compose`, and synthesizes logical groups via `keyed_groups`. Newly autoscaled VMs appear automatically and terminated VMs disappear immediately.',
        keyPoints: ['Live cloud API discovery', 'Tag filters + `keyed_groups`', 'Safe handling of autoscaled VMs'],
      },
      {
        id: 'd13-tq-10',
        topic: 'Security',
        question: 'Explain how `become` works and how to avoid giving Ansible blanket unrestricted passwordless root in production.',
        modelAnswer: 'Ansible SSHes as a dedicated non-root user and invokes `sudo` only on tasks declaring `become: true`. In sensitive environments, restrict `/etc/sudoers.d/` commands, use Vault/CI-injected become passwords or SSM Session Manager IAM policies, disable `PermitRootLogin`, and audit sudo logs centrally.',
        keyPoints: ['Non-root SSH + scoped `become`', 'Task-level least privilege', 'IAM/SSM & centralized sudo audit'],
      },
    ],
    commandTasks: [
      {
        id: 'd13-cmd-1',
        topic: 'Ad-Hoc',
        prompt: 'Verify SSH connectivity and remote Python availability across all hosts in your inventory.',
        expectedCommand: 'ansible all -m ansible.builtin.ping',
        acceptedPatterns: ['ansible all -m (ansible\\.builtin\\.)?ping'],
        explanation: 'Executes the Python ping module over SSH across all inventory hosts.',
        hint: 'Use the `ping` module targeting `all`.',
      },
      {
        id: 'd13-cmd-2',
        topic: 'Inventory',
        prompt: 'Display the resolved host group hierarchy tree for `inventory/local/hosts.yml`.',
        expectedCommand: 'ansible-inventory -i inventory/local/hosts.yml --graph',
        acceptedPatterns: ['ansible-inventory -i inventory/local/hosts\\.yml --graph'],
        explanation: 'Prints the merged group tree visually before running playbooks.',
        hint: 'Use `ansible-inventory` with `--graph`.',
      },
      {
        id: 'd13-cmd-3',
        topic: 'Dry Run',
        prompt: 'Run `playbooks/site.yml` in dry-run check mode with diff output enabled.',
        expectedCommand: 'ansible-playbook playbooks/site.yml --check --diff',
        acceptedPatterns: ['ansible-playbook playbooks/site\\.yml.*--check.*--diff', 'ansible-playbook playbooks/site\\.yml.*--diff.*--check'],
        explanation: 'Previews exact remote changes without mutating managed nodes.',
        hint: 'Combine `--check` and `--diff`.',
      },
      {
        id: 'd13-cmd-4',
        topic: 'Vault',
        prompt: 'Create a new AES-256 encrypted file at `group_vars/all/vault.yml`.',
        expectedCommand: 'ansible-vault create group_vars/all/vault.yml',
        acceptedPatterns: ['ansible-vault create group_vars/all/vault\\.yml'],
        explanation: 'Prompts for a Vault password and opens an editor saving encrypted AES-256 YAML.',
        hint: 'Use `ansible-vault create`.',
      },
      {
        id: 'd13-cmd-5',
        topic: 'Targeting',
        prompt: 'Run `playbooks/site.yml` targeting only `web-01` using the limit flag.',
        expectedCommand: 'ansible-playbook playbooks/site.yml --limit web-01',
        acceptedPatterns: ['ansible-playbook playbooks/site\\.yml (--limit|-l) web-01'],
        explanation: 'Canary-limits playbook execution to a single host without editing inventory.',
        hint: 'Use `--limit` (or `-l`).',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd13-tr-1',
        topic: 'WSL2 Permissions',
        symptom: 'Ansible prints: `Ansible is being run in a world writable directory, ignoring it as an ansible.cfg source`.',
        question: 'Why does this happen on WSL2 and how do you fix it permanently?',
        rootCause: 'Repository is located on `/mnt/c/...` where Windows NTFS files mount as `0777`, which Ansible refuses to trust for `ansible.cfg`.',
        resolutionSteps: [
          'Move the repository into the native WSL2 Linux filesystem (`~/devops-labs/`).',
          'Set directory permissions to `0755` (`chmod 755 .`).',
          'Verify active config with `ansible --version`.',
        ],
      },
      {
        id: 'd13-tr-2',
        topic: 'SSH Host Keys',
        symptom: 'Playbook fails with `Host key verification failed` after recreating local Docker containers.',
        question: 'How do you fix this without turning off `host_key_checking`?',
        rootCause: 'Recreated containers generated new SSH host keys that conflict with cached fingerprints in `~/.ssh/known_hosts`.',
        resolutionSteps: [
          'Remove old entries with `ssh-keygen -R "[127.0.0.1]:2221"` (and 2222/2223).',
          'Re-scan current fingerprints with `ssh-keyscan -p 2221 127.0.0.1 >> ~/.ssh/known_hosts`.',
          'Re-run `ansible all -m ansible.builtin.ping`.',
        ],
      },
      {
        id: 'd13-tr-3',
        topic: 'Handlers',
        symptom: 'You updated `nginx.conf.j2` and ran the playbook, but Nginx didn’t reload because a later unrelated task failed.',
        question: 'Why was the handler skipped and how do you fix this design?',
        rootCause: 'Default Ansible behavior skips queued handlers if a play fails before finishing.',
        resolutionSteps: [
          'Fix the failing task so the play converges cleanly.',
          'Add `force_handlers: true` at the play level when already-applied config changes should still trigger reloads.',
          'If a following task depends on the reloaded daemon, add `meta: flush_handlers` directly after the config task.',
        ],
      },
      {
        id: 'd13-tr-4',
        topic: 'SSH Hardening',
        symptom: 'After deploying `99-hardening.conf`, `sshd -T` still reports `permitrootlogin yes`.',
        question: 'Why didn’t the drop-in file take effect?',
        rootCause: 'OpenSSH follows a FIRST-match-wins rule! An earlier file (e.g., `/etc/ssh/sshd_config.d/01-cloud.conf` or top of `/etc/ssh/sshd_config`) already declared `PermitRootLogin yes`.',
        resolutionSteps: [
          'Search precedence order with `grep -rn "PermitRootLogin" /etc/ssh/sshd_config /etc/ssh/sshd_config.d/`.',
          'Name your drop-in file to sort first (e.g., `00-hardening.conf`) or clean up conflicting earlier directives.',
          'Run `sshd -t && systemctl reload ssh` and verify with `sshd -T`.',
        ],
      },
      {
        id: 'd13-tr-5',
        topic: 'Ansible Vault',
        symptom: 'CI pipeline fails with `ERROR! Attempting to decrypt but no vault secrets found`.',
        question: 'How do you fix this securely inside GitHub Actions or Jenkins?',
        rootCause: 'Encrypted `vault.yml` file was encountered without supplying a Vault password.',
        resolutionSteps: [
          'Store the Vault password in CI secret store (`ANSIBLE_VAULT_PASSWORD`).',
          'Write it to a temp `0600` file during the job or configure `ANSIBLE_VAULT_PASSWORD_FILE` and pass `--vault-password-file`.',
          'Delete the temporary file inside an `always` / `post` cleanup block.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd13-sc-1',
        topic: 'Rolling Patching',
        title: 'Zero-Downtime OS Security Patching Across 40 Web Nodes',
        scenario: 'Your security team flags a critical OpenSSL CVE across 40 production Ubuntu EC2 web servers sitting behind an AWS ALB.',
        question: 'How would you design the Ansible playbook to patch all 40 nodes with zero customer downtime?',
        modelSolution: 'Use `serial: "20%"` (8 nodes at a time) and `max_fail_percentage: 0`. In `pre_tasks`, deregister the batch from ALB or touch a maintenance file causing `/healthz` to return 503 and wait for connection draining (`pause`). In `tasks`, patch `openssl` via `apt` (`state: latest`) and restart impacted services cleanly. In `post_tasks`, poll `/healthz` via `ansible.builtin.uri` (`retries: 10, delay: 5`) before advancing to the next batch.',
        tradeoffs: ['`serial` batches guarantee availability and blast-radius control', 'Total runtime takes longer than updating all 40 simultaneously', 'Requires reliable health checks so faulty batches halt immediately'],
      },
      {
        id: 'd13-sc-2',
        topic: 'Hybrid Multi-Cloud',
        title: 'Unified Linux Hardening Across AWS EC2 and Azure VMs',
        scenario: 'Your company runs identical Ubuntu microservices across AWS (`ap-south-1`) and Azure (`centralindia`) and wants one CIS baseline.',
        question: 'How do you structure a single Ansible repo without duplicating roles?',
        modelSolution: 'Maintain one shared `roles/` library (`ssh_hardening`, `common`, `node_exporter`) and one `playbooks/site.yml`. Isolate cloud differences strictly inside `inventory/aws/aws_ec2.yml` and `inventory/azure/azure_rm.yml` plus environment `group_vars/`. Pass `-i inventory/aws` or `-i inventory/azure` in CI pipelines.',
        tradeoffs: ['Single source of truth for compliance and patching', 'Needs clear tagging conventions aligned across AWS and Azure', 'Secrets should reference respective cloud secret managers via abstractions'],
      },
      {
        id: 'd13-sc-3',
        topic: 'Immutable vs Mutable',
        title: 'Slow Bootstrapping in Auto Scaling Groups',
        scenario: 'New autoscaled EC2 instances take 6 minutes to become healthy because cloud-init clones Ansible and installs 35 packages on every scale-out event.',
        question: 'How do you fix scale-out latency without throwing away your Ansible roles?',
        modelSolution: 'Shift heavy baseline roles (`common`, `ssh_hardening`, `nginx_app`, `node_exporter`) into a **Packer** golden AMI build triggered on every role merge to `main`. Leave only fast runtime config rendering (e.g., secrets/hostname registration, <15 seconds) at boot time.',
        tradeoffs: ['Cuts scale-out time from 6 minutes to ~30 seconds', 'Adds a lightweight image build pipeline to maintain', 'Reduces runtime network dependency on apt mirrors during incidents'],
      },
    ],
    miniProject: {
      title: 'Add a `sys_metrics` Baseline Role with Vault-Protected Scrape Credentials',
      prompt: 'Extend your Day 13 Ansible baseline repository by adding a third Galaxy role `sys_metrics` that writes a system inventory report (`/var/www/html/node-info.json`) rendered dynamically from `ansible_facts` (hostname, IP, CPUs, RAM MB, OS version) and verifies it via `ansible.builtin.uri`.',
      requirements: [
        'Create `roles/sys_metrics/` following exact Galaxy directory layout.',
        'Render valid JSON via Jinja2 (`to_nice_json`) using `ansible_facts`.',
        'Include an automated `ansible.builtin.uri` health check verifying HTTP 200 and JSON payload.',
        'Confirm `changed=0` on a second consecutive run.',
      ],
      acceptanceCriteria: [
        '`curl http://localhost:8081/node-info.json | jq .` returns valid JSON containing `web-01` facts.',
        'Re-running `ansible-playbook playbooks/site.yml` produces `changed=0, failed=0`.',
      ],
      estimatedMinutes: 30,
    },
  },
  interviews: [
    {
      id: 'd13-int-1',
      dayNumber: 13,
      category: 'Beginner',
      topic: 'Architecture',
      question: 'How does Ansible differ from Puppet and Chef, and why do teams prefer it for cloud-native Linux automation?',
      modelAnswer: 'Ansible is agentless, push-based over standard SSH/WinRM, and uses readable YAML rather than a Ruby DSL. Puppet and Chef historically require resident agents, certificate authorities, and pull-based master servers. Ansible’s minimal footprint makes bootstrapping ephemeral VMs, immutable images, and CI runners much simpler.',
      keyTerms: ['agentless', 'push-based', 'SSH', 'YAML', 'idempotency'],
      followUpQuestion: 'What happens if a managed Linux server does not have Python installed?',
      followUpAnswer: 'Standard Python modules fail. You can bootstrap Python using `ansible.builtin.raw` (with `gather_facts: false`), which executes raw shell commands directly over SSH.',
    },
    {
      id: 'd13-int-2',
      dayNumber: 13,
      category: 'Intermediate',
      topic: 'Variables & Precedence',
      question: 'Explain how you structure variables across dev, staging, and prod so teammates never accidentally overwrite production secrets.',
      modelAnswer: 'Use separate environment inventories (`inventory/dev`, `inventory/staging`, `inventory/prod`) each with its own `group_vars/all/vars.yml` (readable non-secrets) and `group_vars/all/vault.yml` (AES-256 encrypted secrets using distinct `--vault-id` passwords per environment). Keep safe fallback defaults in role `defaults/main.yml`, reference vault keys with a `vault_` prefix, and protect tasks with `no_log: true`.',
      keyTerms: ['group_vars', 'vault-id', 'AES-256', 'defaults', 'no_log'],
      followUpQuestion: 'Which variable override always wins over `group_vars` and `vars/main.yml`?',
      followUpAnswer: 'CLI extra variables passed via `-e` or `--extra-vars` always have the highest precedence (level 22).',
    },
    {
      id: 'd13-int-3',
      dayNumber: 13,
      category: 'Advanced',
      topic: 'Scale & Performance',
      question: 'Your playbook takes 25 minutes to configure 150 EC2 instances. How would you optimize it without sacrificing safety?',
      modelAnswer: 'Enable SSH multiplexing (`ControlMaster=auto`, `ControlPersist=60s`) and `pipelining = True`, raise `forks` from 5 to 30+, switch from looping single `apt` calls to passing package lists directly, enable persistent fact caching (`jsonfile` or Redis), use `async`+`poll` for long-running tasks, and consider migrating heavy static installs into Packer golden AMIs.',
      keyTerms: ['ControlPersist', 'pipelining', 'forks', 'fact caching', 'Packer'],
      followUpQuestion: 'What does `strategy: free` change, and when is it risky?',
      followUpAnswer: '`strategy: free` lets fast hosts race ahead without waiting for slower hosts on each task. It speeds up independent plays but breaks lockstep assumptions (e.g., waiting for all DB nodes before running migrations).',
    },
    {
      id: 'd13-int-4',
      dayNumber: 13,
      category: 'Scenario',
      topic: 'Rolling Deployments',
      question: 'Design an Ansible deployment strategy to upgrade Nginx config and OS packages across 20 production nodes with zero downtime.',
      modelAnswer: 'Use `serial: 4` and `max_fail_percentage: 0`. In `pre_tasks`, remove the batch from the load balancer or fail `/healthz` for graceful drain. Validate rendered templates with `validate: "/usr/sbin/nginx -t -c %s"`, reload gracefully via handler (`nginx -s reload`), then verify HTTP 200 in `post_tasks` with `uri` retries before re-attaching the batch and moving forward.',
      keyTerms: ['serial', 'max_fail_percentage', 'validate', 'graceful reload', 'health check'],
      followUpQuestion: 'Why use `state: reloaded` instead of `state: restarted` for Nginx?',
      followUpAnswer: '`reloaded` sends SIGHUP so Nginx spawns new workers with updated config while existing workers finish in-flight requests cleanly—zero dropped connections.',
    },
    {
      id: 'd13-int-5',
      dayNumber: 13,
      category: 'Troubleshooting',
      topic: 'SSH Hardening Lockout',
      question: 'After an engineer ran an SSH hardening role, `sshd -T` still showed `passwordauthentication yes` on half the fleet. What would you check?',
      modelAnswer: 'OpenSSH applies the FIRST matching directive it reads. Check `/etc/ssh/sshd_config` and alphabetical order inside `/etc/ssh/sshd_config.d/` (for instance, cloud-init often writes `50-cloud-init.conf` setting `PasswordAuthentication yes`, which overrides `99-hardening.conf`!). Rename the drop-in to `00-hardening.conf` or remove conflicting lines, verify with `sshd -t`, reload, and confirm via `sshd -T`.',
      keyTerms: ['sshd -T', 'first-match-wins', 'sshd_config.d', 'cloud-init'],
      followUpQuestion: 'How do you stop a bad SSH template from bricking remote access?',
      followUpAnswer: 'Always pass `validate: "/usr/sbin/sshd -t -f %s"` on the copy/template task and verify public-key login works before disabling passwords.',
    },
    {
      id: 'd13-int-6',
      dayNumber: 13,
      category: 'Command',
      topic: 'CLI Diagnostics',
      question: 'Which commands do you run in order to safely verify and dry-run an unfamiliar playbook against only `web-02`?',
      modelAnswer: '1) `ansible-inventory --graph` to verify groups/hosts, 2) `ansible-playbook site.yml --syntax-check` for YAML validation, 3) `ansible-lint site.yml` for quality checks, 4) `ansible-playbook site.yml --limit web-02 --check --diff` for a canary dry-run diff preview, and `-vvv` if connection debugging is needed.',
      keyTerms: ['ansible-inventory --graph', '--syntax-check', '--limit', '--check --diff', '-vvv'],
      followUpQuestion: 'How do you check which `ansible.cfg` file and overrides Ansible is currently reading?',
      followUpAnswer: 'Run `ansible --version` (shows active config path) and `ansible-config dump --only-changed`.',
    },
    {
      id: 'd13-int-7',
      dayNumber: 13,
      category: 'Incident',
      topic: 'Production Secret Leak',
      question: 'During a CI run, a teammate notices a production DB password printed in plaintext in Jenkins console logs from an Ansible task. Walk through your immediate incident response.',
      modelAnswer: '1) Immediately treat the credential as compromised—rotate the DB password right away and update Vault/AWS Secrets Manager/Azure Key Vault. 2) Purge/restrict access to the offending Jenkins build log. 3) Add `no_log: true` to the Ansible task and move the secret into Vault or dynamic cloud secret lookup. 4) Check git history (run gitleaks/trufflehog) to confirm nothing was committed. 5) Add `ansible-lint` and secret-scanning CI gates in a blameless postmortem.',
      keyTerms: ['credential rotation', 'no_log: true', 'log purge', 'secret scanning', 'blameless postmortem'],
      followUpQuestion: 'Why isn’t encrypting `vault.yml` alone enough to prevent secret leaks in logs?',
      followUpAnswer: 'Vault protects secrets at rest in Git, but Ansible decrypts them in memory during execution—without `no_log: true`, verbose callbacks or error dumps can print decrypted values into CI logs.',
    },
  ],
  resources: [
    {
      title: 'Ansible Official Documentation',
      type: 'Official Docs',
      url: 'https://docs.ansible.com/',
      description: 'Complete reference for `ansible-core`, playbooks, inventories, variables, Vault, roles, and best practices.',
      technology: 'Ansible',
    },
    {
      title: 'Ansible Playbook & Roles Guide',
      type: 'Official Docs',
      url: 'https://docs.ansible.com/ansible/latest/playbook_guide/index.html',
      description: 'Deep dive into templating, handlers, loops, conditionals, blocks, and variable precedence.',
      technology: 'Ansible',
    },
    {
      title: 'Ansible Vault User Guide',
      type: 'Official Docs',
      url: 'https://docs.ansible.com/ansible/latest/vault_guide/index.html',
      description: 'Encrypting files and inline strings with AES-256, Vault IDs, and CI password integration.',
      technology: 'Ansible',
    },
    {
      title: 'AWS EC2 Dynamic Inventory Plugin (`amazon.aws.aws_ec2`)',
      type: 'Official Docs',
      url: 'https://docs.ansible.com/ansible/latest/collections/amazon/aws/aws_ec2_inventory.html',
      description: 'Official parameter guide for discovering and grouping EC2 instances dynamically by tag and state.',
      technology: 'AWS',
    },
    {
      title: 'Azure RM Dynamic Inventory Plugin (`azure.azcollection.azure_rm`)',
      type: 'Official Docs',
      url: 'https://docs.ansible.com/ansible/latest/collections/azure/azcollection/azure_rm_inventory.html',
      description: 'Official guide for discovering Azure VMs via Azure Resource Manager and Managed Identities.',
      technology: 'Azure',
    },
    {
      title: 'Ansible Lint Official Docs',
      type: 'Official Docs',
      url: 'https://ansible.readthedocs.io/projects/lint/',
      description: 'Static analysis ruleset for enforcing FQCNs, idempotency, and production role hygiene.',
      technology: 'Ansible',
    },
  ],
};
