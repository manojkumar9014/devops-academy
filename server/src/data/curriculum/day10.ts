import type { DayCurriculum } from '../../../../shared/types.js';

export const day10: DayCurriculum = {
  dayNumber: 10,
  slug: 'jenkins-and-cicd',
  title: 'Jenkins and CI/CD',
  subtitle: 'Architect, automate, and secure Jenkins CI/CD pipelines from source commit to containerized delivery',
  phase: 'Phase 3: CI/CD & Automation',
  estimatedHours: 8,
  difficulty: 'Intermediate',
  skills: ['Jenkins', 'CI/CD', 'Docker', 'Git', 'Linux', 'DevSecOps'],
  overview:
    'Day 10 introduces Continuous Integration and Continuous Delivery (CI/CD) powered by Jenkins, the most widely deployed open-source automation server in enterprise environments. You will master Jenkins controller-agent architecture, run Jenkins LTS locally in Docker on WSL2 with persistent storage, compare Freestyle jobs against Scripted and Declarative Pipelines, author production-ready Jenkinsfiles with parallel stages and conditional rules, integrate GitHub webhooks and Docker builds, and harden credentials and RBAC for real-world teams.',
  objectives: [
    'Differentiate Continuous Integration, Continuous Delivery, and Continuous Deployment and map each phase to pipeline stages.',
    'Explain Jenkins controller, agent, executor, workspace, and JENKINS_HOME internals and size workers safely for a 16GB RAM workstation or cloud cluster.',
    'Deploy and configure Jenkins LTS locally using Docker Compose on Ubuntu WSL2 with persistent volumes and agent connectivity.',
    'Author maintainable Declarative Jenkinsfiles featuring stages, steps, environment, parameters, when conditions, parallel branches, and post actions.',
    'Integrate GitHub SCM polling, multibranch pipelines, webhooks, and Docker multi-stage image builds with BuildKit caching.',
    'Manage secrets securely via the Jenkins Credentials Provider, enforce RBAC, and troubleshoot pipeline failures systematically.',
  ],
  costWarning: {
    level: 'FREE_LOCAL',
    summary:
      'Everything in Day 10 runs 100% locally inside Docker on Ubuntu WSL2 at zero cloud cost. Optional webhook tunneling with smee.io and pushes to a free Docker Hub account are also free.',
    estimatedCost: '$0.00 / day (100% local Docker Compose)',
    cleanupReminder:
      'When finished practicing, stop containers with "docker compose down" to free approximately 1.5-2.5 GB of RAM on your 16GB workstation. Keep named volumes if you want to preserve Jenkins jobs.',
    tips: [
      'Cap Jenkins controller JVM heap with JAVA_OPTS="-Xms512m -Xmx1536m" so WSL2 stays responsive alongside VS Code.',
      'Prune dangling Docker build layers periodically using "docker builder prune -f" to protect SSD space.',
      'Use a free smee.io webhook proxy instead of exposing router ports when testing live GitHub webhooks from WSL2.',
      'Never run untrusted builds directly on the Jenkins controller node; isolate execution inside dedicated agent containers.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: Theory & Architecture', duration: '90 min', focus: 'CI/CD fundamentals, controller/agent internals, JENKINS_HOME, and executor sizing' },
    { block: 'Block 2: Installation & Agents', duration: '75 min', focus: 'Docker Compose Jenkins LTS on WSL2, SSH/Docker/K8s agents, and labels' },
    { block: 'Block 3: Pipeline Engineering', duration: '105 min', focus: 'Freestyle vs Scripted vs Declarative Jenkinsfiles, when, parallel, post, Shared Libraries' },
    { block: 'Block 4: Integrations & Security', duration: '75 min', focus: 'GitHub webhooks, multibranch pipelines, Docker builds, credentials, and RBAC' },
    { block: 'Block 5: Hands-on Lab & Project', duration: '105 min', focus: 'Build and run a complete automated Jenkins CI/CD pipeline locally' },
    { block: 'Block 6: Assessment & Interviews', duration: '30 min', focus: '20 MCQs, technical Q&A, command tasks, troubleshooting, and interview prep' },
  ],
  architectureDiagram: `
  [Developer] --git push--> [GitHub Repo] --webhook (smee.io/HTTPS)--> [Jenkins Controller :8080]
                                                                            |
                                           +--------------------------------+--------------------------------+
                                           | (config, credentials, UI,      | (JNLP :50000 / SSH :22)        |
                                           |  build history in $JENKINS_HOME|                                |
                                           v                                v                                v
                                   [Persistent Volume]            [Docker/SSH Agent #1]            [K8s Pod Agent #2]
                                                                  (Node/Python + Trivy)            (BuildKit + Helm)
                                                                            |                                |
                                                                            +---------------+----------------+
                                                                                            v
                                                                              [Docker Registry: Hub/ECR/ACR]
                                                                                            |
                                                                                            v
                                                                           [Staging / Prod Deployment Target]
`,
  lessons: [
    {
      id: 'day10-lesson1',
      dayNumber: 10,
      orderIndex: 1,
      title: 'CI/CD Fundamentals & Jenkins Architecture',
      summary:
        'Understand the cultural and technical pillars of CI/CD and dive deep into how Jenkins controllers, agents, executors, workspaces, and JENKINS_HOME coordinate automated builds.',
      durationMinutes: 55,
      skills: ['Jenkins', 'CI/CD', 'Linux', 'Git'],
      introduction:
        'Modern software teams ship changes dozens of times per day instead of once per quarter. Continuous Integration (CI) and Continuous Delivery/Deployment (CD) replace brittle, manual release checklists with automated, repeatable verification pipelines. Jenkins remains a cornerstone tool across startups and Fortune 500 enterprises because it is open source, infinitely extensible through 1,800+ plugins, and runs anywhere—from a single Docker container on WSL2 to Kubernetes clusters with ephemeral build pods.',
      definition:
        'Continuous Integration (CI) is the practice of automatically building, linting, and testing every code commit integrated into a shared repository. Continuous Delivery (CD) extends CI by packaging verified artifacts and preparing them for release to production via a gated approval step. Continuous Deployment removes the manual gate so every commit passing automated checks deploys automatically to production. Jenkins is an open-source, Java-based automation server that orchestrates these stages using a distributed controller-agent architecture.',
      whyNeeded:
        'Without automated CI/CD, teams suffer from "integration hell": long-lived feature branches diverge, bugs surface days before launch, deployments depend on undocumented shell steps on one engineer\'s laptop ("it works on my machine"), and rollbacks are slow and risky. Jenkins eliminates manual toil, provides auditable build histories with console logs and test reports, enforces consistent quality gates on every pull request, and shortens feedback loops from days to minutes.',
      howItWorksInternally:
        'Unlike database-backed SaaS tools, Jenkins stores almost all state directly on the filesystem inside $JENKINS_HOME (typically /var/jenkins_home). Job definitions live in jobs/<job-name>/config.xml, build logs and artifacts live under jobs/<job-name>/builds/<number>/, plugins reside in plugins/, and encrypted credentials live in credentials.xml unlocked by master.key and hudson.util.Secret. When a build triggers, the Jenkins Controller evaluates the job queue, matches the requested agent label to an idle Executor slot on a connected Agent, checks out source code into the agent\'s workspace directory, streams console output back to the controller over SSH or inbound WebSocket/JNLP (TCP port 50000), and archives build results.',
      architecture:
        'A production Jenkins topology separates orchestration from execution. The Controller hosts the web UI (HTTP 8080), REST API, scheduling queue, authentication/authorization engine, credential store, and plugin runtime. It should run zero executors (numExecutors = 0) so CPU-heavy builds or malicious build scripts cannot compromise the controller JVM or read master keys. Agents (static VMs over SSH, ephemeral Docker containers, or Kubernetes pods) connect to the controller, provide isolated workspaces, and run the actual compiler, test runner, scanner, and Docker build commands.',
      components: [
        { name: 'Jenkins Controller', role: 'Orchestrates pipelines, serves UI/API on port 8080, stores configs/logs in $JENKINS_HOME, and dispatches work to agents.' },
        { name: 'Jenkins Agent (Node)', role: 'Remote or containerized machine dedicated to executing build steps securely outside the controller.' },
        { name: 'Executor', role: 'A single concurrent execution slot on an agent; an agent with 2 executors can run 2 builds simultaneously.' },
        { name: 'Workspace', role: 'Temporary directory on the agent where source code is checked out and intermediate artifacts are produced.' },
        { name: 'Build Queue', role: 'Holds pending jobs waiting for an available executor matching their label, quiet period, or throttle limits.' },
        { name: 'Plugins (.jpi/.hpi)', role: 'Modular Java extensions providing Git, Pipeline, Docker, Credentials, Kubernetes, and notification integrations.' },
        { name: 'JENKINS_HOME', role: 'Root directory containing XML configs, plugins, secrets, job definitions, workspaces, and historical build artifacts.' },
      ],
      realWorldUseCases: [
        'Enterprise Java/Node/Python monorepos running automated unit tests, SonarQube analysis, and container builds on every GitHub pull request.',
        'Regulated banking and healthcare teams running self-hosted Jenkins inside private VPCs/VNets where source code cannot leave internal networks.',
        'Embedded firmware and mobile CI fleets connecting physical Linux, macOS, and Windows build agents to one central Jenkins controller.',
        'Hybrid-cloud migration pipelines deploying legacy IIS/VM workloads alongside modern Docker/Kubernetes microservices.',
      ],
      detailedExplanation:
        'Understanding the boundary between CI, Continuous Delivery, and Continuous Deployment prevents mismatched expectations when designing pipelines. In CI, the primary output is a fast signal (typically under 10 minutes) confirming the code compiles, follows style guidelines, passes unit and static security tests, and builds into a deployable artifact such as a Docker image or JAR file. In Continuous Delivery, that immutable artifact is promoted through Dev, QA, and Staging with automated integration and smoke tests, pausing at a manual approval gate before Production. In Continuous Deployment, automated canary metrics, synthetic tests, and rollback triggers replace the manual click.\n\nInternally, Jenkins uses the Stapler web framework on top of Jetty to map URLs directly to Java objects inside the controller JVM. Every build generates a sequentially numbered run directory containing log, build.xml, junitResult.xml (if published), and optional archived artifacts. Because Jenkins relies heavily on filesystem I/O for XML reads/writes and log streaming, placing $JENKINS_HOME on fast SSD/NVMe storage (or a dedicated EBS gp3 / Azure Managed Disk Premium SSD—never high-latency NFS unless carefully tuned) is essential for UI responsiveness.\n\nAnother critical architectural rule is treating Jenkins Configuration as Code (JCasC). Manually clicking through dozens of Manage Jenkins screens creates snowflake controllers that cannot be recreated during an outage. Pairing a pinned Docker image (jenkins/jenkins:lts) with a plugins.txt list and jenkins.yaml allows teams to rebuild the entire controller deterministically in minutes.',
      practicalImplementation:
        'When designing your Jenkins environment, start by deciding how builds scale and how state is backed up. Set Controller executors to 0 in Manage Jenkins -> Nodes -> Built-In Node -> Number of executors = 0, forcing all jobs to target labeled agents (for example, linux-docker, node-22, or terraform). Mount $JENKINS_HOME on a Docker named volume rather than a Windows /mnt/c bind mount—NTFS-to-ext4 translation in WSL2 dramatically slows Git checkouts and plugin extraction. Track all plugins explicitly with jenkins-plugin-cli and keep backups of jobs/, secrets/, credentials.xml, and config.xml (excluding large caches and temporary workspaces).',
      commands: [
        {
          command: 'docker inspect jenkins-controller --format "{{range .Mounts}}{{.Source}} -> {{.Destination}}{{println}}{{end}}"',
          description: 'Inspect where $JENKINS_HOME is mounted inside the Jenkins container.',
          explanation: 'Verifies that Jenkins state persists on a Docker named volume rather than ephemeral container storage or slow Windows /mnt/c paths.',
          expectedOutput: '/var/lib/docker/volumes/jenkins_home/_data -> /var/jenkins_home',
        },
        {
          command: 'docker exec jenkins-controller ls -la /var/jenkins_home',
          description: 'Explore core directories and XML files inside $JENKINS_HOME.',
          explanation: 'Confirms presence of config.xml, credentials.xml, jobs/, plugins/, secrets/, and users/ backing the controller state.',
          expectedOutput: 'drwxr-xr-x 10 jenkins jenkins 4096 config.xml credentials.xml jobs plugins secrets users',
        },
        {
          command: 'docker exec jenkins-controller cat /var/jenkins_home/config.xml | grep -E "numExecutors|version"',
          description: 'Check Jenkins version and controller executor count from config.xml.',
          explanation: 'Audits whether the built-in node has been hardened to zero executors so builds run strictly on isolated agents.',
          expectedOutput: '  <version>2.479.3</version>\n  <numExecutors>0</numExecutors>',
        },
        {
          command: 'docker exec jenkins-controller jenkins-plugin-cli --list | head -n 15',
          description: 'List installed Jenkins plugins and pinned versions.',
          explanation: 'Useful for generating reproducible plugins.txt files and auditing outdated plugins with known CVEs.',
          expectedOutput: 'git:5.6.0\nworkflow-aggregator:600.vb_57cdd26fdd7\ndocker-workflow:580.vc0c340686b_54',
        },
      ],
      configurationExamples: [
        {
          title: 'Minimal Jenkins Configuration as Code (JCasC)',
          filename: 'jenkins.yaml',
          language: 'yaml',
          code: `jenkins:
  systemMessage: "DevOps Academy - Hardened Local Jenkins Controller"
  numExecutors: 0
  mode: EXCLUSIVE
  securityRealm:
    local:
      allowsSignup: false
      users:
        - id: "\${JENKINS_ADMIN_ID:-admin}"
          password: "\${JENKINS_ADMIN_PASSWORD}"
  authorizationStrategy:
    loggedInUsersCanDoAnything:
      allowAnonymousRead: false
unclassified:
  location:
    url: "http://localhost:8080/"`,
          explanation: 'Declaratively disables executors on the built-in controller node, blocks anonymous read access, and parameterizes admin credentials via environment variables.',
        },
      ],
      commonErrors: [
        {
          error: 'Plugin dependency conflict / failed to load after upgrade',
          cause: 'An upgraded plugin requires a newer Jenkins core LTS or incompatible sibling plugin version.',
          fix: 'Pin exact versions in plugins.txt, test upgrades in a staging container copy of $JENKINS_HOME, and resolve warnings shown in Manage Jenkins -> Plugins.',
        },
        {
          error: 'Slow UI and 502 timeouts during builds',
          cause: 'Heavy builds running directly on the controller node exhaust JVM heap, CPU, or disk I/O.',
          fix: 'Set controller numExecutors to 0, offload builds to dedicated agents, and tune JAVA_OPTS heap (-Xmx) with G1GC.',
        },
        {
          error: 'All jobs stuck in "Pending - Waiting for next available executor"',
          cause: 'Job agent label does not match any online agent, or all executors are busy or offline.',
          fix: 'Inspect Manage Jenkins -> Nodes to verify online status, labels, disk space thresholds, and available executor count.',
        },
      ],
      troubleshooting: [
        'Inspect live controller logs via "docker logs -f --tail 100 jenkins-controller" to spot Java stack traces or plugin boot errors.',
        'Check controller disk space and inodes inside /var/jenkins_home; Jenkins automatically marks nodes offline when free disk falls below ~1 GB.',
        'Use Manage Jenkins -> System Information and Load Statistics to correlate queue spikes with executor exhaustion.',
        'Verify TCP connectivity on port 8080 (UI/WebSocket) and port 50000 (inbound JNLP agent protocol) from agent hosts.',
      ],
      securityBestPractices: [
        'Always set numExecutors = 0 on the built-in controller node to isolate build code from master.key and credentials.xml.',
        'Disable anonymous read access immediately and enable CSRF Protection (Default Crumb Issuer).',
        'Enable the Agent-to-Controller Access Control subsystem so agents cannot read arbitrary controller files.',
        'Keep Jenkins LTS and plugins patched monthly against Jenkins Security Advisories.',
      ],
      awsExamples: {
        title: 'Jenkins Controller on AWS ECS Fargate / EC2 with EFS',
        description: 'On AWS, teams deploy the Jenkins controller on an EC2 instance (or ECS Fargate task) with $JENKINS_HOME backed by EBS gp3 (or EFS for Fargate failover), fronted by an ALB with ACM TLS, while auto-scaling EC2 or EKS pod agents for builds.',
        example: 'ALB (HTTPS:443) -> Jenkins Controller (EC2 t3.medium, EBS gp3 /var/jenkins_home) -> Auto Scaling EC2 Spot Agents / EKS Pod Agents -> Push to ECR.',
      },
      azureEquivalents: {
        title: 'Jenkins on Azure VM / AKS + Managed Disk',
        description: 'On Azure, teams host the Jenkins controller on a Linux VM with Azure Managed Disk (Premium SSD) behind Application Gateway or run it in AKS with a PersistentVolumeClaim, alongside Azure Pipelines as a managed alternative.',
        example: 'Azure Application Gateway (TLS) -> Jenkins Controller (Standard_D2s_v5 + Premium SSD) -> Azure VMSS Agent Pool / AKS Ephemeral Pod Agents -> Push to ACR.',
      },
      interviewQuestions: [
        {
          question: 'Why should you never run builds directly on the Jenkins controller node?',
          answer: 'Build scripts execute arbitrary code from repositories. Running them on the controller exposes $JENKINS_HOME—including encrypted credentials, master.key, and job configs—and allows a runaway build to exhaust controller CPU/RAM/disk, crashing Jenkins for every team.',
        },
        {
          question: 'What is the difference between Continuous Delivery and Continuous Deployment?',
          answer: 'Both automate building, testing, and staging artifacts on every commit. Continuous Delivery stops at a manual approval gate before releasing to production (business decides when), whereas Continuous Deployment automatically pushes every green build to production with no human click.',
        },
      ],
      practicalAssignment: {
        title: 'Map Your Team CI/CD Architecture',
        objective: 'Diagram a hardened Jenkins controller-agent layout and identify every port, volume, and credential boundary.',
        steps: [
          'Sketch the flow from developer Git push through GitHub webhook, Jenkins controller, labeled build agent, container registry, and staging target.',
          'List 3 files/directories inside $JENKINS_HOME that must be backed up and 2 directories that can be excluded (e.g., workspace, caches).',
          'Calculate executor counts for a 4-vCPU / 8GB agent running Docker builds (typically 1-2 executors to prevent OOM kills).',
        ],
        deliverable: 'A Markdown file architecture-notes.md with an ASCII diagram, port table (8080/50000/22), and backup policy.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day10-lesson2',
      dayNumber: 10,
      orderIndex: 2,
      title: 'Installing Jenkins LTS Locally & Managing Agents',
      summary:
        'Deploy Jenkins LTS cleanly in Docker Compose on Ubuntu WSL2 and learn how SSH agents, Docker cloud agents, and Kubernetes pod agents scale build execution.',
      durationMinutes: 60,
      skills: ['Jenkins', 'Docker', 'Kubernetes', 'Linux'],
      introduction:
        'Running Jenkins directly on your host OS pollutes system Java versions and complicates cleanup. Running Jenkins LTS inside Docker Compose on Ubuntu WSL2 gives you a reproducible, isolated controller identical to Linux production deployments. Once the controller is up, you will connect build agents—the real workhorses of Jenkins—comparing static SSH agents, dynamic Docker agents, and ephemeral Kubernetes pod agents.',
      definition:
        'Jenkins LTS (Long-Term Support) is a stable release branch updated every 12 weeks with backported security and bug fixes, recommended for production and training. A Jenkins Agent connects to the controller using either outbound SSH (controller initiates TCP/22 to agent) or inbound WebSocket/JNLP (agent connects to controller TCP/8080 WebSocket or TCP/50000 JNLP). Labels tag agents by capability (e.g., docker, node22, python312) so pipelines request the exact runtime they need.',
      whyNeeded:
        'A single hardcoded host cannot satisfy teams building Go microservices, Node 22 frontends, Python ML jobs, and Docker images concurrently. Static SSH agents give predictable warm caches for fast builds, while dynamic Docker and Kubernetes agents spin up clean environments on demand, eliminate dependency drift between jobs, and scale to zero overnight to save cloud spend.',
      howItWorksInternally:
        'When installing Jenkins via Docker Compose, mapping port 8080 exposes the web UI and WebSocket agent endpoint, while port 50000 supports legacy TCP JNLP inbound agents. On first boot, Jenkins detects no admin account, generates a random 32-character secret in /var/jenkins_home/secrets/initialAdminPassword, and launches the setup wizard. For SSH agents, the controller stores the private SSH key in Credentials, connects via sshd on the agent, copies remoting.jar into the remote root directory, and executes the agent JVM process. For Docker agents, the controller talks to the Docker Engine API (docker.sock or TLS TCP:2376), creates a container from your agent image, runs the stage commands, and removes the container afterwards. For Kubernetes agents, the Kubernetes plugin calls the cluster API to schedule a Pod containing a jnlp sidecar plus one container per build tool.',
      architecture:
        'In our 16GB RAM WSL2 lab, we run two lightweight containers on a dedicated Docker bridge network (jenkins-net): (1) jenkins-controller (jenkins/jenkins:lts-jdk21) with JAVA_OPTS capped at 1.5GB and a named volume jenkins_home, and (2) jenkins-agent (jenkins/ssh-agent or jenkins/inbound-agent) equipped with Git, Docker CLI, and Node/Python. This mirrors a production split without overloading RAM. For Docker-in-Docker builds, mounting /var/run/docker.sock (convenient locally) vs running a rootless DinD sidecar (stronger isolation in CI) is an important security trade-off.',
      components: [
        { name: 'jenkins/jenkins:lts-jdk21', role: 'Official LTS controller image bundled with OpenJDK 21.' },
        { name: 'SSH Agent (jenkins/ssh-agent)', role: 'Static Linux worker accepting SSH connections from the controller on port 22 with public key auth.' },
        { name: 'Inbound Agent (jenkins/inbound-agent)', role: 'Agent connecting outward to controller via WebSocket or port 50000—ideal behind NAT/firewalls.' },
        { name: 'Docker Cloud Agent', role: 'On-demand container spawned per build via the Docker plugin and destroyed upon completion.' },
        { name: 'Kubernetes Pod Agent', role: 'Ephemeral multi-container Pod scheduled in AKS/EKS/kind with jnlp sidecar and tool containers.' },
        { name: 'Node Labels', role: 'Tags like "linux-docker" or "gpu" matching pipeline agent selectors to capable nodes.' },
      ],
      realWorldUseCases: [
        'Local WSL2 development rig replicating an enterprise controller + SSH worker with zero VM overhead.',
        'Cost-sensitive startup running Jenkins on EKS/AKS where build pods launch in 5 seconds and scale to zero after hours.',
        'Air-gapped data centers where outbound SSH from controller is blocked, requiring inbound WebSocket agents through an HTTPS proxy.',
        'Polyglot teams isolating Java 17, Java 21, and Node 22 builds in distinct ephemeral Docker agent images.',
      ],
      detailedExplanation:
        'Selecting the right agent strategy balances startup speed, security isolation, and cost. Static SSH agents stay online 24/7 with warm Maven/npm/Docker layer caches, giving sub-second startup, but drift over time unless rebuilt with Packer/Ansible and cost money while idle. Dynamic Docker agents provide clean, reproducible builds using versioned container images and reclaim memory when finished, though they need a Docker daemon socket or DinD service. Kubernetes pod agents are the gold standard at scale: each pipeline can specify its own YAML pod template (e.g., node:22-alpine + trivy + kubectl), share a single workspace emptyDir volume across containers, and autoscale cluster nodes via Karpenter or Cluster Autoscaler.\n\nWhen working on Windows 10/11 with WSL2, pay attention to file ownership and permissions. Inside jenkins/jenkins:lts-jdk21, the jenkins user has UID 1000 and GID 1000. Using a Docker named volume automatically sets the correct ownership, avoiding "Permission denied" errors on /var/jenkins_home/copy_reference_file.log. If you mount /var/run/docker.sock into a container for Docker builds, ensure the container process belongs to the host docker group GID (stat -c %g /var/run/docker.sock) or run a dedicated docker:dind sidecar over TLS.',
      practicalImplementation:
        'Create a dedicated workspace folder ~/devops-academy/day10-jenkins in Ubuntu WSL2. Write a docker-compose.yml defining jenkins-net, a named volume jenkins_home, the Jenkins controller with capped JVM memory, and an SSH or inbound agent. Launch with docker compose up -d, extract initialAdminPassword, install suggested plugins plus Docker Pipeline and Configuration as Code, set controller executors to 0, and register your agent node with label "docker-linux".',
      commands: [
        {
          command: 'mkdir -p ~/devops-academy/day10-jenkins && docker compose -f ~/devops-academy/day10-jenkins/docker-compose.yml up -d',
          description: 'Launch Jenkins LTS controller and agent stack in the background.',
          explanation: 'Creates the isolated Docker network, persistent jenkins_home volume, and starts the controller listening on localhost:8080.',
          expectedOutput: '[+] Running 3/3\n ✔ Network day10-jenkins_jenkins-net  Created\n ✔ Container jenkins-controller       Started\n ✔ Container jenkins-agent            Started',
        },
        {
          command: 'docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword',
          description: 'Retrieve the one-time bootstrap password for the Jenkins setup wizard.',
          explanation: 'Required the first time you visit http://localhost:8080 before creating your personal admin account.',
          expectedOutput: '9b4f8c1d7e2a4b6c8d0e1f2a3b4c5d6e',
        },
        {
          command: 'docker stats --no-stream --format "table {{.Name}}\\t{{.CPUPerc}}\\t{{.MemUsage}}" jenkins-controller jenkins-agent',
          description: 'Verify Jenkins RAM and CPU consumption stays within 16GB WSL2 budget.',
          explanation: 'Confirms JAVA_OPTS memory caps keep the controller around 700MB-1.2GB RAM with comfortable headroom.',
          expectedOutput: 'NAME                 CPU %     MEM USAGE / LIMIT\njenkins-controller   1.15%     782.4MiB / 2GiB\njenkins-agent        0.08%     142.1MiB / 2GiB',
        },
        {
          command: 'stat -c "%g" /var/run/docker.sock',
          description: 'Find the numeric GID of the Docker socket on WSL2.',
          explanation: 'Allows granting an agent container non-root access to Docker without running the agent process as UID 0.',
          expectedOutput: '999',
        },
      ],
      configurationExamples: [
        {
          title: 'Local Jenkins LTS Controller + Inbound Agent Docker Compose',
          filename: 'docker-compose.yml',
          language: 'yaml',
          code: `services:
  jenkins-controller:
    image: jenkins/jenkins:lts-jdk21
    container_name: jenkins-controller
    restart: unless-stopped
    ports:
      - "8080:8080"
      - "50000:50000"
    environment:
      - JAVA_OPTS=-Djenkins.install.runSetupWizard=true -Xms512m -Xmx1536m
      - TZ=UTC
    volumes:
      - jenkins_home:/var/jenkins_home
    deploy:
      resources:
        limits:
          memory: 2g
    networks:
      - jenkins-net

  jenkins-agent:
    image: jenkins/ssh-agent:latest-jdk21
    container_name: jenkins-agent
    restart: unless-stopped
    environment:
      - JENKINS_AGENT_SSH_PUBKEY=\${JENKINS_AGENT_SSH_PUBKEY}
    volumes:
      - jenkins_agent_work:/home/jenkins/agent
    deploy:
      resources:
        limits:
          memory: 2g
    networks:
      - jenkins-net

volumes:
  jenkins_home:
  jenkins_agent_work:

networks:
  jenkins-net:
    driver: bridge`,
          explanation: 'Runs a memory-capped Jenkins LTS controller and an isolated SSH agent on a private bridge network with named volumes optimized for WSL2 I/O.',
        },
        {
          title: 'Kubernetes Pod Agent Template (Declarative Pipeline)',
          filename: 'Jenkinsfile.k8s-agent',
          language: 'groovy',
          code: `agent {
  kubernetes {
    yaml '''
apiVersion: v1
kind: Pod
spec:
  containers:
    - name: node
      image: node:22-alpine
      command: ['sleep']
      args: ['99d']
      resources:
        requests: { cpu: "250m", memory: "256Mi" }
        limits: { cpu: "1000m", memory: "1Gi" }
    - name: trivy
      image: aquasec/trivy:latest
      command: ['sleep']
      args: ['99d']
'''
  }
}`,
          explanation: 'Defines an ephemeral Kubernetes pod agent running Node.js and Trivy sidecar containers that share the checked-out workspace automatically.',
        },
      ],
      commonErrors: [
        {
          error: 'touch: cannot touch \'/var/jenkins_home/copy_reference_file.log\': Permission denied',
          cause: 'Host directory bind-mount is owned by root instead of UID 1000 (jenkins user).',
          fix: 'Use a Docker named volume (jenkins_home:/var/jenkins_home) or run "sudo chown -R 1000:1000 ./jenkins_home" before starting.',
        },
        {
          error: 'Agent SSH connection failed: Auth fail / Key exchange error',
          cause: 'Public key missing from JENKINS_AGENT_SSH_PUBKEY or mismatched private key type/passphrase in Jenkins Credentials.',
          fix: 'Generate an Ed25519 key pair without passphrase, inject the public key into the agent container, and paste the full private key into SSH Username with private key (username: jenkins).',
        },
        {
          error: 'Got permission denied while trying to connect to the Docker daemon socket',
          cause: 'The jenkins user inside the agent container is not in the host docker socket group.',
          fix: 'Add group_add with the numeric GID from "stat -c %g /var/run/docker.sock", or switch to a docker:dind sidecar with TCP TLS.',
        },
      ],
      troubleshooting: [
        'If localhost:8080 is unreachable from Windows browser, verify Docker Desktop WSL2 integration is enabled and port 8080 is not occupied (ss -tlnp | grep 8080).',
        'Verify agent-to-controller DNS resolution by running "docker exec jenkins-agent ping -c 2 jenkins-controller".',
        'Inspect Agent Log inside Manage Jenkins -> Nodes -> <agent-name> -> Log to distinguish SSH auth errors from Java version mismatches.',
        'Ensure controller and agent run matching major Java versions (JDK 21 recommended for current Jenkins LTS).',
      ],
      securityBestPractices: [
        'Prefer outbound WebSocket/SSH with Ed25519 keys over unencrypted TCP/50000 when agents traverse shared networks.',
        'Avoid mounting /var/run/docker.sock in multi-tenant production CI; it grants root-equivalent control over the host node. Use rootless BuildKit, Kaniko, or isolated DinD instead.',
        'Restrict Host Key Verification Strategy on SSH agents to "Manually trusted key Verification Strategy" or "Known hosts file" rather than "Non verifying".',
        'Set CPU and memory limits on agent containers so a leaking test suite cannot freeze the host.',
      ],
      awsExamples: {
        title: 'Dynamic EC2 & EKS Build Agents on AWS',
        description: 'Use the Jenkins Amazon EC2 plugin with Spot Instances for cost-effective Docker builds, or the Kubernetes plugin on EKS with Karpenter scaling build nodes down to zero at night.',
        example: 'Jenkins Controller -> EKS Cluster (jenkins-agents namespace) -> Karpenter Spot NodePool (c7g/c6i) -> Auto-terminate idle pods after 5 min.',
      },
      azureEquivalents: {
        title: 'Azure VMSS & AKS Build Agents',
        description: 'Use the Azure VM Agents plugin backed by a Virtual Machine Scale Set (Spot priority) or the Kubernetes plugin targeting an AKS user node pool with cluster autoscaler enabled.',
        example: 'Jenkins Controller -> AKS user node pool (min=0, max=5, Spot VM) -> Pod Template with ACR credentials via Workload Identity.',
      },
      interviewQuestions: [
        {
          question: 'Compare SSH agents vs Inbound (WebSocket/JNLP) agents in Jenkins.',
          answer: 'With SSH agents, the controller opens TCP/22 to the agent—simple on flat LANs and great for static VMs. With Inbound agents, the agent initiates the connection to the controller (WebSocket over 443/8080 or TCP/50000), making it ideal for agents behind NAT/firewalls, ephemeral Docker containers, and Kubernetes pods.',
        },
        {
          question: 'What is the security risk of mounting /var/run/docker.sock into a Jenkins agent?',
          answer: 'Access to the Docker socket effectively grants root privileges on the underlying host because any build script can spawn a privileged container mounting the host root filesystem (docker run -v /:/host). In shared CI, prefer rootless BuildKit, Kaniko, or dedicated ephemeral VMs.',
        },
      ],
      practicalAssignment: {
        title: 'Stand Up a Two-Node Jenkins Topology',
        objective: 'Run Jenkins LTS controller and a labeled SSH agent on Ubuntu WSL2 with zero executors on the controller.',
        steps: [
          'Generate an Ed25519 SSH key pair inside ~/.ssh/jenkins_agent.',
          'Deploy controller + SSH agent using docker-compose.yml with 2g memory limits each.',
          'Complete the setup wizard, set controller Built-In Node executors to 0, register the SSH agent with label "linux-agent", and verify green online status.',
        ],
        deliverable: 'Screenshot or saved CLI output showing jenkins-agent online with label "linux-agent" and controller executors set to 0.',
        estimatedMinutes: 30,
      },
    },
    {
      id: 'day10-lesson3',
      dayNumber: 10,
      orderIndex: 3,
      title: 'Freestyle Jobs vs Pipelines & Declarative Jenkinsfile Mastery',
      summary:
        'Transition from brittle UI-only Freestyle jobs to version-controlled Declarative Jenkinsfiles using stages, steps, environment, parameters, when, parallel, post, and Shared Libraries.',
      durationMinutes: 65,
      skills: ['Jenkins', 'CI/CD', 'Git'],
      introduction:
        'Historically, engineers configured Jenkins builds through Freestyle jobs by clicking checkboxes and pasting Bash snippets into web forms. While fine for a quick one-off script, Freestyle jobs lack code review, version history, rollback, and complex branching logic. Jenkins Pipeline-as-Code solves this by storing the entire build-test-deploy workflow inside a Jenkinsfile committed right alongside application source code.',
      definition:
        'A Freestyle job is a single-purpose UI-configured Jenkins task executing sequential build steps. A Jenkins Pipeline is a suite of plugins implementing continuous delivery pipelines as code in a Jenkinsfile. Declarative Pipeline uses a strict, opinionated, easy-to-read Groovy DSL wrapped in a pipeline { ... } block with built-in syntax validation, whereas Scripted Pipeline uses imperative Groovy wrapped in a node { ... } block for highly dynamic meta-programming.',
      whyNeeded:
        'When your CI/CD definition lives in Git as a Jenkinsfile, every pipeline change goes through pull requests, peer review, and branch history. Developers can modify build steps on a feature branch without breaking main. Declarative syntax standardizes pipelines across dozens of microservices, supports parallel execution to cut build times in half, and enforces clean post-build cleanup regardless of pass or failure.',
      howItWorksInternally:
        'Jenkins executes Pipelines using a Groovy CPS (Continuation-Passing Style) transformation engine. Every time a pipeline runs a step (like sh, input, or sleep), CPS serializes the execution state to disk inside $JENKINS_HOME so pipelines can survive controller restarts mid-build ("Resuming build"). Because of CPS serialization, non-serializable Java objects inside Groovy loops throw NotSerializableException—which is why Declarative syntax and keeping heavy logic in shell scripts or @NonCPS helpers is best practice.',
      architecture:
        'A well-structured Declarative Jenkinsfile separates concerns across top-level blocks: agent (where it runs), options (timeouts, build retention, timestamps, disableConcurrentBuilds), parameters (runtime user inputs), environment (constants and credentials() bindings), triggers (cron or pollSCM), stages (sequential or parallel phases), and post (always/success/failure/unstable/cleanup actions). Common logic repeated across repositories is extracted into a versioned Jenkins Shared Library loaded with @Library(\'company-ci@v1.2\').',
      components: [
        { name: 'pipeline { }', role: 'Mandatory top-level block for every Declarative Jenkinsfile.' },
        { name: 'agent', role: 'Selects executor node or container at pipeline root or per-stage (any, none, label, docker, kubernetes).' },
        { name: 'stages / stage / steps', role: 'Hierarchical structure grouping executable shell, plugin, and DSL commands.' },
        { name: 'when { }', role: 'Conditional guard evaluating branch names, tags, environment vars, or change sets before running a stage.' },
        { name: 'parallel { }', role: 'Runs independent stages concurrently (e.g., lint, unit tests, SAST scan) to shorten wall-clock duration.' },
        { name: 'post { }', role: 'Lifecycle hooks (always, success, failure, unstable, cleanup) guaranteeing reports, notifications, and workspace cleanup.' },
        { name: 'options & parameters', role: 'Pipeline guardrails (timeout, retry, buildDiscarder) and typed inputs (string, choice, booleanParam).' },
        { name: 'Shared Library', role: 'Central Git repo holding reusable vars/*.groovy pipeline steps shared across multiple projects.' },
      ],
      realWorldUseCases: [
        'Running ESLint, Jest unit tests, and Trivy vulnerability scans inside a parallel {} block to reduce CI feedback from 12 minutes to 4 minutes.',
        'Using when { branch "main" } to deploy to staging automatically while PR branches only build and test.',
        'Using parameters { choice(name: "DEPLOY_ENV", choices: ["dev", "staging", "prod"]) } with input approval for controlled releases.',
        'Enforcing organization-wide Docker build and Slack notification standards via a versioned Shared Library.',
      ],
      detailedExplanation:
        'Comparing Freestyle, Scripted, and Declarative pipelines clarifies when to use each. Freestyle jobs are useful only for legacy maintenance or trivial sysadmin cron tasks (e.g., nightly disk cleanup). Scripted Pipelines offer full Groovy flexibility—dynamic loops generating stages from JSON manifests, custom try/catch/finally blocks, and complex API polling—but are harder for new engineers to read and easier to tangle with CPS serialization bugs. Declarative Pipelines are the modern default: they validate structure before running, support the Visual Pipeline Editor, integrate cleanly with Blue Ocean, and provide an escape hatch via script { ... } blocks whenever imperative Groovy is genuinely needed.\n\nNotice how the post block behaves: stage-level post runs right after that stage finishes, while pipeline-level post runs after all stages finish. Always pair archiveArtifacts or junit test publishing inside post { always { ... } } so test failure reports are still captured when a test command exits non-zero! Likewise, set timeout(time: 20, unit: "MINUTES") and buildDiscarder(logRotator(numToKeepStr: "20")) in options so runaway builds never block executors forever or fill controller disks.',
      practicalImplementation:
        'Standardize every repository with a root Jenkinsfile using Declarative syntax. Start with agent { label "linux-docker" }, add timestamps() and timeout() under options, use environment {} with credentials() bindings, parallelize independent verification stages, gate deployment with when { branch "main" }, and finish with post { always { cleanWs() } } plus junit report publishing. Validate syntax before pushing using the Jenkins Declarative Linter API or VS Code Jenkinsfile extension.',
      commands: [
        {
          command: 'curl -s -X POST -u admin:$JENKINS_TOKEN -F "jenkinsfile=<Jenkinsfile" http://localhost:8080/pipeline-model-converter/validate',
          description: 'Validate a Declarative Jenkinsfile against your live Jenkins controller before committing.',
          explanation: 'Catches missing braces, invalid directives, or misspelled blocks instantly from WSL2 without triggering a real build.',
          expectedOutput: 'Jenkinsfile successfully validated.',
        },
        {
          command: 'curl -s -X POST -u admin:$JENKINS_TOKEN http://localhost:8080/job/demo-app/build',
          description: 'Trigger a parameterized or standard Jenkins pipeline build via REST API.',
          explanation: 'Enables scripting automated build triggers or testing pipelines from CI hooks.',
          expectedOutput: '(HTTP 201 Created with Location header pointing to queue item)',
        },
        {
          command: 'curl -s -u admin:$JENKINS_TOKEN http://localhost:8080/job/demo-app/lastBuild/consoleText | tail -n 20',
          description: 'Stream the tail of the latest build console log directly in WSL2.',
          explanation: 'Speeds up debugging inside VS Code terminal without repeatedly switching browser tabs.',
          expectedOutput: 'Finished: SUCCESS',
        },
        {
          command: 'curl -s -u admin:$JENKINS_TOKEN "http://localhost:8080/job/demo-app/lastBuild/api/json?tree=result,duration,number"',
          description: 'Query structured JSON metadata for the latest pipeline run.',
          explanation: 'Demonstrates how monitoring dashboards and ChatOps bots read build status and duration programmatically.',
          expectedOutput: '{"_class":"org.jenkinsci.plugins.workflow.job.WorkflowRun","duration":42180,"number":7,"result":"SUCCESS"}',
        },
      ],
      configurationExamples: [
        {
          title: 'Production-Grade Declarative Jenkinsfile',
          filename: 'Jenkinsfile',
          language: 'groovy',
          code: `pipeline {
  agent any

  options {
    timestamps()
    ansiColor('xterm')
    disableConcurrentBuilds()
    timeout(time: 20, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '15'))
  }

  parameters {
    choice(name: 'TARGET_ENV', choices: ['dev', 'staging'], description: 'Target environment')
    booleanParam(name: 'SKIP_SCAN', defaultValue: false, description: 'Skip vulnerability scan (emergency only)')
  }

  environment {
    APP_NAME   = 'payments-api'
    IMAGE_TAG  = "\${env.BUILD_NUMBER}-\${env.GIT_COMMIT?.take(7) ?: 'local'}"
    NODE_ENV   = 'test'
  }

  stages {
    stage('Checkout & Info') {
      steps {
        sh 'echo "Building \${APP_NAME}:\${IMAGE_TAG} on branch \${env.BRANCH_NAME ?: "manual"}"'
      }
    }

    stage('Quality Gates') {
      parallel {
        stage('Lint') {
          steps { sh 'npm ci && npm run lint' }
        }
        stage('Unit Tests') {
          steps { sh 'npm test -- --ci --reporters=default --reporters=jest-junit' }
          post {
            always { junit allowEmptyResults: true, testResults: 'junit.xml' }
          }
        }
        stage('Security Scan') {
          when { expression { !params.SKIP_SCAN } }
          steps { sh 'npm audit --audit-level=high || true' }
        }
      }
    }

    stage('Package Artifact') {
      steps {
        sh 'mkdir -p dist && tar -czf dist/\${APP_NAME}-\${IMAGE_TAG}.tar.gz package.json src/'
        archiveArtifacts artifacts: 'dist/*.tar.gz', fingerprint: true
      }
    }

    stage('Deploy Gate') {
      when {
        anyOf {
          branch 'main'
          expression { params.TARGET_ENV == 'staging' }
        }
      }
      input {
        message "Approve deployment of \${APP_NAME}:\${IMAGE_TAG} to \${params.TARGET_ENV}?"
        ok 'Deploy Now'
      }
      steps {
        sh 'echo "Deploying \${APP_NAME}:\${IMAGE_TAG} to \${params.TARGET_ENV}"'
      }
    }
  }

  post {
    success { echo "Pipeline succeeded for \${APP_NAME}:\${IMAGE_TAG}" }
    failure { echo "Pipeline failed! Inspect console log and JUnit artifacts." }
    always  { cleanWs(deleteDirs: true, notFailBuild: true) }
  }
}`,
          explanation: 'Demonstrates every core Declarative directive: options, parameters, environment, parallel quality gates, conditional when blocks, manual input approval, artifact fingerprinting, JUnit reporting, and workspace cleanup.',
        },
        {
          title: 'Compact Scripted Pipeline (Comparison Reference)',
          filename: 'Jenkinsfile.scripted',
          language: 'groovy',
          code: `node('linux-agent') {
  try {
    stage('Checkout') { checkout scm }
    stage('Dynamic Services') {
      def services = ['auth', 'billing', 'orders']
      def branches = [:]
      services.each { svc ->
        branches["Test \${svc}"] = {
          sh "echo Running tests for \${svc}"
        }
      }
      parallel branches
    }
  } catch (err) {
    currentBuild.result = 'FAILURE'
    throw err
  } finally {
    cleanWs()
  }
}`,
          explanation: 'Shows how Scripted Pipeline uses imperative Groovy maps and try/catch/finally to generate parallel stages dynamically.',
        },
      ],
      commonErrors: [
        {
          error: 'java.io.NotSerializableException: java.util.LinkedHashMap$Entry',
          cause: 'Groovy CPS tried to serialize a non-serializable iterator object across a pipeline step.',
          fix: 'Use classic C-style for loops (for (int i = 0; i < list.size(); i++)) or encapsulate pure data transforms inside a @NonCPS method.',
        },
        {
          error: 'WorkflowScript: Unknown stage section / Invalid syntax',
          cause: 'Mixing Scripted Groovy directly inside Declarative stages without wrapping it in a script { } block.',
          fix: 'Wrap imperative variables, if/else statements, or loops inside script { ... } inside steps { } and validate via pipeline-model-converter/validate.',
        },
        {
          error: 'Single quotes vs double quotes interpolation bug in sh step',
          cause: 'Using double quotes sh "echo $VAR" causes Groovy to interpolate $VAR before bash runs, leaking secrets or failing on empty vars.',
          fix: 'Prefer single quotes sh \'echo "$VAR"\' so the shell reads environment variables safely without Groovy interpolation.',
        },
      ],
      troubleshooting: [
        'Always validate Jenkinsfile syntax with the controller\'s /pipeline-model-converter/validate endpoint before pushing.',
        'Check Blue Ocean or Pipeline Stage View to isolate which parallel branch failed and view its exact log slice.',
        'Use Replay inside the Jenkins UI for rapid debugging, then copy the working change back into Git immediately.',
        'Avoid placing input {} inside an agent block during long human approvals; set agent none at top-level or wrap input in a timeout so executors aren\'t held idle.',
      ],
      securityBestPractices: [
        'Always pass secrets into shell commands via single-quoted sh \'... "$SECRET"\' rather than double-quoted Groovy string interpolation.',
        'Enable the Pipeline Groovy Sandbox and require admin review for In-Process Script Approval changes.',
        'Pin Shared Libraries to immutable Git tags (e.g., @Library("corp-lib@v2.1.0")) instead of mutable main branches.',
        'Set explicit timeout() values on input {} approval gates so builds don\'t hang indefinitely.',
      ],
      awsExamples: {
        title: 'AWS CodeBuild / CodePipeline Equivalent to Jenkinsfile',
        description: 'On AWS, CodeBuild uses buildspec.yml (phases: install, pre_build, build, post_build) to express build steps similar to Jenkins stages, orchestrated end-to-end by AWS CodePipeline.',
        example: 'Jenkinsfile stages (Checkout -> Test -> Docker Build -> Deploy) map directly to CodePipeline Stages invoking CodeBuild (buildspec.yml) + ECS/EKS Deploy.',
      },
      azureEquivalents: {
        title: 'Azure Pipelines YAML Equivalent to Jenkinsfile',
        description: 'Azure DevOps expresses the same pipeline-as-code concept in azure-pipelines.yml using stages, jobs, steps, templates, and conditions.',
        example: 'Jenkins Declarative parallel {} maps to multiple jobs in an Azure Pipelines stage, and Shared Libraries map to YAML Templates.',
      },
      interviewQuestions: [
        {
          question: 'When would you choose Declarative Pipeline over Scripted Pipeline?',
          answer: 'Use Declarative as the default because it is easier to read, offers pre-run syntax validation, enforces standardized structure (options, post, when), and allows teams to onboard rapidly. Drop down to a small script {} block inside Declarative—or pure Scripted—only when generating complex dynamic stages at runtime.',
        },
        {
          question: 'Why should you avoid Groovy double-quoted strings when passing credentials to sh()?',
          answer: 'In Groovy, double-quoted strings interpolate variables (${PASS}) inside the controller JVM before sending the command to the shell. This bypasses Jenkins log masking warnings and can expose secret values in logs or cause shell injection if the secret contains special characters.',
        },
      ],
      practicalAssignment: {
        title: 'Convert a Freestyle Script into a Declarative Jenkinsfile',
        objective: 'Write and validate a multi-stage Jenkinsfile with parallel quality gates, parameters, and post cleanup.',
        steps: [
          'Author a Jenkinsfile with Checkout, parallel Lint + Unit Test stages, Package, and conditional Deploy stage.',
          'Validate it against your local Jenkins controller using curl to /pipeline-model-converter/validate.',
          'Run it twice: once with default parameters and once overriding a parameter to verify conditional skipping.',
        ],
        deliverable: 'Committed Jenkinsfile passing syntax validation and two green build numbers.',
        estimatedMinutes: 30,
      },
    },
    {
      id: 'day10-lesson4',
      dayNumber: 10,
      orderIndex: 4,
      title: 'GitHub Integration, Webhooks & Docker Build Automation',
      summary:
        'Connect Jenkins to GitHub repositories using webhooks and multibranch pipelines, test push events locally from WSL2, and automate multi-stage Docker image builds and pushes.',
      durationMinutes: 60,
      skills: ['Jenkins', 'Git', 'Docker', 'CI/CD'],
      introduction:
        'Manually clicking "Build Now" defeats the purpose of Continuous Integration. True CI starts the moment a developer runs git push or opens a pull request. In this lesson, you will wire GitHub repositories to Jenkins via SCM polling and real-time webhooks, discover branches automatically with Multibranch Pipelines, and automate reproducible multi-stage Docker image builds tagged by Git commit SHA and build number.',
      definition:
        'SCM Polling (pollSCM) configures Jenkins to periodically query Git (e.g., every 5 minutes) for new commits. GitHub Webhooks push an immediate HTTP POST JSON payload from GitHub to Jenkins (/github-webhook/) whenever code is pushed or a PR changes. A Multibranch Pipeline automatically scans a GitHub repository and creates/removes sub-pipelines for every branch and PR containing a Jenkinsfile. Docker Build Automation compiles application code inside multi-stage Dockerfiles, scans layers, tags immutably, and pushes images to a registry (Docker Hub, ECR, or ACR).',
      whyNeeded:
        'SCM polling wastes API rate limits and delays feedback by minutes even when nothing changes, whereas webhooks trigger builds in under 2 seconds with zero wasted queries. Tagging Docker images strictly with ":latest" destroys traceability and breaks rollbacks; automating immutable tags like ":1.0.42-a1b2c3d" ensures every container running in production maps directly back to a Jenkins build log and exact Git commit.',
      howItWorksInternally:
        'When a push occurs on GitHub, GitHub signs the webhook payload using HMAC-SHA256 with a shared webhook secret (X-Hub-Signature-256) and sends an HTTP POST to Jenkins. The GitHub plugin verifies the signature, parses repository URL and branch ref, and notifies every matching Pipeline or Multibranch job. Because a local WSL2 Jenkins runs on http://localhost:8080 behind home NAT, services like smee.io receive the public HTTPS webhook from GitHub and forward it over an outbound SSE connection to a local smee-client running in WSL2. During Docker build stages, BuildKit (DOCKER_BUILDKIT=1) executes independent Dockerfile stages in parallel and caches unchanged dependency layers.',
      architecture:
        'The event-driven CI pipeline flows: Developer -> git push feature/login -> GitHub -> HTTPS webhook (or smee.io relay locally) -> Jenkins /github-webhook/ -> Multibranch Pipeline discovers feature/login -> checks out Jenkinsfile -> runs tests -> builds Docker image via BuildKit -> tags with BUILD_NUMBER and short GIT_COMMIT -> scans with Trivy -> pushes to Docker Hub / ECR / ACR only on main or release tags.',
      components: [
        { name: 'GitHub Webhook (/github-webhook/)', role: 'Push-based trigger delivering instant commit/PR event payloads to Jenkins.' },
        { name: 'SCM Polling (pollSCM)', role: 'Cron-based fallback trigger when firewalls block inbound webhooks.' },
        { name: 'Multibranch Pipeline', role: 'Auto-discovers branches and pull requests containing a Jenkinsfile and prunes deleted branches.' },
        { name: 'smee.io Client', role: 'Lightweight relay forwarding public GitHub webhooks to localhost:8080 on WSL2 without port forwarding.' },
        { name: 'BuildKit (DOCKER_BUILDKIT=1)', role: 'Modern Docker build engine providing faster parallel stages, layer caching, and build secrets.' },
        { name: 'Immutable Image Tags', role: 'Deterministic tags (e.g., 42-a1b2c3d) linking every running container to an exact Git SHA and CI build.' },
      ],
      realWorldUseCases: [
        'PR validation pipelines running automated tests and reporting green/red GitHub Commit Status checks before allowing merge.',
        'Microservice repositories automatically publishing tagged Docker images to Amazon ECR or Azure ACR whenever code merges to main.',
        'Feature-branch preview builds where Multibranch Pipelines spin up isolated test images per branch and tear them down when merged.',
        'Scheduled nightly rebuilds via cron ("H 2 * * *") picking up patched OS base image vulnerabilities.',
      ],
      detailedExplanation:
        'Multibranch Pipelines are a massive productivity upgrade over manually cloning a pipeline job per branch. You point Jenkins at one GitHub repo URL, specify the branch discovery behaviors (branches, origin PRs, tags), and supply the script path ("Jenkinsfile"). Jenkins automatically exposes env.BRANCH_NAME and env.CHANGE_ID (for PRs), allowing your Jenkinsfile to skip Docker registry pushes or deployment stages on feature branches while still running all lint/test/build checks.\n\nWhen integrating Docker builds in Jenkins, avoid leaving unused images and layers piling up on your agent disk. Add a post-stage cleanup command like "docker image rm ${IMAGE_NAME}:${IMAGE_TAG} || true" after pushing to the registry, and run a weekly cron job executing "docker image prune -af --filter until=168h". Also take advantage of Docker BuildKit layer caching—always copy package.json / requirements.txt / go.mod before copying source code so dependency installation stays cached across commits.',
      practicalImplementation:
        'In WSL2, test webhook delivery end-to-end using smee.io: create a free channel URL at smee.io, add it to your GitHub repo Webhooks pointing to Content-Type application/json, and run "npx smee-client --url https://smee.io/<id> --target http://localhost:8080/github-webhook/" inside WSL2. In your Jenkinsfile, enable DOCKER_BUILDKIT=1, compute SHORT_SHA via "git rev-parse --short HEAD", build the image, run a quick container smoke test (curl health endpoint), and push conditionally on main.',
      commands: [
        {
          command: 'npx --yes smee-client --url https://smee.io/YOUR_CHANNEL_ID --target http://localhost:8080/github-webhook/',
          description: 'Forward public GitHub webhooks to local Jenkins on WSL2 without router port forwarding.',
          explanation: 'Maintains an outbound SSE tunnel from WSL2 to smee.io and replays GitHub POST payloads to localhost:8080/github-webhook/.',
          expectedOutput: 'Forwarding https://smee.io/YOUR_CHANNEL_ID to http://127.0.0.1:8080/github-webhook/',
        },
        {
          command: 'DOCKER_BUILDKIT=1 docker build --pull -t myuser/demo-app:1-local .',
          description: 'Build an optimized image using BuildKit and pull the latest patched base image.',
          explanation: 'Matches the exact command run inside the Jenkins Docker Build stage so builds behave identically locally and in CI.',
          expectedOutput: '=> => naming to docker.io/myuser/demo-app:1-local',
        },
        {
          command: 'docker run --rm -d --name smoke-test -p 3001:3000 myuser/demo-app:1-local && sleep 2 && curl -sf http://localhost:3001/health && docker rm -f smoke-test',
          description: 'Perform an automated container smoke test before pushing to a registry.',
          explanation: 'Verifies the compiled image actually boots and passes HTTP health checks inside the CI pipeline.',
          expectedOutput: '{"status":"ok"}',
        },
        {
          command: 'docker system df',
          description: 'Audit disk usage from Docker images, containers, and build cache on WSL2.',
          explanation: 'Prevents surprise "no space left on device" failures on Jenkins build agents.',
          expectedOutput: 'TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE\nImages          6         2         1.4GB     820MB (58%)',
        },
      ],
      configurationExamples: [
        {
          title: 'Jenkinsfile Docker Build, Smoke Test & Conditional Push',
          filename: 'Jenkinsfile.docker',
          language: 'groovy',
          code: `pipeline {
  agent any
  environment {
    DOCKER_BUILDKIT = '1'
    REGISTRY_REPO   = 'myorg/demo-api'
  }
  stages {
    stage('Compute Tag') {
      steps {
        script {
          env.SHORT_SHA = sh(script: 'git rev-parse --short HEAD', returnStdout: true).trim()
          env.IMAGE_TAG = "\${env.BUILD_NUMBER}-\${env.SHORT_SHA}"
          env.FULL_IMAGE = "\${REGISTRY_REPO}:\${env.IMAGE_TAG}"
        }
      }
    }
    stage('Build Docker Image') {
      steps {
        sh 'docker build -t "\$FULL_IMAGE" .'
      }
    }
    stage('Container Smoke Test') {
      steps {
        sh '''
          docker run -d --name "smoke-\${BUILD_NUMBER}" "\$FULL_IMAGE"
          sleep 3
          docker exec "smoke-\${BUILD_NUMBER}" wget -qO- http://localhost:3000/health
        '''
      }
      post {
        always {
          sh 'docker rm -f "smoke-\${BUILD_NUMBER}" || true'
        }
      }
    }
    stage('Push to Registry') {
      when { branch 'main' }
      steps {
        withCredentials([usernamePassword(credentialsId: 'dockerhub-creds', usernameVariable: 'REG_USER', passwordVariable: 'REG_PASS')]) {
          sh '''
            echo "\$REG_PASS" | docker login -u "\$REG_USER" --password-stdin
            docker push "\$FULL_IMAGE"
            docker logout
          '''
        }
      }
    }
  }
  post {
    always { sh 'docker rmi "\$FULL_IMAGE" || true' }
  }
}`,
          explanation: 'Builds an immutable SHA-tagged image, verifies its /health endpoint inside a temporary container with guaranteed teardown, and pushes via --password-stdin only on the main branch.',
        },
      ],
      commonErrors: [
        {
          error: 'GitHub webhook returns 403 Forbidden (No valid crumb was included in the request)',
          cause: 'Webhook URL mistakenly points to a generic job build URL instead of the CSRF-exempt /github-webhook/ endpoint.',
          fix: 'Change the GitHub webhook Payload URL to end exactly in /github-webhook/ (including the trailing slash).',
        },
        {
          error: 'Push rejected / unauthorized: authentication required on docker push',
          cause: 'Docker Hub token expired or missing repo prefix matching the Docker Hub username/organization.',
          fix: 'Verify the credential uses a Docker Hub Personal Access Token with Read/Write scope and tag matches <username>/<repo>:<tag>.',
        },
        {
          error: 'No space left on device during docker build',
          cause: 'Accumulated dangling build layers and unremoved images fill the agent disk.',
          fix: 'Clean up built tags in post { always } and schedule "docker builder prune -af --filter until=168h" on agents.',
        },
      ],
      troubleshooting: [
        'Inspect GitHub -> Repo Settings -> Webhooks -> Recent Deliveries to view exact HTTP status codes and response bodies.',
        'Check Manage Jenkins -> System Log -> GitHub Hook Log to confirm whether Jenkins matched the incoming repo URL to a job.',
        'Verify your GitHub repository URL in Jenkins matches the clone URL (HTTPS vs SSH) normalized without trailing mismatch.',
        'Use "pollSCM(\'H/5 * * * *\')" as a temporary fallback when corporate firewalls block inbound webhooks; note the H hash distributes load evenly across the hour.',
      ],
      securityBestPractices: [
        'Always pass Docker registry passwords via "--password-stdin" inside single-quoted shell blocks—never "-p $PASS", which leaks in ps output and process lists.',
        'Configure a webhook secret token on both GitHub and Jenkins so spoofed HTTP POST payloads cannot trigger builds.',
        'Never push untrusted PR branch builds to production registries with write credentials.',
        'Pin base images by digest or minor version (e.g., node:22.12-alpine) and scan images with Trivy before pushing.',
      ],
      awsExamples: {
        title: 'Jenkins Pushing to Amazon ECR with IAM Role',
        description: 'Avoid static AWS keys by attaching an EC2/EKS IAM role granting ecr:GetAuthorizationToken and ecr:PutImage permissions, then running aws ecr get-login-password piped directly into docker login.',
        example: 'aws ecr get-login-password --region ap-south-1 | docker login --username AWS --password-stdin <account>.dkr.ecr.ap-south-1.amazonaws.com',
      },
      azureEquivalents: {
        title: 'Jenkins Pushing to Azure Container Registry (ACR)',
        description: 'Authenticate using a scoped Azure Service Principal (AcrPush role) or Managed Identity via az acr login, tagging images as <registry>.azurecr.io/<app>:<build-sha>.',
        example: 'az acr login --name myacademyacr && docker push myacademyacr.azurecr.io/demo-api:${BUILD_NUMBER}-${SHORT_SHA}',
      },
      interviewQuestions: [
        {
          question: 'Why is the "H" symbol recommended in Jenkins cron/pollSCM expressions like "H/5 * * * *"?',
          answer: 'The "H" (hash) symbol deterministically hashes the job name so 50 different jobs configured with "H/5 * * * *" don\'t all spike GitHub and agent executors simultaneously at :00, :05, :10. It spreads load evenly across the interval.',
        },
        {
          question: 'Why should Docker images never rely solely on the ":latest" tag in CI/CD pipelines?',
          answer: '":latest" is mutable and overwrites history on every push. Immutable tags like "<build-number>-<git-sha>" guarantee reproducible deployments, enable instant rollback to the exact prior artifact, and give unambiguous auditability during incidents.',
        },
      ],
      practicalAssignment: {
        title: 'Wire a Live Webhook Trigger & Immutable Docker Build',
        objective: 'Trigger a Jenkins build automatically on Git push and produce an immutable SHA-tagged Docker image.',
        steps: [
          'Create a small GitHub repo containing a Dockerfile and Jenkinsfile.',
          'Configure a Multibranch Pipeline in Jenkins pointing to the repo.',
          'Use smee.io (or pollSCM) to trigger a build automatically after pushing a commit and verify the resulting image tag contains both BUILD_NUMBER and short SHA.',
        ],
        deliverable: 'Console output confirming automatic webhook/poll trigger and successful Docker smoke test.',
        estimatedMinutes: 30,
      },
    },
    {
      id: 'day10-lesson5',
      dayNumber: 10,
      orderIndex: 5,
      title: 'Credentials Management, Security Hardening & Pipeline Observability',
      summary:
        'Protect sensitive tokens, SSH keys, and cloud credentials with scoped Credentials Provider bindings, enforce least-privilege RBAC, capture test/artifact observability, and implement reliable backups.',
      durationMinutes: 55,
      skills: ['Jenkins', 'DevSecOps', 'CI/CD', 'Monitoring'],
      introduction:
        'Because Jenkins holds keys to your Git repositories, container registries, Kubernetes clusters, and cloud accounts, it is a top-value target for attackers. A single leaked token in console logs or an overly permissive "logged-in users can do anything" rule can turn a minor bug into a company-wide breach. This final lesson teaches you how to manage secrets properly, harden Jenkins security, expose actionable build metrics, and back up controller state for rapid disaster recovery.',
      definition:
        'The Jenkins Credentials Provider centrally encrypts and stores secrets (Secret text, Username with password, SSH private key, Secret file, Certificates) scoped by Domain and Folder. RBAC (Role-Based Authorization Strategy) assigns fine-grained permissions per project pattern and user group rather than granting global admin. Pipeline Observability combines JUnit XML reports, artifact fingerprinting, build trend graphs, Prometheus metrics (/prometheus), and alerting (Slack/Teams/Email).',
      whyNeeded:
        'Hardcoding API keys or passwords inside Jenkinsfiles commits secrets permanently into Git history. Similarly, giving every developer Administrator rights lets anyone print credentials.xml using the Script Console. Proper credential scoping, log masking, RBAC, audit trails, and tested backups transform a fragile lab server into an enterprise-grade automation platform.',
      howItWorksInternally:
        'When you add a secret to Jenkins, the controller encrypts it using AES keys derived from $JENKINS_HOME/secrets/master.key and $JENKINS_HOME/secrets/hudson.util.Secret before writing to credentials.xml. During a pipeline run, credentials() in environment {} or withCredentials() injects the plaintext secret into memory/environment strictly for the scope of that block, strips temporary secret files afterward, and registers the secret value with the console log masking filter so accidental echoes print as "****". However, simple encoding transforms (like base64-encoding the secret and echoing it) defeat substring masking—which is why untrusted PR pipelines must never bind production credentials.',
      architecture:
        'Adopt a layered defense-in-depth model: (1) Network/TLS—terminate HTTPS at a reverse proxy (Nginx/ALB/App Gateway) and hide port 8080 from the public internet; (2) Identity & RBAC—integrate SSO (SAML/OIDC/Entra ID) with Role-Based Strategy separating Global Readers, Job Builders (folder-scoped), and Platform Admins; (3) Secrets—store secrets in Folder-scoped Credentials or fetch short-lived tokens dynamically from AWS Secrets Manager / Azure Key Vault / HashiCorp Vault; (4) Observability—scrape /prometheus metrics into Grafana and archive JUnit/coverage reports; (5) Recovery—snapshot $JENKINS_HOME daily and test restore quarterly.',
      components: [
        { name: 'Credentials Scopes', role: 'Global (all jobs), System (controller/agents only), and Folder-scoped (isolated to one team\'s jobs).' },
        { name: 'Credential Types', role: 'Secret text, Username/password, SSH Username with private key, Secret file (kubeconfig), X.509 certificate.' },
        { name: 'Role-Based Strategy Plugin', role: 'Assigns least-privilege permissions using regex folder/job patterns (e.g., team-payments/.*).' },
        { name: 'CSRF Protection (Crumb Issuer)', role: 'Prevents forged cross-site POST requests against Jenkins endpoints.' },
        { name: 'Fingerprint & Artifact Archive', role: 'Hashes produced artifacts with MD5 to trace exactly which build generated a deployed JAR/tarball.' },
        { name: 'Prometheus Metrics Plugin', role: 'Exposes queue size, executor utilization, and build failure rates at /prometheus for Grafana dashboards.' },
      ],
      realWorldUseCases: [
        'Isolating Team A\'s AWS deployment keys inside a Jenkins Folder so Team B\'s Jenkinsfiles physically cannot reference them.',
        'Fetching ephemeral database/deploy credentials from HashiCorp Vault or Azure Key Vault during a release stage so static keys never sit on disk.',
        'Sending automated Slack/Teams alerts on main branch failures with direct links to the failing JUnit test case.',
        'Monitoring Jenkins queue wait times in Grafana to justify autoscaling build agents before developers complain about slow CI.',
      ],
      detailedExplanation:
        'A critical security distinction exists between "Global" credentials and "Folder" credentials. By default, newcomers create every secret in the Global domain—meaning any developer who can edit a Jenkinsfile in any repository can write withCredentials([string(credentialsId: "prod-aws-key", ...)]) and exfiltrate the secret! Organizing Jenkins into team Folders (e.g., /payments, /analytics) and storing secrets inside the Folder credentials store enforces tenant isolation.\n\nFor disaster recovery, remember that credentials.xml is useless without $JENKINS_HOME/secrets/master.key and hudson.util.Secret. Backing up credentials.xml alone means every secret becomes permanently unreadable during recovery! Build a repeatable backup script that captures config.xml, credentials.xml, secrets/, jobs/*/config.xml, plugins/ (or plugins.txt), and users/—stored encrypted in S3 or Azure Blob Storage with lifecycle retention.',
      practicalImplementation:
        'In your local Jenkins controller, install the Role-Based Authorization Strategy and Credentials Binding plugins. Create a Folder named "devops-academy", store a Secret Text credential inside that folder (not Global!), and consume it inside a Jenkinsfile with withCredentials(). Intentionally run `echo "$MY_TOKEN"` to observe Jenkins masking it as `****`, then verify a backup archive captures config.xml, credentials.xml, and secrets/.',
      commands: [
        {
          command: 'docker exec jenkins-controller tar -czf /tmp/jenkins-backup.tar.gz -C /var/jenkins_home config.xml credentials.xml secrets jobs users',
          description: 'Create a compact, restorable Jenkins configuration and credentials backup archive.',
          explanation: 'Bundles both credentials.xml AND secrets/ (master.key + hudson.util.Secret) so encrypted credentials remain decryptable after restore.',
          expectedOutput: '(Exit code 0; creates /tmp/jenkins-backup.tar.gz inside container)',
        },
        {
          command: 'docker cp jenkins-controller:/tmp/jenkins-backup.tar.gz ./jenkins-backup-$(date +%F).tar.gz && ls -lh ./jenkins-backup-*.tar.gz',
          description: 'Copy the backup archive out of the container to WSL2 for off-host storage.',
          explanation: 'Verifies archive creation and size while keeping backup data outside the container lifecycle.',
          expectedOutput: '-rw-r--r-- 1 antigravity antigravity 48K jenkins-backup-2026-12-25.tar.gz',
        },
        {
          command: 'docker exec jenkins-controller head -n 10 /var/jenkins_home/credentials.xml',
          description: 'Inspect how Jenkins stores credentials encrypted at rest.',
          explanation: 'Confirms secret values appear as AES-encrypted {AQAAAB...} blobs rather than plaintext.',
          expectedOutput: '<?xml version=\'1.1\' encoding=\'UTF-8\'?>\n<com.cloudbees.plugins.credentials.SystemCredentialsProvider>',
        },
        {
          command: 'curl -s http://localhost:8080/prometheus | grep -E "jenkins_builds_success_total|jenkins_queue_size_value" | head -n 6',
          description: 'Query Jenkins Prometheus metrics endpoint (when Prometheus plugin is installed).',
          explanation: 'Feeds live queue depth, executor health, and build success counts directly into Prometheus and Grafana.',
          expectedOutput: 'jenkins_queue_size_value 0.0\njenkins_builds_success_total 12.0',
        },
      ],
      configurationExamples: [
        {
          title: 'Safe Secret Binding in Declarative Jenkinsfile',
          filename: 'Jenkinsfile.secrets',
          language: 'groovy',
          code: `stage('Deploy Using Scoped Secrets') {
  steps {
    withCredentials([
      string(credentialsId: 'api-deploy-token', variable: 'API_TOKEN'),
      file(credentialsId: 'kubeconfig-staging', variable: 'KUBECONFIG')
    ]) {
      sh '''
        set -euo pipefail
        echo "Token length check (safe): \${#API_TOKEN}"
        echo "Attempting masked echo: \$API_TOKEN"
        # Pass via header/env rather than CLI args visible in ps
        curl -sf -H "Authorization: Bearer \${API_TOKEN}" https://httpbin.org/bearer >/dev/null
      '''
    }
  }
}`,
          explanation: 'Demonstrates binding both a Secret Text and a Secret File (deleted automatically when the block exits) while avoiding Groovy interpolation and CLI argument leaks.',
        },
      ],
      commonErrors: [
        {
          error: 'Could not find credentials entry with ID \'xxx\'',
          cause: 'Typo in credentialsId, wrong credential scope (System vs Global), or job placed outside the Folder holding the secret.',
          fix: 'Verify exact ID spelling and confirm the secret lives in the job\'s parent Folder or Global scope.',
        },
        {
          error: 'Restored credentials appear corrupted / unreadable after DR recovery',
          cause: 'Backup saved credentials.xml without backing up $JENKINS_HOME/secrets/ (master.key and hudson.util.Secret).',
          fix: 'Always back up credentials.xml and secrets/ together from the same snapshot point.',
        },
        {
          error: 'Pipeline console prints "Warning: A secret was passed to sh using Groovy String interpolation"',
          cause: 'Double quotes sh "... ${API_TOKEN} ..." bypassed safe environment variable binding.',
          fix: 'Replace double quotes with single quotes sh \'... "$API_TOKEN" ...\' so bash expands the env var safely.',
        },
      ],
      troubleshooting: [
        'Use the Pipeline Syntax Snippet Generator (http://localhost:8080/job/<name>/pipeline-syntax/) to produce exact withCredentials() syntax for any plugin.',
        'Audit who has Administer or Configure privileges periodically under Manage Jenkins -> Manage and Assign Roles.',
        'Never leave the Script Console (/script) accessible to non-admin users—it allows arbitrary JVM code execution.',
        'Test restoring your backup tar archive into a fresh disposable Docker container once per quarter to verify DR readiness.',
      ],
      securityBestPractices: [
        'Prefer short-lived OIDC / IAM Role / Managed Identity tokens over long-lived static secrets whenever running on AWS or Azure.',
        'Scope credentials to team Folders rather than Global so compromised jobs cannot read other teams\' production keys.',
        'Restrict Jenkins Script Console, Plugin Installation, and Node Management exclusively to Platform Administrators.',
        'Encrypt $JENKINS_HOME backups at rest (SSE-KMS / Azure Storage Encryption) because secrets/ + credentials.xml together can decrypt every stored token.',
      ],
      awsExamples: {
        title: 'Jenkins + AWS Secrets Manager Integration',
        description: 'Using the AWS Secrets Manager Credentials Provider plugin, Jenkins reads secrets directly from AWS Secrets Manager using the controller/agent IAM role—zero static secrets stored in credentials.xml.',
        example: 'EC2/EKS Role -> secretsmanager:GetSecretValue -> exposed dynamically to Jenkins withCredentials() as if native.',
      },
      azureEquivalents: {
        title: 'Jenkins + Azure Key Vault Plugin',
        description: 'Using the Azure Key Vault plugin with Managed Identity, pipelines fetch rotating database passwords, certificates, and ACR tokens directly from Key Vault at build time.',
        example: 'azureKeyVault([keyVaultSecrets: [[secretType: "Secret", name: "db-password", envVariable: "DB_PASS"]]]) { sh "./migrate.sh" }',
      },
      interviewQuestions: [
        {
          question: 'Can Jenkins console masking be bypassed? How do you prevent real secret leaks?',
          answer: 'Yes—masking only performs exact substring replacement, so piping a secret through base64, rev, or inserting spaces defeats it. Real prevention uses Folder-scoped credentials, refusing to expose prod secrets to untrusted PR branches, using short-lived OIDC/Vault tokens, and enforcing PR code review on Jenkinsfiles.',
        },
        {
          question: 'Why must $JENKINS_HOME/secrets/ be backed up alongside credentials.xml?',
          answer: 'Jenkins encrypts every value in credentials.xml using keys derived from secrets/master.key and secrets/hudson.util.Secret. Restoring credentials.xml without matching secrets files makes all encrypted tokens permanently unreadable.',
        },
      ],
      practicalAssignment: {
        title: 'Harden Credentials & Verify Disaster Recovery Backup',
        objective: 'Create a Folder-scoped secret, observe log masking, and test restoring a backup tar archive.',
        steps: [
          'Create a Jenkins Folder "academy-team" and add a Secret Text credential "demo-api-token" scoped strictly to that Folder.',
          'Run a pipeline inside the Folder printing the masked token and verifying jobs outside the Folder cannot access it.',
          'Generate jenkins-backup.tar.gz including config.xml, credentials.xml, secrets/, jobs/, and users/, and inspect its file list with tar -tzf.',
        ],
        deliverable: 'Masked console snippet plus tar -tzf listing proving secrets/ and credentials.xml are archived together.',
        estimatedMinutes: 25,
      },
    },
  ],
  lab: {
    id: 'day10-lab',
    dayNumber: 10,
    title: 'Local Jenkins LTS CI/CD Lab: Docker Controller, SSH Agent & Automated Pipeline',
    objective:
      'Deploy a memory-tuned Jenkins LTS controller and dedicated SSH build agent on Ubuntu WSL2 using Docker Compose, harden controller executors to zero, and execute a multi-stage Declarative Jenkinsfile building and smoke-testing a containerized web service.',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu WSL2 + VS Code + Docker Desktop (WSL2 backend) + 16GB RAM. All containers run locally ($0.00 cost) with explicit 2GB memory caps.',
    prerequisites: [
      'Docker Desktop running with Ubuntu WSL2 integration enabled (docker compose version works).',
      'At least 6 GB free RAM and 8 GB free SSD space inside WSL2.',
      'Git and curl installed inside Ubuntu WSL2.',
      'VS Code with Remote-WSL extension recommended for editing Jenkinsfile and docker-compose.yml.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create lab workspace & generate SSH key pair for the Jenkins agent',
        instruction: 'Create the Day 10 directory in Ubuntu WSL2 and generate a passphrase-less Ed25519 key pair so the controller can authenticate cleanly to the SSH agent.',
        command: 'mkdir -p ~/devops-academy/day10-lab/app && cd ~/devops-academy/day10-lab && ssh-keygen -t ed25519 -N "" -f ./jenkins_agent_key -C "jenkins-controller"',
        expectedOutput: 'Your identification has been saved in ./jenkins_agent_key\nYour public key has been saved in ./jenkins_agent_key.pub',
        explanation: 'Separating controller and agent keys lets you rotate worker credentials without touching personal ~/.ssh keys.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Launch Jenkins LTS Controller and SSH Agent via Docker Compose',
        instruction: 'Save the provided docker-compose.yml into ~/devops-academy/day10-lab/, export the public key, and start the stack.',
        command: 'export JENKINS_AGENT_SSH_PUBKEY="$(cat ./jenkins_agent_key.pub)" && docker compose up -d',
        expectedOutput: '[+] Running 3/3\n ✔ Network day10-lab_jenkins-net  Created\n ✔ Container jenkins-controller   Started\n ✔ Container jenkins-agent        Started',
        explanation: 'Named volumes keep $JENKINS_HOME on fast ext4 storage inside Docker instead of slow Windows NTFS mounts.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Retrieve initial admin password & complete setup wizard',
        instruction: 'Print the bootstrap password, open http://localhost:8080 in your Windows browser, install suggested plugins, and create your local admin user.',
        command: 'docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword',
        expectedOutput: 'a3f9c0d1e2b34f567890abcdef123456',
        explanation: 'Verify HTTP 200 on http://localhost:8080 and confirm plugin installation succeeds before proceeding.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 4,
        title: 'Harden Built-In Node & register the SSH Agent',
        instruction: 'In Manage Jenkins -> Nodes: set Built-In Node executors to 0. Add credential "ssh-agent-key" (SSH Username with private key, username: jenkins, paste contents of ./jenkins_agent_key). Create Permanent Agent "wsl2-agent" with remote root /home/jenkins/agent, label "linux-agent", Host "jenkins-agent", Port 22, and Manually trusted key verification.',
        command: 'docker exec jenkins-controller ping -c 2 jenkins-agent && cat ./jenkins_agent_key',
        expectedOutput: '2 packets transmitted, 2 received, 0% packet loss\n-----BEGIN OPENSSH PRIVATE KEY----- ...',
        explanation: 'Confirms Docker DNS resolves "jenkins-agent" on jenkins-net and gives you the exact private key to register in Jenkins Credentials.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 5,
        title: 'Initialize sample Node.js app repository with Jenkinsfile',
        instruction: 'Copy the downloadable app/server.js, app/package.json, app/Dockerfile, and Jenkinsfile into ~/devops-academy/day10-lab/app and initialize a local Git repo.',
        command: 'cd ~/devops-academy/day10-lab/app && git init -b main && git add . && git commit -m "feat: initial app and Jenkinsfile"',
        expectedOutput: '[main (root-commit) ...] feat: initial app and Jenkinsfile',
        explanation: 'A real Git repository lets Jenkins check out versioned source code and read the Jenkinsfile directly from SCM.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 6,
        title: 'Validate Jenkinsfile syntax & execute the automated pipeline',
        instruction: 'Create a Pipeline job named "day10-demo-pipeline" using Definition: Pipeline script (paste Jenkinsfile) or Pipeline script from SCM pointing to your GitHub mirror, then run Build Now. Confirm stages execute on "wsl2-agent".',
        command: 'docker exec jenkins-agent ls -la /home/jenkins/agent/workspace',
        expectedOutput: 'drwxr-xr-x 3 jenkins jenkins 4096 day10-demo-pipeline',
        explanation: 'Confirms work ran isolated inside the agent workspace rather than on the Jenkins controller.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 7,
        title: 'Create a restorable backup and clean up safely',
        instruction: 'Archive Jenkins configuration, credentials, and secrets together before optionally stopping containers to reclaim WSL2 RAM.',
        command: 'docker exec jenkins-controller tar -czf /tmp/jenkins-backup.tar.gz -C /var/jenkins_home config.xml credentials.xml secrets jobs users && docker cp jenkins-controller:/tmp/jenkins-backup.tar.gz ~/devops-academy/day10-lab/ && docker compose -f ~/devops-academy/day10-lab/docker-compose.yml ps',
        expectedOutput: 'NAME                 STATUS\njenkins-agent        Up ...\njenkins-controller   Up ...',
        explanation: 'Backing up secrets/ alongside credentials.xml ensures full disaster recovery.',
        environment: 'DOCKER',
      },
    ],
    verificationSteps: [
      { check: 'Jenkins web UI responds cleanly', command: 'curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:8080/login', expected: '200' },
      { check: 'Controller built-in node has 0 executors', command: 'docker exec jenkins-controller grep -o "<numExecutors>[0-9]*</numExecutors>" /var/jenkins_home/config.xml', expected: '<numExecutors>0</numExecutors>' },
      { check: 'Memory stays well within 16GB WSL2 budget', command: 'docker stats --no-stream --format "{{.Name}}: {{.MemUsage}}" jenkins-controller jenkins-agent', expected: 'jenkins-controller: ~800MiB / 2GiB' },
      { check: 'Backup archive contains secrets and credentials', command: 'tar -tzf ~/devops-academy/day10-lab/jenkins-backup.tar.gz | grep -E "credentials.xml|secrets/master.key"', expected: 'credentials.xml\nsecrets/master.key' },
    ],
    commonFailures: [
      {
        error: 'jenkins-agent immediately exits on startup',
        cause: 'JENKINS_AGENT_SSH_PUBKEY environment variable was empty when docker compose up ran.',
        fix: 'Re-export JENKINS_AGENT_SSH_PUBKEY="$(cat ./jenkins_agent_key.pub)" in the same shell and run docker compose up -d --force-recreate jenkins-agent.',
      },
      {
        error: 'Agent node shows offline with "java.io.IOException: Remote call failed"',
        cause: 'SSH private key pasted with trailing spaces or missing newline, or wrong username (must be jenkins).',
        fix: 'Verify username is "jenkins", paste the complete private key including BEGIN/END lines, and click Relaunch agent.',
      },
      {
        error: 'Build stuck waiting for executor labeled "linux-agent"',
        cause: 'Label typo or agent node not connected.',
        fix: 'Check Manage Jenkins -> Nodes -> wsl2-agent -> Configure and confirm exact label "linux-agent".',
      },
    ],
    troubleshooting: [
      'Inspect container boot logs with "docker logs -n 60 jenkins-controller" and "docker logs -n 60 jenkins-agent".',
      'If port 8080 is already bound by another app, remap "8081:8080" in docker-compose.yml.',
      'To reset cleanly from scratch, run "docker compose down -v" (warning: deletes jenkins_home volume).',
    ],
    checklist: [
      { id: 'd10-c1', text: 'Jenkins LTS controller running on http://localhost:8080 with <=2GB memory limit' },
      { id: 'd10-c2', text: 'Built-in controller node executors set to 0' },
      { id: 'd10-c3', text: 'SSH agent "wsl2-agent" connected online with label "linux-agent"' },
      { id: 'd10-c4', text: 'Multi-stage Declarative Jenkinsfile executed green on agent with parallel stages' },
      { id: 'd10-c5', text: 'Backup archive created containing both credentials.xml and secrets/' },
    ],
    downloadableFiles: [
      {
        filename: 'docker-compose.yml',
        language: 'yaml',
        description: 'Local Jenkins LTS controller + SSH agent stack tuned for 16GB WSL2.',
        content: `services:
  jenkins-controller:
    image: jenkins/jenkins:lts-jdk21
    container_name: jenkins-controller
    restart: unless-stopped
    ports:
      - "8080:8080"
      - "50000:50000"
    environment:
      - JAVA_OPTS=-Xms512m -Xmx1536m
      - TZ=UTC
    volumes:
      - jenkins_home:/var/jenkins_home
    deploy:
      resources:
        limits:
          memory: 2g
    networks:
      - jenkins-net

  jenkins-agent:
    image: jenkins/ssh-agent:latest-jdk21
    container_name: jenkins-agent
    restart: unless-stopped
    environment:
      - JENKINS_AGENT_SSH_PUBKEY=\${JENKINS_AGENT_SSH_PUBKEY}
    volumes:
      - jenkins_agent_work:/home/jenkins/agent
    deploy:
      resources:
        limits:
          memory: 2g
    networks:
      - jenkins-net

volumes:
  jenkins_home:
  jenkins_agent_work:

networks:
  jenkins-net:
    driver: bridge`,
      },
      {
        filename: 'Jenkinsfile',
        language: 'groovy',
        description: 'Declarative pipeline targeting linux-agent with parallel quality checks and artifact archiving.',
        content: `pipeline {
  agent { label 'linux-agent' }
  options {
    timestamps()
    timeout(time: 10, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  environment {
    APP_NAME = 'day10-demo-app'
  }
  stages {
    stage('Inspect Agent') {
      steps {
        sh 'hostname && uname -a && java -version'
      }
    }
    stage('Parallel Quality Checks') {
      parallel {
        stage('Static Validation') {
          steps { sh 'echo "Checking syntax and formatting for \${APP_NAME}..." && sleep 2' }
        }
        stage('Unit Tests') {
          steps { sh 'echo "Running unit tests..." && sleep 2 && echo "Tests passed: 12/12"' }
        }
      }
    }
    stage('Package Artifact') {
      steps {
        sh 'mkdir -p dist && echo "build=\${BUILD_NUMBER}" > dist/build-info.txt && tar -czf dist/\${APP_NAME}-\${BUILD_NUMBER}.tar.gz dist/build-info.txt'
        archiveArtifacts artifacts: 'dist/*.tar.gz', fingerprint: true
      }
    }
  }
  post {
    success { echo "Build #\${BUILD_NUMBER} succeeded on \${NODE_NAME}!" }
    failure { echo "Build #\${BUILD_NUMBER} failed—check logs." }
    always  { cleanWs(deleteDirs: true, notFailBuild: true) }
  }
}`,
      },
      {
        filename: 'app/server.js',
        language: 'javascript',
        description: 'Minimal HTTP service with /health endpoint for Docker smoke testing.',
        content: `import http from 'node:http';

const port = process.env.PORT || 3000;
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', version: process.env.APP_VERSION || '1.0.0' }));
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('Hello from Jenkins CI/CD Pipeline!\\n');
});

server.listen(port, () => console.log(\`Listening on port \${port}\`));`,
      },
      {
        filename: 'app/package.json',
        language: 'json',
        description: 'Minimal ES module package manifest.',
        content: `{
  "name": "day10-demo-app",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "test": "node -e \\"console.log('Unit tests OK')\\""
  }
}`,
      },
      {
        filename: 'app/Dockerfile',
        language: 'dockerfile',
        description: 'Multi-stage non-root Node.js 22 Alpine Dockerfile.',
        content: `FROM node:22-alpine AS runtime
WORKDIR /app
COPY package.json server.js ./
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s CMD wget -qO- http://localhost:3000/health || exit 1
CMD ["node", "server.js"]`,
      },
    ],
  },
  project: {
    title: 'Automated Jenkins CI/CD Pipeline Project',
    summary:
      'Build a complete, production-structured repository wired to Jenkins Multibranch Pipeline featuring parallel quality gates, secret-safe Docker packaging, smoke testing, JUnit reporting, and manual staging approval.',
    estimatedMinutes: 90,
    deliverables: [
      'Git repository containing application code, unit tests, non-root Dockerfile, .dockerignore, and Declarative Jenkinsfile.',
      'Jenkins Folder-scoped credentials configuration (zero Global prod secrets).',
      'Passing Multibranch Pipeline run executing parallel lint/test/security checks and archiving fingerprinted artifacts.',
      'Verified smee.io webhook delivery log (or pollSCM fallback) demonstrating automatic commit-to-build trigger.',
      'Backup runbook & verified jenkins-backup.tar.gz including config.xml, credentials.xml, and secrets/.',
    ],
    repositoryStructure: `jenkins-cicd-project/
├── Jenkinsfile
├── Dockerfile
├── .dockerignore
├── package.json
├── src/
│   └── server.js
├── test/
│   └── server.test.js
├── infra/
│   ├── docker-compose.yml
│   └── backup.sh
└── README.md`,
    instructions: [
      'Initialize the repository structure using the starter files below and push it to your GitHub account.',
      'Deploy Jenkins LTS + SSH agent locally via infra/docker-compose.yml and confirm controller executors = 0.',
      'Create a Jenkins Folder "cicd-project" and add a Multibranch Pipeline pointing to your GitHub repo.',
      'Store a mock deploy token (or real Docker Hub PAT) as a Folder-scoped credential inside "cicd-project".',
      'Extend the Jenkinsfile to run parallel Lint, Test, and Security checks, build/smoke-test the Docker image, and require manual approval before staging deploy on branch "main".',
      'Run infra/backup.sh and inspect the resulting tarball to confirm credentials.xml and secrets/ are included.',
      'Document architecture decisions, port mappings, and rollback steps in README.md.',
    ],
    starterFiles: [
      {
        filename: 'Jenkinsfile',
        language: 'groovy',
        description: 'Complete starter Declarative Jenkinsfile for the capstone project.',
        content: `pipeline {
  agent { label 'linux-agent' }
  options {
    timestamps()
    disableConcurrentBuilds()
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '15'))
  }
  environment {
    APP_NAME = 'orders-service'
  }
  stages {
    stage('Prepare') {
      steps {
        script {
          env.SHORT_SHA = sh(script: 'git rev-parse --short HEAD 2>/dev/null || echo local', returnStdout: true).trim()
          env.RELEASE_TAG = "\${env.BUILD_NUMBER}-\${env.SHORT_SHA}"
        }
        sh 'echo "Preparing \${APP_NAME}:\${RELEASE_TAG}"'
      }
    }
    stage('Quality Gates') {
      parallel {
        stage('Syntax Check') { steps { sh 'node --check src/server.js' } }
        stage('Unit Tests')   { steps { sh 'node --test test/server.test.js' } }
        stage('Secret Scan')  { steps { sh '! grep -rnE "AKIA[0-9A-Z]{16}|BEGIN RSA PRIVATE KEY" src/' } }
      }
    }
    stage('Package') {
      steps {
        sh 'mkdir -p dist && tar -czf dist/\${APP_NAME}-\${RELEASE_TAG}.tar.gz package.json src/'
        archiveArtifacts artifacts: 'dist/*.tar.gz', fingerprint: true
      }
    }
    stage('Staging Approval & Deploy') {
      when { branch 'main' }
      input {
        message "Deploy \${APP_NAME}:\${RELEASE_TAG} to staging?"
        ok 'Approve Deploy'
      }
      steps {
        withCredentials([string(credentialsId: 'staging-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh 'echo "Deploying with masked token: \$DEPLOY_TOKEN"'
        }
      }
    }
  }
  post {
    always { cleanWs(deleteDirs: true, notFailBuild: true) }
  }
}`,
      },
      {
        filename: 'test/server.test.js',
        language: 'javascript',
        description: 'Zero-dependency Node.js built-in test runner suite.',
        content: `import test from 'node:test';
import assert from 'node:assert/strict';

test('health payload contract', () => {
  const payload = { status: 'ok', service: 'orders-service' };
  assert.equal(payload.status, 'ok');
  assert.equal(payload.service, 'orders-service');
});`,
      },
      {
        filename: 'infra/backup.sh',
        language: 'bash',
        description: 'Repeatable Jenkins controller configuration and secrets backup script.',
        content: `#!/usr/bin/env bash
set -euo pipefail
STAMP="$(date +%Y%m%d-%H%M%S)"
OUT="jenkins-backup-\${STAMP}.tar.gz"
docker exec jenkins-controller tar -czf "/tmp/\${OUT}" -C /var/jenkins_home config.xml credentials.xml secrets jobs users
docker cp "jenkins-controller:/tmp/\${OUT}" "./\${OUT}"
docker exec jenkins-controller rm -f "/tmp/\${OUT}"
echo "Saved backup: \${OUT}"
tar -tzf "\${OUT}" | head -n 20`,
      },
    ],
    evaluationCriteria: [
      'Controller has 0 executors; all pipeline stages run on an isolated labeled agent.',
      'Jenkinsfile uses valid Declarative syntax with parallel stages, when guard, timeout, buildDiscarder, and post cleanup.',
      'No plaintext secrets appear in Git or console output; credentials are Folder-scoped and referenced safely with single-quoted sh.',
      'Artifacts are archived with fingerprinting and immutable <BUILD_NUMBER>-<SHORT_SHA> tags.',
      'Backup archive verified to include config.xml, credentials.xml, and secrets/ directory.',
    ],
  },
  assessment: {
    dayNumber: 10,
    passingScore: 75,
    mcqs: [
      {
        id: 'd10-mcq1',
        topic: 'CI/CD Fundamentals',
        question: 'What distinguishes Continuous Delivery from Continuous Deployment?',
        options: [
          'Continuous Delivery does not run automated tests',
          'Continuous Deployment skips staging environments entirely',
          'Continuous Delivery uses a manual approval gate before production, while Continuous Deployment releases automatically',
          'Continuous Delivery only works with Jenkins Freestyle jobs',
        ],
        correctIndex: 2,
        explanation: 'Both keep software releasable via automated testing and staging; Continuous Delivery retains a human release decision before production.',
      },
      {
        id: 'd10-mcq2',
        topic: 'Jenkins Architecture',
        question: 'Where does Jenkins store job configs, plugins, build logs, and encrypted credentials by default in the official container?',
        options: ['/etc/jenkins', '/var/jenkins_home', '/opt/jenkins/db', '/usr/local/jenkins'],
        correctIndex: 1,
        explanation: '$JENKINS_HOME defaults to /var/jenkins_home in the official jenkins/jenkins image and stores filesystem-based XML state.',
      },
      {
        id: 'd10-mcq3',
        topic: 'Security Hardening',
        question: 'What should numExecutors be set to on a production Jenkins Controller built-in node?',
        options: ['0', '2', '4', 'Equal to CPU cores'],
        correctIndex: 0,
        explanation: 'Setting controller executors to 0 isolates arbitrary build scripts from $JENKINS_HOME, master.key, and credentials.xml.',
      },
      {
        id: 'd10-mcq4',
        topic: 'Jenkins Agents',
        question: 'Which TCP port is traditionally used by inbound JNLP agents connecting to the Jenkins controller?',
        options: ['22', '8080', '50000', '5432'],
        correctIndex: 2,
        explanation: 'Port 8080 serves the web UI/WebSocket protocol, while port 50000 serves inbound TCP JNLP agent connections.',
      },
      {
        id: 'd10-mcq5',
        topic: 'Jenkins Architecture',
        question: 'What does an "executor" represent on a Jenkins agent?',
        options: [
          'A Git branch configured in SCM',
          'A single concurrent slot capable of running one build task',
          'A Docker registry authentication token',
          'A backup snapshot of JENKINS_HOME',
        ],
        correctIndex: 1,
        explanation: 'An agent with 2 executors can run two concurrent pipeline stages or builds simultaneously.',
      },
      {
        id: 'd10-mcq6',
        topic: 'WSL2 Installation',
        question: 'Why is a Docker named volume preferred over a Windows /mnt/c bind mount for $JENKINS_HOME in WSL2?',
        options: [
          'Named volumes support larger file names only',
          'Windows NTFS mounts break XML formatting',
          'Named volumes stay on native Linux ext4 storage for much faster I/O and clean UID 1000 permissions',
          'Jenkins refuses to start with bind mounts',
        ],
        correctIndex: 2,
        explanation: 'Cross-OS 9P filesystem access to /mnt/c degrades Git/plugin I/O severely and causes chown permission problems.',
      },
      {
        id: 'd10-mcq7',
        topic: 'Declarative Pipelines',
        question: 'Which top-level block is mandatory in a Declarative Jenkinsfile?',
        options: ['node { }', 'pipeline { }', 'workflow { }', 'stages { }'],
        correctIndex: 1,
        explanation: 'Declarative Pipelines must start inside pipeline { ... }; Scripted Pipelines use node { ... }.',
      },
      {
        id: 'd10-mcq8',
        topic: 'Declarative Pipelines',
        question: 'Which directive guarantees workspace cleanup and JUnit reporting run even when tests fail?',
        options: ['when { always }', 'options { cleanup() }', 'post { always { ... } }', 'finally { ... }'],
        correctIndex: 2,
        explanation: 'post { always { ... } } executes unconditionally after the stage or pipeline finishes regardless of status.',
      },
      {
        id: 'd10-mcq9',
        topic: 'Declarative Pipelines',
        question: 'How do you safely use imperative Groovy loops or if/else statements inside a Declarative stage?',
        options: [
          'Write them directly under stages {}',
          'Wrap them inside a script { ... } block inside steps { ... }',
          'Prefix every line with @groovy',
          'Switch the file extension to .groovy',
        ],
        correctIndex: 1,
        explanation: 'Declarative syntax allows a script {} escape hatch inside steps {} for imperative Groovy logic.',
      },
      {
        id: 'd10-mcq10',
        topic: 'GitHub Integration',
        question: 'Which Jenkins endpoint handles incoming GitHub push webhooks without triggering a CSRF 403 error?',
        options: ['/build/github', '/api/json/webhook', '/github-webhook/', '/hooks/git'],
        correctIndex: 2,
        explanation: 'The GitHub plugin registers /github-webhook/ (trailing slash required) as CSRF-exempt for webhook payloads.',
      },
      {
        id: 'd10-mcq11',
        topic: 'GitHub Integration',
        question: 'What does the "H" symbol achieve in a Jenkins pollSCM schedule like "H/5 * * * *"?',
        options: [
          'Runs builds only during business hours',
          'Hashes the job name to distribute polling load evenly instead of spiking at :00/:05',
          'Enables high-priority executor queueing',
          'Runs only on HEAD commits',
        ],
        correctIndex: 1,
        explanation: 'Using H spreads scheduled polling across the interval so dozens of jobs do not hammer GitHub simultaneously.',
      },
      {
        id: 'd10-mcq12',
        topic: 'Pipeline Engineering',
        question: 'What is the main advantage of a Multibranch Pipeline over a single standard Pipeline job?',
        options: [
          'It eliminates the need for agents',
          'It automatically discovers branches/PRs with a Jenkinsfile and cleans up deleted branches',
          'It encrypts Docker images automatically',
          'It replaces Git entirely',
        ],
        correctIndex: 1,
        explanation: 'Multibranch Pipelines maintain sub-jobs dynamically for every branch and pull request containing a Jenkinsfile.',
      },
      {
        id: 'd10-mcq13',
        topic: 'Docker Integration',
        question: 'Why is "echo $REG_PASS | docker login -u $REG_USER --password-stdin" preferred over "docker login -p $REG_PASS"?',
        options: [
          'It runs twice as fast',
          'It compresses the password before sending',
          'It avoids exposing the password in process listings (ps) and shell history warnings',
          'docker login -p is unavailable on Linux',
        ],
        correctIndex: 2,
        explanation: 'Passing passwords via CLI arguments leaks them in process lists and triggers security warnings.',
      },
      {
        id: 'd10-mcq14',
        topic: 'Docker Integration',
        question: 'Which Docker image tagging strategy gives the best rollback and traceability in CI/CD?',
        options: [':latest only', ':dev only', ':<BUILD_NUMBER>-<SHORT_GIT_SHA>', ':production'],
        correctIndex: 2,
        explanation: 'Immutable tags tie every deployed container directly back to a Jenkins build and exact Git commit SHA.',
      },
      {
        id: 'd10-mcq15',
        topic: 'Credentials Management',
        question: 'Why should shell steps reference Jenkins credentials using single quotes instead of double quotes?',
        options: [
          'Single quotes make bash run faster',
          'Double quotes cause Groovy JVM interpolation before bash runs, risking secret exposure and escaping bugs',
          'Single quotes encrypt stdout automatically',
          'Bash rejects double-quoted variables',
        ],
        correctIndex: 1,
        explanation: 'Single quotes pass "$SECRET" literally to the shell so Jenkins log masking works properly and special characters do not break Groovy.',
      },
      {
        id: 'd10-mcq16',
        topic: 'Credentials Management',
        question: 'Which two items must ALWAYS be backed up together to restore encrypted Jenkins credentials?',
        options: [
          'config.xml and plugins/',
          'credentials.xml and secrets/ (master.key & hudson.util.Secret)',
          'jobs/ and workspace/',
          'users/ and caches/',
        ],
        correctIndex: 1,
        explanation: 'credentials.xml values are AES-encrypted using keys inside secrets/; losing secrets/ renders backups unreadable.',
      },
      {
        id: 'd10-mcq17',
        topic: 'Security Hardening',
        question: 'What is the primary security benefit of Folder-scoped credentials over Global credentials?',
        options: [
          'They rotate automatically every hour',
          'Only jobs inside that Folder (and child folders) can bind the secret, enforcing team isolation',
          'They bypass RBAC checks',
          'They store passwords in plaintext for easier debugging',
        ],
        correctIndex: 1,
        explanation: 'Folder scoping prevents a compromised or careless pipeline in Team A from reading Team B\'s production secrets.',
      },
      {
        id: 'd10-mcq18',
        topic: 'Jenkins Architecture',
        question: 'Which plugin/pattern enables multi-container ephemeral build pods in Kubernetes where containers share a workspace?',
        options: ['SSH Agent plugin', 'Kubernetes plugin pod template', 'Freestyle Matrix plugin', 'Blue Ocean theme'],
        correctIndex: 1,
        explanation: 'The Kubernetes plugin launches a pod with a jnlp sidecar and tool containers sharing a single workspace volume.',
      },
      {
        id: 'd10-mcq19',
        topic: 'Pipeline Engineering',
        question: 'What causes java.io.NotSerializableException inside a Jenkins Groovy pipeline?',
        options: [
          'Missing Dockerfile',
          'Holding non-serializable Java objects across CPS checkpoint steps',
          'Port 8080 being closed',
          'Expired GitHub token',
        ],
        correctIndex: 1,
        explanation: 'Jenkins CPS serializes pipeline state between steps so builds survive restarts; non-serializable objects (like iterators) fail.',
      },
      {
        id: 'd10-mcq20',
        topic: 'Observability',
        question: 'What is the purpose of fingerprint: true on Jenkins archiveArtifacts?',
        options: [
          'Signs the artifact with GPG',
          'Records MD5 checksums to track which build created and consumed each artifact across jobs',
          'Compresses artifacts faster',
          'Prevents unauthorized downloads',
        ],
        correctIndex: 1,
        explanation: 'Fingerprinting tracks artifact lineage end-to-end across upstream build jobs and downstream deployment jobs.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd10-tq1',
        topic: 'Jenkins Architecture',
        question: 'Explain the roles of the Jenkins Controller, Agents, Executors, Workspaces, and $JENKINS_HOME.',
        modelAnswer: 'The Controller hosts the web UI, API, scheduling queue, plugins, and credentials stored on disk inside $JENKINS_HOME. Agents are isolated worker nodes connected via SSH or inbound WebSocket/JNLP. Executors are concurrent build slots on an agent. Each job runs inside a dedicated workspace directory on the agent to avoid file collisions.',
        keyPoints: ['Controller runs 0 executors in prod', '$JENKINS_HOME is filesystem-based XML state', 'Agents isolate build code', 'Executors control concurrency'],
      },
      {
        id: 'd10-tq2',
        topic: 'Pipeline Engineering',
        question: 'Compare Freestyle jobs, Scripted Pipelines, and Declarative Pipelines.',
        modelAnswer: 'Freestyle jobs are UI-configured with no Git history or PR review. Scripted Pipelines use imperative Groovy inside node{} offering maximum dynamic control at higher complexity and CPS pitfall risk. Declarative Pipelines use opinionated pipeline{} syntax with pre-run validation, built-in post/when/options blocks, and are the recommended enterprise default.',
        keyPoints: ['Pipeline-as-Code enables PR reviews', 'Declarative validates before running', 'Scripted allows dynamic loops', 'script{} bridges both'],
      },
      {
        id: 'd10-tq3',
        topic: 'Jenkins Agents',
        question: 'Compare static SSH agents, dynamic Docker cloud agents, and Kubernetes pod agents.',
        modelAnswer: 'Static SSH agents offer fast warm caches and simple LAN setup but drift over time and consume idle capacity. Docker agents spin up clean container environments per build via the Docker API. Kubernetes pod agents provide peak elasticity and polyglot isolation by scheduling ephemeral multi-container pods that scale cluster nodes to zero.',
        keyPoints: ['Warm cache vs clean isolation', 'Scale-to-zero cost savings', 'Socket security trade-off', 'Shared workspace volume in K8s pods'],
      },
      {
        id: 'd10-tq4',
        topic: 'GitHub Integration',
        question: 'How do GitHub webhooks work internally with Jenkins, and how do you test them from a local WSL2 workstation?',
        modelAnswer: 'On git push or PR events, GitHub sends an HMAC-signed HTTP POST payload to /github-webhook/ (CSRF-exempt). Jenkins validates the signature and triggers matching Multibranch or Pipeline jobs immediately. Locally behind NAT, a relay like smee.io receives the public webhook and forwards it over an outbound SSE connection to smee-client targeting localhost:8080/github-webhook/.',
        keyPoints: ['HMAC-SHA256 webhook secret', 'CSRF-exempt /github-webhook/ path', 'Push vs pollSCM trade-off', 'smee.io SSE tunnel for WSL2'],
      },
      {
        id: 'd10-tq5',
        topic: 'Docker Integration',
        question: 'Describe how to design a secure, fast, rollback-friendly Docker build stage in a Jenkinsfile.',
        modelAnswer: 'Enable DOCKER_BUILDKIT=1, order Dockerfile layers so dependency manifests copy before source code for caching, build with a non-root USER, tag images immutably as <BUILD_NUMBER>-<SHORT_GIT_SHA>, run an automated container health smoke test, scan with Trivy, log in via --password-stdin inside single-quoted sh, push conditionally only on main/release tags, and remove temporary images in post { always }.',
        keyPoints: ['BuildKit layer caching', 'Immutable SHA tags', 'Container smoke test', '--password-stdin and post cleanup'],
      },
      {
        id: 'd10-tq6',
        topic: 'Credentials Management',
        question: 'How does Jenkins encrypt credentials at rest and why can console masking still be defeated?',
        modelAnswer: 'Jenkins encrypts secrets in credentials.xml using keys in secrets/master.key and secrets/hudson.util.Secret. During builds, withCredentials() injects secrets into scoped environment variables and registers them for substring masking (****). Substring masking can be bypassed by transforming the value (e.g., base64 encoding or adding spaces) before printing, which is why Folder scoping, RBAC, and refusing prod creds on untrusted PRs are critical.',
        keyPoints: ['AES encryption via secrets/', 'Substring masking limitations', 'Folder scoping prevents cross-team theft', 'Short-lived OIDC/Vault tokens'],
      },
      {
        id: 'd10-tq7',
        topic: 'Pipeline Engineering',
        question: 'What is a Jenkins Shared Library and when should teams adopt one?',
        modelAnswer: 'A Shared Library is a separate Git repository containing reusable Groovy pipeline steps (vars/*.groovy) and helper classes (src/) loaded via @Library("name@tag"). Teams adopt it when copying identical Docker build, Trivy scan, or notification code across 5+ repositories becomes unmaintainable, allowing centralized updates pinned to semantic Git tags.',
        keyPoints: ['DRY across microservices', 'vars/ directory global steps', 'Pin to immutable Git tags', 'Versioned independently of apps'],
      },
      {
        id: 'd10-tq8',
        topic: 'Security Hardening',
        question: 'List five essential hardening actions before exposing a Jenkins controller to an enterprise team.',
        modelAnswer: 'Set built-in controller numExecutors to 0, disable anonymous read access and enable CSRF crumb protection, enforce Role-Based Strategy with SSO and Folder-scoped credentials, restrict Script Console and plugin installs to Platform Admins, and terminate HTTPS TLS behind a reverse proxy while keeping Jenkins LTS and plugins patched monthly.',
        keyPoints: ['0 executors on controller', 'HTTPS + CSRF + RBAC', 'No anonymous read', 'Restrict Script Console & keep LTS patched'],
      },
      {
        id: 'd10-tq9',
        topic: 'Observability',
        question: 'How do you monitor Jenkins pipeline health and prevent slow CI queues from going unnoticed?',
        modelAnswer: 'Combine build-level signals (JUnit trend graphs, archiveArtifacts fingerprinting, Slack/Teams failure alerts) with controller metrics exposed by the Prometheus plugin (/prometheus) scraped into Grafana. Alert on sustained queue wait times, executor saturation above 85%, controller JVM heap pressure, low disk space warnings, and rising main-branch failure rates.',
        keyPoints: ['JUnit trends & fingerprinting', 'Prometheus + Grafana metrics', 'Queue wait time & executor saturation alerts', 'Disk & heap monitoring'],
      },
      {
        id: 'd10-tq10',
        topic: 'Disaster Recovery',
        question: 'Design a minimal backup and disaster recovery strategy for a Jenkins controller.',
        modelAnswer: 'Store plugins in a versioned plugins.txt and controller config in JCasC (jenkins.yaml). Nightly, snapshot or archive config.xml, credentials.xml, secrets/, jobs/*/config.xml, and users/ (excluding caches and workspaces) to encrypted S3 or Azure Blob Storage with lifecycle retention. Document recovery steps and run a quarterly restore drill into an isolated test container.',
        keyPoints: ['Backup credentials.xml + secrets/ together', 'Exclude workspace/caches', 'Use JCasC + plugins.txt', 'Test restores quarterly'],
      },
    ],
    commandTasks: [
      {
        id: 'd10-cmd1',
        topic: 'Bootstrap Password',
        prompt: 'Print the initial Jenkins admin bootstrap password from the running container named jenkins-controller.',
        expectedCommand: 'docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword',
        acceptedPatterns: ['docker exec jenkins-controller cat /var/jenkins_home/secrets/initialAdminPassword', 'cat /var/jenkins_home/secrets/initialAdminPassword'],
        explanation: 'Jenkins generates a one-time random setup password in secrets/initialAdminPassword on first launch.',
        hint: 'Use docker exec jenkins-controller cat ... pointing inside /var/jenkins_home/secrets/.',
      },
      {
        id: 'd10-cmd2',
        topic: 'Declarative Validation',
        prompt: 'Validate a local Jenkinsfile against http://localhost:8080 using curl and the pipeline-model-converter endpoint.',
        expectedCommand: 'curl -s -X POST -u admin:$JENKINS_TOKEN -F "jenkinsfile=<Jenkinsfile" http://localhost:8080/pipeline-model-converter/validate',
        acceptedPatterns: ['pipeline-model-converter/validate', 'curl.*jenkinsfile=<Jenkinsfile.*validate'],
        explanation: 'The built-in linter endpoint checks Declarative syntax immediately without launching a build.',
        hint: 'POST multipart form field jenkinsfile=<Jenkinsfile to /pipeline-model-converter/validate.',
      },
      {
        id: 'd10-cmd3',
        topic: 'Docker Backup',
        prompt: 'Create a gzipped tar backup at /tmp/jenkins-backup.tar.gz inside jenkins-controller containing config.xml, credentials.xml, secrets, jobs, and users.',
        expectedCommand: 'docker exec jenkins-controller tar -czf /tmp/jenkins-backup.tar.gz -C /var/jenkins_home config.xml credentials.xml secrets jobs users',
        acceptedPatterns: ['tar -czf /tmp/jenkins-backup.tar.gz -C /var/jenkins_home.*credentials.xml.*secrets', 'docker exec jenkins-controller tar -czf'],
        explanation: 'Using -C /var/jenkins_home creates clean relative paths and pairs credentials.xml with secrets/.',
        hint: 'Use tar -czf with -C /var/jenkins_home.',
      },
      {
        id: 'd10-cmd4',
        topic: 'Docker Login Security',
        prompt: 'Log in to Docker Hub securely using environment variables REG_USER and REG_PASS without exposing the password in process arguments.',
        expectedCommand: 'echo "$REG_PASS" | docker login -u "$REG_USER" --password-stdin',
        acceptedPatterns: ['docker login.*--password-stdin', 'echo.*REG_PASS.*docker login'],
        explanation: 'Piping via --password-stdin prevents credential exposure in ps listings and Jenkins warnings.',
        hint: 'Pipe $REG_PASS into docker login with --password-stdin.',
      },
      {
        id: 'd10-cmd5',
        topic: 'WSL2 Socket Permissions',
        prompt: 'Display only the numeric group ID (GID) of /var/run/docker.sock on Linux/WSL2.',
        expectedCommand: 'stat -c "%g" /var/run/docker.sock',
        acceptedPatterns: ['stat -c %g /var/run/docker.sock', 'stat -c "%g" /var/run/docker.sock'],
        explanation: 'Knowing the host docker socket GID lets non-root agent containers run Docker commands safely.',
        hint: 'Use stat -c with the %g format specifier.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd10-tr1',
        topic: 'Agent Scheduling',
        symptom: 'Pipeline jobs sit indefinitely showing "Pending - Waiting for next available executor of \'docker-linux\'".',
        question: 'What are the most likely root causes and how do you resolve them?',
        rootCause: 'No online agent carries the exact label "docker-linux", or the matching agent is offline due to low disk space, SSH failure, or full executors.',
        resolutionSteps: [
          'Open Manage Jenkins -> Nodes and inspect online status and free disk space alerts.',
          'Verify exact label spelling (case-sensitive) between agent configuration and Jenkinsfile agent { label "..." }.',
          'Check executor count and active builds; inspect Agent Log for SSH/WebSocket disconnection errors.',
        ],
      },
      {
        id: 'd10-tr2',
        topic: 'GitHub Webhooks',
        symptom: 'GitHub webhook Recent Deliveries show HTTP 403 "No valid crumb was included in the request".',
        question: 'Why is Jenkins rejecting GitHub\'s webhook POST and how do you fix it?',
        rootCause: 'The webhook URL targets a standard job build endpoint instead of the CSRF-exempt /github-webhook/ endpoint.',
        resolutionSteps: [
          'Update GitHub Repo Settings -> Webhooks -> Payload URL to https://<host>/github-webhook/ (include trailing slash).',
          'Set Content type to application/json and confirm shared webhook secret matches Jenkins.',
          'Click Redeliver and inspect Manage Jenkins -> System Log -> GitHub Hook Log.',
        ],
      },
      {
        id: 'd10-tr3',
        topic: 'Docker Volume Permissions',
        symptom: 'Jenkins container crashes on start with "Permission denied" writing /var/jenkins_home/copy_reference_file.log.',
        question: 'What caused the ownership failure and how do you fix it permanently?',
        rootCause: 'A host bind-mount directory is owned by root instead of UID/GID 1000 (the jenkins user inside the container).',
        resolutionSteps: [
          'Prefer a Docker named volume (jenkins_home:/var/jenkins_home) which manages Linux ownership automatically.',
          'If a bind mount is mandatory, run "sudo chown -R 1000:1000 <host-path>" on the Linux filesystem (not /mnt/c).',
          'Restart the container and confirm healthy boot logs.',
        ],
      },
      {
        id: 'd10-tr4',
        topic: 'Credential Recovery',
        symptom: 'After restoring credentials.xml to a new Jenkins controller, every Git and Docker job fails authentication.',
        question: 'Why did the restored credentials stop working and how can you recover?',
        rootCause: 'The restore copied credentials.xml without the matching $JENKINS_HOME/secrets/ directory (master.key & hudson.util.Secret).',
        resolutionSteps: [
          'Restore the matching secrets/ directory from the same backup snapshot alongside credentials.xml.',
          'Restart Jenkins controller so decryption keys reload cleanly.',
          'If original secrets/ was permanently lost, rotate and re-enter credentials and update backup scripts to include secrets/.',
        ],
      },
      {
        id: 'd10-tr5',
        topic: 'Pipeline Disk Exhaustion',
        symptom: 'Docker build stage intermittently fails with "no space left on device" after a few weeks of green builds.',
        question: 'How do you remediate immediately and prevent recurrence on build agents?',
        rootCause: 'Build agents accumulate dangling Docker layers, untagged images, and uncleaned workspaces.',
        resolutionSteps: [
          'Run "docker system df" to pinpoint whether images, build cache, or volumes consumed disk.',
          'Reclaim space immediately with "docker builder prune -af --filter until=168h" and "docker image prune -af".',
          'Add cleanWs() and "docker rmi $FULL_IMAGE || true" inside Jenkinsfile post { always }, and schedule weekly agent prune cron jobs.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd10-sc1',
        topic: 'Slow Monolithic Builds',
        title: 'Cut 28-Minute CI Pipeline Under 8 Minutes',
        scenario: 'A team of 18 developers shares a single Jenkins controller running 4 executors directly on the controller host. Every PR runs lint, unit tests, integration tests, SonarQube, and Docker build sequentially, taking 28 minutes and frequently timing out the UI.',
        question: 'How would you re-architect this Jenkins setup and pipeline without losing reliability?',
        modelSolution: 'Set controller executors to 0 immediately. Deploy autoscaling SSH/Docker or Kubernetes pod agents labeled for builds. Refactor the Jenkinsfile to run Lint, Unit Tests, SAST, and Dependency Audit inside a parallel{} block, enable BuildKit layer caching, and add disableConcurrentBuilds() (abortPrevious for PR branches) so superseded commits cancel immediately.',
        tradeoffs: ['Dynamic agents require container registry/image maintenance.', 'Parallel stages increase peak RAM/CPU demand across agents, requiring proper resource limits.'],
      },
      {
        id: 'd10-sc2',
        topic: 'Security Incident Prevention',
        title: 'Stop Cross-Team Secret Exposure in Multi-Team Jenkins',
        scenario: 'Three product teams (Payments, Search, Analytics) share one Jenkins controller. Every credential sits in Global scope, and all developers have Job/Configure rights. A junior engineer accidentally printed an AWS staging secret while debugging a Jenkinsfile with double-quoted sh().',
        question: 'Outline your immediate remediation and long-term secret architecture.',
        modelSolution: 'Immediately rotate the exposed AWS credential, scrub build logs containing the leaked value, and audit CloudTrail for unauthorized usage. Long-term, partition jobs into team Folders with Role-Based Authorization Strategy, migrate secrets from Global scope to Folder-scoped credentials (or AWS Secrets Manager/OIDC IAM roles), convert double-quoted sh calls to single quotes, and enforce PR review on Jenkinsfiles.',
        tradeoffs: ['Folder-level credentials require initial migration effort.', 'Short-lived OIDC/IAM roles add minor IAM trust policy setup but eliminate static rotation headaches.'],
      },
      {
        id: 'd10-sc3',
        topic: 'Zero-Downtime Upgrade',
        title: 'Upgrade an Outdated Jenkins LTS Controller Safely',
        scenario: 'An enterprise runs Jenkins 2.414 with 95 plugins and critical security advisories open. The release manager demands zero surprise downtime and instant rollback if a plugin breaks pipelines.',
        question: 'Describe your safe upgrade procedure.',
        modelSolution: 'Back up $JENKINS_HOME (including secrets/ and credentials.xml) and snapshot the underlying EBS/Managed Disk. Clone the backup into an isolated staging Jenkins container, review Plugin Manager compatibility warnings, pin versions in plugins.txt, upgrade the staging controller to latest LTS, and run smoke-test pipelines across key teams. During a maintenance window, pause the build queue ("Prepare for Shutdown"), perform the container image bump in prod, verify agents reconnect, and keep the prior snapshot ready for instant rollback.',
        tradeoffs: ['Cloning large $JENKINS_HOME takes extra disk/time, mitigated by excluding old build logs and workspaces.', 'Major plugin jumps occasionally require minor Jenkinsfile updates.'],
      },
    ],
    miniProject: {
      title: 'Zero-Touch Multi-Branch Container CI Mini-Project',
      prompt: 'Create a self-contained repository with a working HTTP microservice, unit tests, non-root Dockerfile, and Declarative Jenkinsfile that verifies PR branches cleanly and gates simulated production deployment behind a manual approval step on main.',
      requirements: [
        'Jenkinsfile runs on labeled agent "linux-agent" (never built-in controller).',
        'Parallel stage executes syntax check, unit tests, and basic secret grep scan.',
        'Builds an immutable <BUILD_NUMBER>-<SHORT_SHA> artifact/image and runs an automated health check.',
        'Uses Folder-scoped credentials cleanly inside single-quoted shell blocks.',
        'Always cleans up workspace and temporary containers in post { always }.',
      ],
      acceptanceCriteria: [
        'Declarative linter endpoint returns "Jenkinsfile successfully validated."',
        'Pipeline completes green with zero plaintext secrets in console logs.',
        'Archived artifact displays MD5 fingerprint in Jenkins UI.',
        'Feature branch run skips the Deploy stage while main branch pauses cleanly at the approval prompt.',
      ],
      estimatedMinutes: 45,
    },
  },
  interviews: [
    {
      id: 'd10-int1',
      dayNumber: 10,
      category: 'Beginner',
      topic: 'CI/CD Basics',
      question: 'What is Jenkins and how does it fit into a CI/CD workflow?',
      modelAnswer: 'Jenkins is an open-source automation server that orchestrates building, testing, scanning, packaging, and deploying software whenever code changes arrive in Git. It acts as the central engine connecting source repositories, build agents, artifact/container registries, and deployment environments.',
      keyTerms: ['CI/CD', 'Controller', 'Agent', 'Jenkinsfile', 'Plugins'],
      followUpQuestion: 'Why do teams still use Jenkins when GitHub Actions and Azure Pipelines exist?',
      followUpAnswer: 'Many enterprises have deep investments in Jenkins Shared Libraries, private air-gapped networks requiring self-hosted control, complex custom plugin workflows, and multi-cloud/on-prem build fleets (Windows, macOS, embedded hardware).',
    },
    {
      id: 'd10-int2',
      dayNumber: 10,
      category: 'Intermediate',
      topic: 'Declarative Pipelines',
      question: 'Explain the key differences between Scripted and Declarative Jenkins pipelines.',
      modelAnswer: 'Declarative pipelines live inside pipeline{} with predefined sections (agent, options, stages, post, when), offering strict readability and pre-run syntax validation. Scripted pipelines live inside node{} and execute arbitrary imperative Groovy code—ideal for highly dynamic stage generation but easier to tangle with CPS serialization bugs.',
      keyTerms: ['pipeline{}', 'node{}', 'when', 'post', 'CPS'],
      followUpQuestion: 'How do you handle a small imperative loop inside a Declarative Jenkinsfile?',
      followUpAnswer: 'Wrap only that logic inside a script { ... } block within steps { }, or move reusable dynamic logic into a versioned Shared Library.',
    },
    {
      id: 'd10-int3',
      dayNumber: 10,
      category: 'Advanced',
      topic: 'Scalable Architecture',
      question: 'How would you architect a highly available, scalable Jenkins platform for 200 developers on AWS or Azure?',
      modelAnswer: 'Run a hardened Jenkins controller (numExecutors=0) defined with JCasC and pinned plugins.txt backed by SSD storage (EBS gp3 / Managed Disk) with automated snapshots. Terminate HTTPS at ALB/App Gateway with SSO/SAML and RBAC. Run all builds on ephemeral Kubernetes pod agents (EKS with Karpenter or AKS Spot node pools) scaling to zero overnight, inject short-lived credentials from Secrets Manager/Key Vault or OIDC, and monitor queue/heap metrics with Prometheus and Grafana.',
      keyTerms: ['JCasC', 'EKS/AKS Agents', 'Scale-to-zero', 'OIDC', 'RBAC', 'Prometheus'],
      followUpQuestion: 'Why does standard active-active horizontal scaling fail for open-source Jenkins controllers?',
      followUpAnswer: 'Because Jenkins stores mutable state directly on disk in $JENKINS_HOME XML files and in-memory queues, two active controllers writing the same directory corrupt state. Open-source Jenkins uses active-passive HA or splits workloads across multiple team-scoped controllers.',
    },
    {
      id: 'd10-int4',
      dayNumber: 10,
      category: 'Scenario',
      topic: 'Docker & Registry Strategy',
      question: 'Your team builds a microservice in Jenkins and deploys it to staging and prod. How do you ensure prod runs the exact same bits tested in staging?',
      modelAnswer: 'Build the Docker image once during CI and tag it immutably with <BUILD_NUMBER>-<SHORT_SHA> (or semantic version + SHA). Push that artifact to ECR/ACR, deploy that exact digest/tag to staging for integration tests, and upon approval promote the exact same image digest to production—never rebuilding per environment. Inject environment-specific configuration via runtime env vars or secrets.',
      keyTerms: ['Build once deploy many', 'Immutable tag', 'SHA digest', 'Promotion', 'Environment config'],
      followUpQuestion: 'How do you roll back quickly if prod experiences errors after promotion?',
      followUpAnswer: 'Redeploy the previous immutable image tag/digest recorded in the release history or Kubernetes rollout undo—completing in seconds with zero rebuild delay.',
    },
    {
      id: 'd10-int5',
      dayNumber: 10,
      category: 'Troubleshooting',
      topic: 'Pipeline Failures',
      question: 'A pipeline that passed yesterday suddenly fails with "No space left on device" during Docker build. Walk through your diagnostic and fix.',
      modelAnswer: 'First identify which agent ran the failing build from the console header. Run df -h and docker system df on that node to distinguish full workspace directories from accumulated Docker images/build cache. Clear space safely using docker builder prune and docker image prune, then prevent recurrence by adding cleanWs() and docker rmi inside post { always } plus a scheduled prune job and disk alert.',
      keyTerms: ['df -h', 'docker system df', 'docker builder prune', 'cleanWs()', 'Monitoring'],
      followUpQuestion: 'How do you ensure a single stuck container does not consume RAM indefinitely after a failed smoke test?',
      followUpAnswer: 'Always start smoke-test containers with deterministic names (e.g., smoke-${BUILD_NUMBER}) and execute docker rm -f in the stage\'s post { always } block.',
    },
    {
      id: 'd10-int6',
      dayNumber: 10,
      category: 'Command',
      topic: 'CLI & Validation',
      question: 'Which command validates a Declarative Jenkinsfile locally before pushing to Git, and why is it useful?',
      modelAnswer: 'Run: curl -s -X POST -u admin:$JENKINS_TOKEN -F "jenkinsfile=<Jenkinsfile" http://<jenkins>/pipeline-model-converter/validate. It catches syntax errors, misplaced blocks, and typos in seconds directly from your terminal without cluttering Git commit history with "fix Jenkinsfile typo" commits.',
      keyTerms: ['pipeline-model-converter', 'validate', 'curl', 'API token'],
      followUpQuestion: 'What happens if CSRF protection is enabled when posting via curl?',
      followUpAnswer: 'API token authentication bypasses CSRF crumb checks cleanly, which is why using a Jenkins User API Token instead of a raw password works seamlessly.',
    },
    {
      id: 'd10-int7',
      dayNumber: 10,
      category: 'Incident',
      topic: 'Security Breach Response',
      question: 'During a routine log check, you discover an engineer accidentally echoed a production cloud API key into a Jenkins console log. What is your step-by-step incident response?',
      modelAnswer: 'Treat the key as immediately compromised: (1) Revoke and rotate the key in AWS IAM/Azure Entra immediately; (2) Check CloudTrail/Activity Logs for unauthorized API calls during the exposure window; (3) Delete or redact the affected build logs and verify no archived artifacts copied it; (4) Fix the root cause (switch to Folder-scoped credentials, single-quoted sh(), or OIDC/Vault dynamic secrets); (5) Run a blameless post-mortem and add secret scanning (gitleaks/trivy) to every pipeline.',
      keyTerms: ['Immediate rotation', 'Audit logs', 'Log redaction', 'OIDC', 'Blameless post-mortem'],
      followUpQuestion: 'Why isn\'t deleting the Jenkins build log enough on its own?',
      followUpAnswer: 'The secret may have already been scraped by log aggregators, copied in browser caches, forwarded via webhooks, or captured in automated backups—only immediate revocation/rotation removes attacker access.',
    },
  ],
  resources: [
    {
      title: 'Jenkins Official User Documentation',
      type: 'Official Docs',
      url: 'https://www.jenkins.io/doc/',
      description: 'Comprehensive official documentation covering installation, administration, security, and managing Jenkins.',
      technology: 'Jenkins',
    },
    {
      title: 'Jenkins Pipeline & Declarative Syntax Reference',
      type: 'Official Docs',
      url: 'https://www.jenkins.io/doc/book/pipeline/syntax/',
      description: 'Authoritative specification for Declarative Jenkinsfile sections, directives, when conditions, and post blocks.',
      technology: 'Jenkins',
    },
    {
      title: 'Installing Jenkins with Docker',
      type: 'Tutorial',
      url: 'https://www.jenkins.io/doc/book/installing/docker/',
      description: 'Official step-by-step guide to running Jenkins LTS inside Docker with persistent volumes and DinD.',
      technology: 'Docker',
    },
    {
      title: 'Using Jenkins Agents',
      type: 'Architecture',
      url: 'https://www.jenkins.io/doc/book/using/using-agents/',
      description: 'Guide to configuring static SSH agents, labels, dynamic cloud agents, and executor distribution.',
      technology: 'Jenkins',
    },
    {
      title: 'Securing Jenkins',
      type: 'Official Docs',
      url: 'https://www.jenkins.io/doc/book/security/',
      description: 'Official hardening recommendations covering RBAC, CSRF protection, credentials, and controller isolation.',
      technology: 'DevSecOps',
    },
    {
      title: 'Using Credentials in Pipelines',
      type: 'Tutorial',
      url: 'https://www.jenkins.io/doc/book/pipeline/jenkinsfile/#handling-credentials',
      description: 'Official examples of binding Secret Text, Username/Password, and Secret Files safely with withCredentials.',
      technology: 'Jenkins',
    },
  ],
};
