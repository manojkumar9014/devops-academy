import type { DayCurriculum } from '../../../../shared/types.js';

export const day06: DayCurriculum = {
  dayNumber: 6,
  slug: 'docker-fundamentals',
  title: 'Docker Fundamentals & Containerization',
  subtitle: 'Architecture, Images, Dockerfiles, Networking, Volumes, Lifecycle & WSL2 Tuning',
  phase: 'Phase 3: Containers & Orchestration',
  estimatedHours: 6,
  difficulty: 'Beginner to Intermediate',
  skills: ['Docker', 'Linux', 'Networking', 'DevSecOps'],
  overview:
    'Containers revolutionized software delivery by ending "works on my machine" forever. Today you will peel back the hood of Docker to understand how Linux namespaces, cgroups, containerd, and runc isolate processes compared to full virtual machines, master UnionFS image layers and the container lifecycle, write lean multi-stage non-root Dockerfiles optimized for build caching, wire containers securely over user-defined bridge networks with embedded DNS, persist data reliably with volumes vs bind mounts vs tmpfs, and tune Docker Desktop + WSL2 cleanly on a 16GB RAM Windows machine using `.wslconfig`.',
  objectives: [
    'Explain how containers differ from VMs and trace the Docker Engine execution chain: CLI -> dockerd -> containerd -> runc -> Linux kernel.',
    'Explain how UnionFS (overlay2), immutable image layers, and the thin writable container layer work together.',
    'Author production-grade, cached, non-root, multi-stage Dockerfiles with `.dockerignore` and proper `CMD` vs `ENTRYPOINT` usage.',
    'Operate containers across their full lifecycle (`create`, `run`, `start`, `stop`, `kill`, `exec`, `logs`, `rm`, `prune`).',
    'Select and configure Docker networking drivers (`bridge`, `user-defined bridge`, `host`, `none`) and understand embedded DNS service discovery.',
    'Persist stateful data safely using named volumes, bind mounts, and `tmpfs` while tuning WSL2 memory cleanly via `.wslconfig`.',
  ],
  costWarning: {
    level: 'FREE_LOCAL',
    summary:
      'All Day 6 lessons, labs, and projects run 100% locally at $0.00 using Docker Desktop (WSL2 backend) inside Windows 10/11 + Ubuntu WSL2. Note: Docker Desktop requires a paid license for large commercial enterprises (>250 employees or >$10M revenue); free for personal learning, education, and small businesses. Alternatively, Docker Engine CE inside Ubuntu WSL2 is completely free and Apache 2.0 open source.',
    estimatedCost: '$0.00 (100% local)',
    cleanupReminder:
      'Run `docker system df` periodically and prune dangling images/stopped containers (`docker container prune`, `docker image prune`) so the WSL2 virtual disk (`ext4.vhdx`) does not silently bloat your SSD.',
    tips: [
      'Tune `%UserProfile%\\.wslconfig` (`memory=6GB`, `processors=4`, `swap=2GB`) on your 16GB RAM host so `vmmemWSL` never starves Windows/VS Code/Chrome.',
      'Keep project code inside the Linux WSL2 filesystem (`~/projects/...`), NOT `/mnt/c/...`, for 5–20x faster `docker build` and bind-mount I/O!',
      'Run `docker system df` weekly to reclaim gigabytes of unused BuildKit cache and dangling layers.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: VMs vs Containers & Docker Architecture', duration: '75 min', focus: 'Lesson 1 — Hypervisor vs Kernel sharing, dockerd/containerd/runc, cgroups, namespaces, .wslconfig' },
    { block: 'Block 2: Images, Layers & Container Lifecycle', duration: '65 min', focus: 'Lesson 2 — UnionFS/overlay2, CoW, SHA256 digests, lifecycle states & exit codes' },
    { block: 'Block 3: Dockerfiles, Commands & Best Practices', duration: '75 min', focus: 'Lesson 3 — Multi-stage builds, layer caching, .dockerignore, non-root, CMD vs ENTRYPOINT' },
    { block: 'Block 4: Networking & Volumes', duration: '60 min', focus: 'Lessons 4 & 5 — Bridge/host/none/user-defined DNS, named volumes vs bind mounts vs tmpfs' },
    { block: 'Block 5: Hands-on Lab, Project & Assessment', duration: '85 min', focus: 'Tune WSL2, containerize a Node/Express web app with persistent volume + network + 20 MCQs' },
  ],
  architectureDiagram: `┌──────────────────── Windows 10/11 Host (16GB RAM) ────────────────────┐
│  %UserProfile%\\.wslconfig  ->  memory=6GB | processors=4 | swap=2GB  │
│  ┌───────────────────── WSL2 Linux Kernel (Ubuntu) ─────────────────┐ │
│  │                                                                   │ │
│  │   [VS Code / Terminal: docker CLI]                                │ │
│  │                 │ (REST API over /var/run/docker.sock)            │ │
│  │                 ▼                                                 │ │
│  │   ┌────────────────────────────────────────────────────────────┐  │ │
│  │   │  dockerd (Docker Engine Daemon + BuildKit + Networking)    │  │ │
│  │   └────────────────────────────┬───────────────────────────────┘  │ │
│  │                                │ (gRPC)                           │ │
│  │                                ▼                                  │ │
│  │   ┌────────────────────────────────────────────────────────────┐  │ │
│  │   │  containerd (Image lifecycle, snapshots, container exec)   │  │ │
│  │   └────────────────────────────┬───────────────────────────────┘  │ │
│  │                                │ (spawns per container)           │ │
│  │                                ▼                                  │ │
│  │   ┌───────────────────────┐   ┌───────────────────────────────┐  │ │
│  │   │ containerd-shim       │──▶│ runc (OCI Runtime)            │  │ │
│  │   │ (keeps stdio/exit code│   │ calls clone()/setns() ->      │  │ │
│  │   │  alive if dockerd     │   │ Linux Namespaces + cgroups v2 │  │ │
│  │   │  restarts!)           │   │ then exits!                   │  │ │
│  │   └───────────────────────┘   └───────────────┬───────────────┘  │ │
│  │                                               ▼                  │ │
│  │   ┌──────────── User-Defined Bridge: app-net (172.20.0.0/16) ──┐ │ │
│  │   │  [web-app :3000] ──DNS:"cache"──▶ [redis :6379]            │ │ │
│  │   │     (read-only layers + CoW)         │                     │ │ │
│  │   └──────────────────────────────────────┼─────────────────────┘ │ │
│  │                                          ▼                       │ │
│  │                            [Named Volume: redis-data]            │ │
│  └───────────────────────────────────────────────────────────────────┘ │
└───────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'day06-l1',
      dayNumber: 6,
      orderIndex: 1,
      title: 'Virtual Machines vs Containers & Docker Architecture',
      summary: 'Understand why containers start in milliseconds, how dockerd, containerd, and runc cooperate, how Linux namespaces and cgroups isolate processes, and how to tune WSL2 on 16GB RAM.',
      durationMinutes: 45,
      skills: ['Docker', 'Linux', 'DevSecOps'],
      introduction:
        'A container is NOT a lightweight virtual machine—it is simply an isolated Linux process running directly on the host kernel. Understanding that single truth unlocks everything in Docker, Kubernetes, security hardening, and performance tuning.',
      definition:
        'Docker Engine is a client-server container platform built around `dockerd` (daemon), `containerd` (lifecycle manager), and `runc` (OCI runtime). It uses Linux kernel **namespaces** for visibility isolation and **cgroups** for CPU/memory resource limits.',
      whyNeeded:
        'Virtual Machines bundle an entire guest OS (kernel, systemd, drivers), consuming gigabytes of RAM/disk and booting in 30–90 seconds. Containers share the host Linux kernel, shrink artifacts to megabytes, launch in under 1 second, and pack 5–10x more workloads per server with deterministic parity from laptop to production.',
      howItWorksInternally:
        'When you execute `docker run nginx`, the `docker` CLI sends an HTTP REST request over the Unix socket `/var/run/docker.sock` to **`dockerd`**. `dockerd` delegates image pulling and container lifecycle over gRPC to **`containerd`**, which spawns a tiny **`containerd-shim`** per container and invokes **`runc`** (the OCI low-level runtime). `runc` asks the Linux kernel to create isolated **Namespaces** (`pid` = isolated process tree, `net` = own IP/ports/interfaces, `mnt` = own filesystem view, `uts` = own hostname, `ipc` = shared memory, `user` = UID mapping) and attaches **cgroups v2** limits (CPU shares/quotas, memory caps, pids limit). `runc` executes `execve()` for the app process and **immediately exits**! `containerd-shim` stays behind as the lightweight parent so restarting `dockerd` does *not* kill running containers.\n\n**Security implication**: Because containers share the host kernel, a kernel zero-day can theoretically allow container escape—which is why running **non-root**, dropping Linux capabilities, and avoiding `--privileged` matter so deeply.',
      architecture:
        'On Windows 10/11, Docker Desktop uses a lightweight **WSL2 utility VM** managed by Hyper-V running a real Linux kernel. Ubuntu WSL2 shares that exact same kernel via **WSL2 Integration**. On a 16GB RAM laptop, WSL2 can grab up to 50% (8GB) or more by default and cling to cached memory—creating `%UserProfile%\\.wslconfig` caps `vmmemWSL` cleanly (e.g., `memory=6GB`, `processors=4`, `swap=2GB`, `autoMemoryReclaim=gradual`).',
      components: [
        { name: 'Docker CLI (`docker`)', role: 'User-facing client translating commands into REST API calls over `/var/run/docker.sock` (or remote TCP+TLS).' },
        { name: 'dockerd (Docker Daemon)', role: 'Orchestrates BuildKit image builds, networks, volumes, Swarm, and delegates execution to containerd.' },
        { name: 'containerd', role: 'Industry-standard CNCF runtime daemon also used directly by Kubernetes (without dockerd!).' },
        { name: 'containerd-shim', role: 'Daemonless parent process keeping container stdio open and reporting exit codes even if dockerd restarts.' },
        { name: 'runc', role: 'OCI reference runtime configuring Linux namespaces/cgroups and spawning the container PID 1.' },
        { name: 'Namespaces & cgroups v2', role: 'Kernel primitives providing isolation (what you can *see*) and resource metering (how much you can *use*).' },
      ],
      realWorldUseCases: [
        'Running identical Node.js, Python, Go, Nginx, PostgreSQL, and Redis environments across Windows, macOS, and Linux dev teams.',
        'Executing isolated CI/CD build/test pipelines where every Git commit gets a clean reproducible container.',
        'Packaging microservices for AWS ECS, Azure Container Apps, EKS, and AKS with zero OS drift.',
      ],
      detailedExplanation:
        'Compare VMs vs Containers side-by-side:\n- **Isolation**: VM = hardware virtualization (Hypervisor + full guest kernel = strongest isolation). Container = OS-level process isolation (shared kernel = faster, smaller attack boundary requires hardening).\n- **Startup**: VM = 30–120 seconds. Container = <1 second.\n- **Disk Footprint**: VM = 2–20 GB. Container = 5–200 MB.\n- **Best Fit**: Run VMs for untrusted multi-tenant workloads, different OS kernels (e.g., running Windows Server alongside Linux), or cloud node hosts. Run containers for microservices, APIs, workers, and CI jobs (often running *inside* cloud VMs for defense-in-depth!).',
      practicalImplementation:
        'On your 16GB RAM Windows machine, create `C:\\Users\\<YourUser>\\.wslconfig`, run `wsl --shutdown` in PowerShell, restart Docker Desktop, and enable **Settings > Resources > WSL Integration > Ubuntu**. Always verify `docker info` shows `Cgroup Version: 2` and `Storage Driver: overlay2`.',
      commands: [
        {
          command: 'docker version && docker info --format "Server: {{.ServerVersion}} | Storage: {{.Driver}} | Cgroup: {{.CgroupVersion}} | RAM: {{.MemTotal}}"',
          description: 'Verify Docker CLI/Daemon connectivity, storage driver, cgroups version, and visible WSL2 RAM.',
          explanation: 'Confirms Ubuntu WSL2 is wired properly to Docker Desktop and honors your `.wslconfig` memory ceiling.',
          expectedOutput: 'Server: 27.x.x | Storage: overlay2 | Cgroup: 2 | RAM: 6260580352',
        },
        {
          command: 'docker run --rm --memory="256m" --cpus="0.5" alpine:3.20 cat /sys/fs/cgroup/memory.max',
          description: 'See Linux cgroups v2 enforcing a hard 256 MB memory limit inside a running container.',
          explanation: '`268435456` bytes = exactly 256 MiB written directly by Docker into the container\'s cgroup v2 control file!',
          expectedOutput: '268435456',
        },
        {
          command: 'docker run --rm alpine:3.20 ps aux',
          description: 'Inspect Linux PID namespace isolation inside a container.',
          explanation: 'Inside the container, `ps aux` sees ONLY itself as PID 1—even though hundreds of processes run on the host.',
          expectedOutput: 'PID   USER     TIME  COMMAND\n    1 root      0:00 ps aux',
        },
      ],
      configurationExamples: [
        {
          title: 'Recommended .wslconfig for 16GB RAM Windows 10/11 Host',
          filename: '%UserProfile%/.wslconfig',
          language: 'ini',
          code: `[wsl2]
memory=6GB
processors=4
swap=2GB
localhostForwarding=true

[experimental]
autoMemoryReclaim=gradual
sparseVhd=true`,
          explanation: 'Caps WSL2 + Docker Desktop at 6GB RAM (leaving ~10GB for Windows, VS Code, and browser), auto-reclaims cached RAM, and enables sparse VHDX shrinking.',
        },
      ],
      commonErrors: [
        {
          error: 'Cannot connect to the Docker daemon at unix:///var/run/docker.sock',
          cause: 'Docker Desktop is not running, WSL Integration is disabled for Ubuntu, or your user lacks `docker` group membership.',
          fix: 'Start Docker Desktop, enable Settings > Resources > WSL Integration > Ubuntu, and check `ls -l /var/run/docker.sock`.',
        },
        {
          error: 'vmmemWSL consuming 10–12 GB RAM and freezing Windows',
          cause: 'No `.wslconfig` memory limit set; Linux kernel caches disk reads greedily.',
          fix: 'Create `%UserProfile%\\.wslconfig` with `memory=6GB`, then run `wsl --shutdown` in PowerShell.',
        },
      ],
      troubleshooting: [
        'Run `wsl --status` and `wsl -l -v` in Windows PowerShell to confirm Ubuntu is running WSL **VERSION 2** (not 1).',
        'Remember giving a user access to the `docker` group is effectively **root-equivalent** on the host (anyone can mount `/` via `-v /:/host`).',
        'Always verify your container architecture (`uname -m`: `x86_64` vs `arm64`) when pulling images built on Apple Silicon Macs.',
      ],
      securityBestPractices: [
        'Never run untrusted containers with `--privileged` or mount `/var/run/docker.sock` into public-facing containers.',
        'Drop unneeded Linux capabilities (`--cap-drop ALL`) and set `--memory` / `--cpus` limits in production.',
        'Keep Docker Desktop / containerd / host Linux kernel patched continuously.',
      ],
      awsExamples: {
        title: 'AWS Fargate & Amazon EKS',
        description: 'AWS runs containerd directly on Nitro EC2 nodes (EKS/ECS) or inside isolated microVMs via Firecracker (Fargate).',
        example: 'Firecracker pairs container speed with VM-level hardware isolation using lightweight KVM microVMs.',
      },
      azureEquivalents: {
        title: 'Azure Container Apps & AKS',
        description: 'AKS (Azure Kubernetes Service) runs `containerd` natively on Linux/Windows node pools; Azure Container Apps abstracts serverless containers.',
        example: 'ACR (Azure Container Registry) mirrors AWS ECR and Docker Hub.',
      },
      interviewQuestions: [
        {
          question: 'Why did Kubernetes deprecate dockershim while still running Docker-built images cleanly?',
          answer: 'Kubernetes only ever needed `containerd` (CRI runtime) to pull OCI images and start containers via `runc`. `dockerd` added an unnecessary middleman layer (`dockershim`). Any image built with `docker build` follows the open **OCI image specification** and runs identically on containerd, CRI-O, or Podman.',
        },
        {
          question: 'If a running container gets stopped abruptly by the Linux kernel with exit code `137`, what happened?',
          answer: 'Exit code `137` = `128 + 9` (`SIGKILL`). Most commonly, the container exceeded its cgroup `--memory` cap and the Linux **OOM Killer** terminated it (or an orchestrator force-killed it with `docker kill`). Confirm via `docker inspect <id> --format "{{.State.OOMKilled}}"`.',
        },
      ],
      practicalAssignment: {
        title: 'Tune WSL2 Memory & Verify Docker Architecture',
        objective: 'Configure `.wslconfig` cleanly on your 16GB Windows host and verify cgroups v2 enforcement.',
        steps: [
          'Create `%UserProfile%\\.wslconfig` with `memory=6GB`, `processors=4`, `swap=2GB`.',
          'Run `wsl --shutdown` in PowerShell, reopen Ubuntu WSL2 and Docker Desktop.',
          'Run `docker info` and the cgroup `memory.max` test container to confirm the 6GB host limit and 256MB container cap.',
        ],
        deliverable: 'Terminal output showing `docker info` RAM ~6GB and container `memory.max = 268435456`.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day06-l2',
      dayNumber: 6,
      orderIndex: 2,
      title: 'Docker Images, UnionFS Layers & Container Lifecycle',
      summary: 'Master immutable image layers, copy-on-write overlay2 storage, SHA256 digests vs mutable tags, and every container lifecycle transition.',
      durationMinutes: 40,
      skills: ['Docker', 'Linux'],
      introduction:
        'Why does downloading a second Python container take only 2 seconds when the first took 25 seconds? The answer is Docker\'s **layered Union Filesystem (`overlay2`)**. Understanding layers and copy-on-write turns slow 1.2 GB bloated images into crisp 40 MB artifacts and prevents accidental data loss.',
      definition:
        'A Docker Image is an immutable, read-only stack of tar filesystem layers identified by cryptographic SHA256 digests and referenced by human-friendly tags (`repo:tag`). A Container adds a single thin **read-write layer** on top of those shared read-only image layers using Copy-on-Write (CoW).',
      whyNeeded:
        'Without layer sharing, storing 50 Node.js microservices on a server would duplicate the OS and Node runtime 50 times. With `overlay2`, identical base layers exist **once on disk** and are safely shared across all running containers.',
      howItWorksInternally:
        'Each instruction in a Dockerfile that alters the filesystem (`FROM`, `RUN`, `COPY`, `ADD`) produces a new read-only layer (`lowerdir`). When a container starts, Docker mounts a UnionFS (`overlay2`) combining all immutable image layers with one ephemeral writable layer (`upperdir`) into a single unified view (`merged`).\n\nIf a container modifies an existing file from an image layer, **Copy-on-Write** copies the file up into `upperdir` and edits the copy—leaving the underlying image untouched for other containers! When `docker rm` runs, `upperdir` is **permanently destroyed**. **Crucial security fact**: Deleting a secret file in a *later* `RUN rm secret.pem` layer does NOT remove it from the *earlier* layer—anyone running `docker history` or extracting layer tarballs can still steal it!',
      architecture:
        'Registries (Docker Hub, Amazon ECR, Azure ACR, GitHub GHCR) store image manifests linking compressed layer blobs by content-addressable SHA256 digest. Tags like `:latest` or `:22-alpine` are **mutable pointers**—prefer pinning explicit versions or digests (`node:22.12-alpine@sha256:...`) for reproducible production builds.',
      components: [
        { name: 'Read-Only Image Layers', role: 'Content-addressed immutable tarballs stacked via `overlay2` (`lowerdir`) and shared across containers.' },
        { name: 'Writable Container Layer', role: 'Ephemeral `upperdir` storing runtime diffs; deleted forever when the container is removed.' },
        { name: 'Tag vs Digest', role: 'Tag (`nginx:1.27-alpine`) is a mutable human label; Digest (`@sha256:...`) is an immutable cryptographic fingerprint.' },
        { name: 'Container Lifecycle States', role: '`created` -> `running` -> (`paused` / `restarting`) -> `exited` -> `removed` (dead).' },
        { name: 'Exit Codes', role: '`0` clean exit; `1` app error; `126` not executable; `127` command not found; `137` SIGKILL/OOM; `143` SIGTERM.' },
      ],
      realWorldUseCases: [
        'Preventing broken production rollouts by pinning `nginx:1.27.3-alpine` instead of drifting `:latest` tags.',
        'Debugging why a container exited silently by inspecting `docker ps -a` status (`Exited (137)`) and `docker logs`.',
        'Inspecting layer sizes using `docker history` to spot accidental 400 MB `apt` cache bloat.',
      ],
      detailedExplanation:
        'Understand the exact difference between **`docker stop`** and **`docker kill`**:\n- **`docker stop`** sends **`SIGTERM` (signal 15)** to PID 1, giving your app a grace period (default **10 seconds**) to close database pools and finish in-flight HTTP requests. If it ignores SIGTERM, Docker escalates to `SIGKILL` (exit `137`).\n- **`docker kill`** sends **`SIGKILL` (signal 9)** *immediately*—zero graceful shutdown, risking corrupt writes or dropped user requests.\n\n**Container Lifecycle Rule**: A container lives **only as long as its PID 1 process runs**. Running `docker run ubuntu` exits immediately with code `0` because bash has no attached TTY stdin and finishes immediately—NOT because Ubuntu "crashed"!',
      practicalImplementation:
        'Inspect image layers using `docker history`, clean up dangling untagged `<none>` images regularly, and test graceful SIGTERM handling whenever containerizing API servers.',
      commands: [
        {
          command: 'docker pull nginx:1.27-alpine && docker history nginx:1.27-alpine',
          description: 'Pull a minimal pinned Nginx image and inspect every read-only layer.',
          explanation: 'Shows exact instruction and disk size contributed by each layer in the UnionFS stack.',
          expectedOutput: 'IMAGE          CREATED       CREATED BY                                      SIZE\nabc123def456   2 weeks ago   CMD ["nginx" "-g" "daemon off;"]                0B\n<missing>      2 weeks ago   RUN /bin/sh -c set -x && apk add --no-cache...  42.1MB\n<missing>      2 weeks ago   ADD alpine-minirootfs-3.20.tar.gz /             7.8MB',
        },
        {
          command: 'docker run -d --name demo-web -p 8080:80 nginx:1.27-alpine && docker ps && docker stop demo-web && docker ps -a --filter name=demo-web && docker rm demo-web',
          description: 'Walk a container through run -> running -> stop (exited) -> remove.',
          explanation: 'Demonstrates full lifecycle management and how stopped containers remain visible in `docker ps -a` until removed.',
          expectedOutput: 'demo-web   nginx:1.27-alpine   Up 1 second   0.0.0.0:8080->80/tcp\ndemo-web\nExited (0) Less than a second ago',
        },
        {
          command: 'docker system df',
          description: 'Check disk usage across images, containers, volumes, and build cache.',
          explanation: 'Essential for monitoring WSL2 `ext4.vhdx` consumption on developer laptops.',
          expectedOutput: 'TYPE            TOTAL     ACTIVE    SIZE      RECLAIMABLE\nImages          4         1         412.5MB   320.1MB (77%)\nContainers      2         1         12.4kB    12.4kB (100%)\nLocal Volumes   1         0         64.2MB    64.2MB (100%)',
        },
      ],
      configurationExamples: [
        {
          title: 'Container Exit Codes Quick Reference',
          filename: 'exit-codes.yaml',
          language: 'yaml',
          code: `exit_0: "Clean shutdown (command finished successfully)"
exit_1: "General application runtime error (check docker logs!)"
exit_125: "Docker daemon itself failed to run container (e.g., invalid flag)"
exit_126: "Command found but not executable (missing chmod +x)"
exit_127: "Command not found inside container image PATH"
exit_137: "SIGKILL (128+9) -> OOM Killed or docker kill / timeout after SIGTERM"
exit_143: "SIGTERM (128+15) -> Graceful stop requested by docker stop / Kubernetes"`,
          explanation: 'Keep this chart handy when triaging `CrashLoopBackOff` pods in Kubernetes or exited containers in Docker.',
        },
      ],
      commonErrors: [
        {
          error: 'Container exits immediately after `docker run ubuntu`',
          cause: 'PID 1 (`bash`) had no interactive stdin (`-it`) or long-running foreground process, so it exited cleanly with code 0.',
          fix: 'Pass `-it` for interactive debugging (`docker run -it --rm ubuntu bash`) or run a foreground daemon (`nginx -g "daemon off;"`).',
        },
        {
          error: 'All database/uploaded files disappeared after replacing a container',
          cause: 'Files were written to the ephemeral writable container layer (`upperdir`), destroyed on `docker rm`.',
          fix: 'Mount a Docker named volume (or external managed DB) for all persistent state.',
        },
      ],
      troubleshooting: [
        'Run `docker inspect <name> --format "ExitCode={{.State.ExitCode}} OOM={{.State.OOMKilled}} Error={{.State.Error}}"` to get exact termination facts.',
        'Always check `docker logs --tail 50 <name>` BEFORE removing a failing container.',
        'Never run `docker run nginx` without `-g "daemon off;"`—backgrounding PID 1 makes Docker think the server died instantly!',
      ],
      securityBestPractices: [
        'Avoid `:latest` in production—pin explicit minor/patch tags or immutable `@sha256:` digests.',
        'Never put secrets in one layer and delete them in a later layer—use BuildKit `--mount=type=secret` or runtime environment injection.',
        'Prefer minimal base images (`alpine`, `distroless`, `scratch`) to shrink CVE attack surface drastically.',
      ],
      awsExamples: {
        title: 'Amazon ECR Immutable Tags & Scanning',
        description: 'Private managed OCI registry supporting immutable image tags and automatic Inspector vulnerability scanning.',
        example: '`aws ecr create-repository --repository-name web-app --image-tag-mutability IMMUTABLE`',
      },
      azureEquivalents: {
        title: 'Azure Container Registry (ACR)',
        description: 'Private OCI registry with geo-replication, Microsoft Defender scanning, and ACR Tasks remote builds.',
        example: '`az acr build --registry myregistry --image web-app:v1.0.0 .`',
      },
      interviewQuestions: [
        {
          question: 'Why does deleting a `.env` or password file with `RUN rm .env` in a Dockerfile NOT keep it secret?',
          answer: 'Docker images are stacks of immutable UnionFS layers. If `.env` was copied in an earlier `COPY . .` layer, it remains permanently stored inside that layer\'s tarball inside the final image—even after a subsequent `RUN rm .env` hides it with a whiteout marker in the top layer. Always exclude secrets via `.dockerignore` or use BuildKit `--mount=type=secret`.',
        },
        {
          question: 'What is the difference between `docker stop` and `docker kill`?',
          answer: '`docker stop` sends `SIGTERM` (15) allowing graceful shutdown (closing DB connections, flushing logs) up to 10 seconds before escalating to `SIGKILL`. `docker kill` sends `SIGKILL` (9) immediately with zero cleanup window.',
        },
      ],
      practicalAssignment: {
        title: 'Inspect Layer Sizes & CoW Behavior',
        objective: 'Verify image layer immutability and writable container layer behavior hands-on.',
        steps: [
          'Pull `alpine:3.20` and inspect `docker history alpine:3.20`.',
          'Start container `c1`, create `/tmp/ephemeral.txt`, inspect `docker diff c1` to observe the writable `upperdir` diff.',
          'Remove `c1`, start `c2` from the same image, and confirm `/tmp/ephemeral.txt` does NOT exist in `c2`.',
        ],
        deliverable: 'Terminal outputs showing `docker diff c1` (`A /tmp/ephemeral.txt`) and clean `c2`.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day06-l3',
      dayNumber: 6,
      orderIndex: 3,
      title: 'Production-Grade Dockerfiles & Essential Docker Commands',
      summary: 'Master Dockerfile instructions, layer cache ordering, `.dockerignore`, multi-stage builds, `CMD` vs `ENTRYPOINT`, non-root users, and daily CLI workflows.',
      durationMinutes: 50,
      skills: ['Docker', 'DevSecOps', 'Linux'],
      introduction:
        'Anyone can write a 6-line Dockerfile that builds a 1.1 GB root-owned image in 3 minutes. Senior DevOps engineers write **multi-stage, cached, non-root, `.dockerignore`-protected Dockerfiles** that rebuild in 2 seconds, weigh under 120 MB, and pass container security scans cleanly.',
      definition:
        'A `Dockerfile` is a declarative text recipe describing base image (`FROM`), dependencies (`RUN`), files (`COPY`), runtime metadata (`ENV`, `EXPOSE`, `USER`, `HEALTHCHECK`), and startup command (`ENTRYPOINT` / `CMD`) compiled by BuildKit into an OCI image.',
      whyNeeded:
        'Sloppy Dockerfiles waste CI minutes (broken layer cache), bloat cloud registry bills, leak `.git`/`.env`/`node_modules` secrets into images, and run vulnerable processes as UID 0 (`root`).',
      howItWorksInternally:
        'Docker evaluates instructions top-to-bottom. Before executing each layer, BuildKit checks whether the instruction string AND any referenced file checksums match the local cache. **The instant ONE layer invalidates, every subsequent layer rebuilds from scratch!** Therefore, always order instructions from **least-frequently changed** (`FROM`, OS packages, `COPY package*.json`, `RUN npm ci`) down to **most-frequently changed** (`COPY src/ ./src/`).\n\n**Multi-stage builds** separate a heavyweight *builder* stage (compilers, TypeScript, Maven, devDependencies) from a tiny *runtime* stage (only compiled `/dist` or static binary), slashing image sizes by 70–95% and removing compilers/curl/shells attackers could abuse!',
      architecture:
        'Always pair every Dockerfile with a strict `.dockerignore` (blocking `node_modules`, `.git`, `.env`, `*.pem`, `dist`, logs) so the build context sent to BuildKit stays tiny and secret-free. Use **exec JSON form** (`CMD ["node", "server.js"]`) instead of shell form (`CMD node server.js`) so your app runs directly as **PID 1** and receives `SIGTERM` cleanly during graceful stops!',
      components: [
        { name: 'FROM ... AS builder', role: 'Starts a named build stage; enables copying only compiled artifacts into a minimal final stage.' },
        { name: 'COPY vs ADD', role: 'Always prefer `COPY` (explicit, predictable). Use `ADD` only when intentional tar auto-extraction is desired.' },
        { name: 'CMD vs ENTRYPOINT', role: '`ENTRYPOINT` defines the fixed executable; `CMD` defines default arguments (easily overridden at `docker run`). Always use JSON exec form!' },
        { name: 'USER (Non-Root)', role: 'Drops privileges from UID 0 so container compromises cannot write system files or easily escalate.' },
        { name: 'HEALTHCHECK', role: 'Embedded probe telling Docker (`healthy`/`unhealthy`) whether the app actually serves traffic—not just alive.' },
        { name: '.dockerignore', role: 'Prevents uploading `node_modules`, `.git`, `.env`, and temp files into build context and layers.' },
      ],
      realWorldUseCases: [
        'Compiling a TypeScript/React app in `node:22-alpine` and copying only `/app/dist` into `nginx:1.27-alpine` (shrinking 900 MB -> 45 MB).',
        'Compiling a Go binary with `CGO_ENABLED=0` and running it in `gcr.io/distroless/static:nonroot` (~12 MB image, zero shell!).',
        'Running `npm ci --omit=dev` cleanly inside containers so prod never installs Jest, ESLint, or TypeScript dev tools.',
      ],
      detailedExplanation:
        'Watch the subtle **`COPY . .` cache-killer anti-pattern**:\n- **Bad**: `COPY . .` followed by `RUN npm ci` -> editing a single README typo invalidates `npm ci` and re-downloads 400 MB of packages!\n- **Good**: `COPY package.json package-lock.json ./` -> `RUN npm ci --omit=dev` -> `COPY src/ ./src/` -> changing app code skips `npm ci` completely and rebuilds in <1 second!\n\nAlso remember **`EXPOSE 3000` does NOT publish port 3000 to your laptop!** It is purely documentation (and metadata for `-P`). You must still pass `-p 3000:3000` (host:container) at runtime.',
      practicalImplementation:
        'Use BuildKit (enabled by default in Docker Desktop 27+), pin base image versions (`node:22-alpine`), create a non-root user (`USER node` already exists in official Node images!), combine `apt-get update && apt-get install -y --no-install-recommends ... && rm -rf /var/lib/apt/lists/*` in one `RUN` layer, and always lint Dockerfiles with **Hadolint**.',
      commands: [
        {
          command: 'docker build -t devops-academy-web:1.0.0 .',
          description: 'Build and tag a Docker image from the current directory Dockerfile using BuildKit.',
          explanation: 'Reads `.dockerignore`, skips unchanged cached layers, and tags the resulting OCI image cleanly.',
          expectedOutput: '[+] Building 4.2s (12/12) FINISHED\n => => naming to docker.io/library/devops-academy-web:1.0.0',
        },
        {
          command: 'docker exec -it my-web sh',
          description: 'Open an interactive shell inside a running container for debugging.',
          explanation: 'Use `sh` on Alpine images (which omit `bash`). Runs inside the container\'s PID/mount/net namespaces.',
          expectedOutput: '/app $ id\nuid=1000(node) gid=1000(node) groups=1000(node)',
        },
        {
          command: 'docker logs -f --tail 30 my-web && docker stats --no-stream my-web',
          description: 'Tail live stdout/stderr logs and inspect live CPU/RAM/network utilization.',
          explanation: 'Docker captures stdout/stderr automatically—never log solely to hidden files inside containers.',
          expectedOutput: 'CONTAINER ID   NAME     CPU %   MEM USAGE / LIMIT   MEM %\nabc123def456   my-web   0.12%   28.4MiB / 256MiB    11.09%',
        },
      ],
      configurationExamples: [
        {
          title: 'Production Multi-Stage Node.js Dockerfile',
          filename: 'Dockerfile',
          language: 'dockerfile',
          code: `# Stage 1: Install deps & build (if using TS/Vite)
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# Stage 2: Minimal non-root runtime
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node src/ ./src/
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]`,
          explanation: 'Optimal cache ordering, zero devDependencies in runtime, non-root `USER node`, exec-form `CMD` for clean `SIGTERM`, and embedded `HEALTHCHECK`.',
        },
        {
          title: 'Strict .dockerignore',
          filename: '.dockerignore',
          language: 'gitignore',
          code: `node_modules
.git
.gitignore
.env
.env.*
*.log
*.pem
coverage
Dockerfile*
docker-compose*
README.md`,
          explanation: 'Keeps secrets, local macOS/Windows binaries inside `node_modules`, and Git history strictly out of the Docker build context.',
        },
      ],
      commonErrors: [
        {
          error: 'Signal SIGTERM ignored; `docker stop` always waits 10s then force-kills (exit 137)',
          cause: 'Shell-form `CMD node server.js` wraps your app under `/bin/sh -c`, which fails to forward SIGTERM to Node.',
          fix: 'Always use JSON exec form: `CMD ["node", "server.js"]`.',
        },
        {
          error: 'Permission denied writing files after switching to `USER node`',
          cause: 'Files were copied earlier with root ownership (default `COPY` owner is `0:0`).',
          fix: 'Use `COPY --chown=node:node` on copied app files or volumes.',
        },
        {
          error: 'Cannot reach app on `http://localhost:3000` even though Dockerfile has `EXPOSE 3000`',
          cause: '`EXPOSE` does not publish ports to the host, OR the app bound to `127.0.0.1` instead of `0.0.0.0`.',
          fix: 'Pass `-p 3000:3000` to `docker run` AND bind the server inside the container to `0.0.0.0`.',
        },
      ],
      troubleshooting: [
        'Pass `--progress=plain --no-cache` to `docker build` to debug failing `RUN` steps with full uncollapsed output.',
        'Check exact file layout inside a failed image build using `docker run --rm -it <last-good-layer-id> sh`.',
        'Verify non-root execution immediately with `docker exec <name> id` (expect non-zero UID like `1000`).',
      ],
      securityBestPractices: [
        'Run every production container as a non-root user (`USER node` / `USER 1001`).',
        'Always include `.dockerignore` excluding `.env`, `.git`, and private keys.',
        'Scan built images locally with `trivy image <image>` or `docker scout cves` before pushing to registries.',
      ],
      awsExamples: {
        title: 'Docker Build + Push to Amazon ECR',
        description: 'Build locally or in CI, authenticate via temporary STS ECR login, and push tagged OCI image.',
        example: '`aws ecr get-login-password | docker login --username AWS --password-stdin <acct>.dkr.ecr.us-east-1.amazonaws.com`',
      },
      azureEquivalents: {
        title: 'Docker Build + Push to Azure ACR',
        description: 'Push Docker images directly to ACR or offload builds to the cloud with `az acr build`.',
        example: '`az acr login --name myacr && docker push myacr.azurecr.io/web-app:1.0.0`',
      },
      interviewQuestions: [
        {
          question: 'Why should `COPY package*.json ./` and `RUN npm ci` come BEFORE `COPY . .` in a Dockerfile?',
          answer: 'Docker caches layers top-to-bottom. Changing any source file invalidates `COPY . .` and every layer below it. Placing dependency manifests and `npm ci` first ensures source-code edits reuse the cached `node_modules` layer, cutting rebuild times from minutes to ~1 second.',
        },
        {
          question: 'Explain the difference between `CMD` and `ENTRYPOINT` in a Dockerfile.',
          answer: '`ENTRYPOINT` specifies the main executable always invoked when the container starts (e.g., `["nginx"]`), while `CMD` supplies default arguments that are easily overridden by appending arguments to `docker run`. Using JSON exec form ensures the app receives OS signals (`SIGTERM`) directly as PID 1.',
        },
      ],
      practicalAssignment: {
        title: 'Optimize a Bloated Dockerfile',
        objective: 'Refactor a single-stage root Dockerfile into a cached multi-stage non-root image.',
        steps: [
          'Compare image size of a single-stage `node:22` image (~1.1 GB) vs `node:22-alpine` multi-stage (~150 MB).',
          'Add `.dockerignore` and verify `docker build` skips `npm ci` on a README edit.',
          'Confirm `docker exec <id> id` prints non-root UID.',
        ],
        deliverable: 'Before/after `docker images` size comparison + cached rebuild output.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day06-l4',
      dayNumber: 6,
      orderIndex: 4,
      title: 'Docker Networking: Bridge, Host, None & User-Defined DNS',
      summary: 'Connect microservices cleanly without hardcoded IP addresses using user-defined bridge networks, embedded DNS, port publishing, and driver selection.',
      durationMinutes: 40,
      skills: ['Docker', 'Networking', 'Linux'],
      introduction:
        'Single standalone containers are rare—real apps pair a web frontend, backend API, Redis cache, and database. Docker\'s virtual networking lets containers discover each other by **service name**, isolates unrelated apps cleanly, and controls exactly which ports touch your laptop or cloud host.',
      definition:
        'Docker Networking provides pluggable virtual network drivers—primarily `bridge` (default & user-defined), `host`, and `none`—built atop Linux network namespaces, `veth` pairs, software bridges, and `iptables`/`nftables` NAT rules.',
      whyNeeded:
        'Hardcoding container IP addresses (`172.17.0.3`) breaks the second a container restarts and gets assigned `172.17.0.4`. Putting unrelated containers on one flat default bridge exposes internal databases unnecessarily.',
      howItWorksInternally:
        'Each container receives its own Linux network namespace with virtual ethernet pair (`veth`), connecting one end (`eth0`) inside the container and the other end to a Linux bridge (`docker0` or `br-<id>`) on the host. When you publish `-p 8080:80`, Docker adds `iptables` DNAT rules forwarding host TCP/8080 to container TCP/80.\n\n**Critical Interview Difference — Default `bridge` vs User-Defined Bridge**:\n- **Default `bridge` (`docker0`)**: Containers can ONLY talk by fragile IP address—**NO automatic DNS name resolution!** (Legacy `--link` is deprecated.)\n- **User-Defined Bridge (`docker network create app-net`)**: Includes Docker\'s **embedded DNS server at `127.0.0.11`**, so `web-app` connects simply to `http://redis:6379` by **container name**! Plus, it provides automatic network isolation from containers on other bridges and supports hot-attaching/detaching running containers (`docker network connect`).',
      architecture:
        'Choose among the core single-host drivers:\n1. **User-Defined Bridge** (DEFAULT for almost everything): Isolated L2 subnet + automatic container-name DNS + explicit `-p` port publishing.\n2. **Host (`--network host`)**: Removes network namespace isolation; container shares host IP/ports directly (highest performance, zero NAT, Linux native / Docker Desktop toggle—no port mapping `-p` needed!).\n3. **None (`--network none`)**: Loopback `lo` only—zero external connectivity (ideal for offline batch crypto/parsing jobs).\n4. **Overlay**: Multi-host encrypted VXLAN networking used by Docker Swarm (Kubernetes uses CNI plugins like Calico/Cilium/VPC CNI instead).',
      components: [
        { name: 'User-Defined Bridge', role: 'Recommended default; provides subnet isolation and embedded DNS at `127.0.0.11`.' },
        { name: 'Default Bridge (`docker0`)', role: 'Legacy flat fallback; lacks automatic DNS resolution between container names.' },
        { name: 'Host Network (`--network host`)', role: 'Shares host network stack directly—useful for ultra-low-latency Linux networking or packet sniffers.' },
        { name: 'None Network (`--network none`)', role: 'Air-gapped container with only `127.0.0.1` loopback interface.' },
        { name: 'Port Publishing (`-p`)', role: '`-p 127.0.0.1:8080:80` binds strictly to localhost (safer!); `-p 8080:80` binds to `0.0.0.0` (all interfaces).' },
      ],
      realWorldUseCases: [
        'Running `web-app` and `redis` on `day06-net` so the app uses `REDIS_URL=redis://redis:6379` with zero published Redis port on the host!',
        'Binding dev database ports to `127.0.0.1:5432:5432` so public coffee-shop Wi-Fi users cannot reach your laptop Postgres.',
        'Isolating customer-A containers (`net-a`) from customer-B containers (`net-b`) on the same Docker host.',
        'Running air-gapped PDF/video sanitization workers on `--network none`.',
      ],
      detailedExplanation:
        'Important gotcha when containers talk to *each other*: **Inside a container, `localhost` (`127.0.0.1`) refers to THAT container—NOT your laptop and NOT sibling containers!** If `web-app` tries to connect to `redis://localhost:6379`, it gets `ECONNREFUSED` because Redis is in a *separate* network namespace. On a user-defined bridge, `web-app` connects to `redis://redis:6379` (using the container\'s **internal container port**, NOT any `-p` host-mapped port!).',
      practicalImplementation:
        'Create one user-defined bridge network per application stack (`docker network create app-net`). Only publish `-p` ports on user-facing reverse proxies/APIs; keep databases, queues, and caches internal on the bridge with zero host port exposure unless needed locally for debugging (and bind those to `127.0.0.1`).',
      commands: [
        {
          command: 'docker network create app-net && docker network ls',
          description: 'Create an isolated user-defined bridge network with built-in DNS.',
          explanation: 'Enables container-to-container service discovery by container name.',
          expectedOutput: 'NETWORK ID     NAME      DRIVER    SCOPE\n91a2b3c4d5e6   app-net   bridge    local\n1234567890ab   bridge    bridge    local',
        },
        {
          command: 'docker run -d --name cache --network app-net redis:7-alpine && docker run --rm --network app-net alpine:3.20 sh -c "nslookup cache && nc -zv cache 6379"',
          description: 'Verify embedded Docker DNS (`127.0.0.11`) resolves sibling container `cache` automatically.',
          explanation: 'Proves service discovery works without exposing Redis port `6379` to the host OS!',
          expectedOutput: 'Server:         127.0.0.11\nName:      cache\nAddress:   172.18.0.2\ncache (172.18.0.2:6379) open',
        },
        {
          command: 'docker network inspect app-net --format "{{range .Containers}}{{.Name}}: {{.IPv4Address}} {{end}}"',
          description: 'Inspect every container connected to a Docker network and its assigned IP.',
          explanation: 'Quick diagnostic command when verifying which containers share an isolated bridge.',
          expectedOutput: 'cache: 172.18.0.2/16 web-app: 172.18.0.3/16',
        },
      ],
      configurationExamples: [
        {
          title: 'Docker Network Driver Selection Guide',
          filename: 'network-drivers.yaml',
          language: 'yaml',
          code: `user_defined_bridge:
  use_when: Multi-container apps on a single host (95% of local & compose stacks)
  dns_by_name: YES (embedded 127.0.0.11)
  port_isolation: High (publish explicitly with -p)

default_bridge:
  use_when: Quick one-off containers only
  dns_by_name: NO (IP addresses only!)

host:
  use_when: Max performance / Linux network monitoring tools (no -p NAT overhead)
  port_isolation: None (conflicts directly with host ports!)

none:
  use_when: Zero-network security sandboxes / offline batch workers`,
          explanation: 'Always default to **user-defined bridge** instead of the legacy default `bridge`.',
        },
      ],
      commonErrors: [
        {
          error: 'App container logs `connect ECONNREFUSED 127.0.0.1:6379` talking to Redis',
          cause: 'App used `localhost` instead of the Redis container name (`redis` / `cache`).',
          fix: 'Attach both containers to the same user-defined bridge network and use `redis://cache:6379`.',
        },
        {
          error: '`ping cache` fails with `bad address` even though both containers are running',
          cause: 'Both containers were launched on the *default* `bridge` network instead of a user-defined bridge.',
          fix: 'Create a custom network (`docker network create app-net`) and attach both with `--network app-net` (or `docker network connect`).',
        },
        {
          error: 'Bind for 0.0.0.0:8080 failed: port is already allocated',
          cause: 'Another container or host Windows/WSL2 process is already listening on port 8080.',
          fix: 'Pick a free host port (`-p 8081:80`) or stop the conflicting container (`docker ps`).',
        },
      ],
      troubleshooting: [
        'Test DNS inside a container via `cat /etc/resolv.conf` (should show `nameserver 127.0.0.11` on user-defined bridges).',
        'Verify app listens on `0.0.0.0:<port>` inside the container—binding to `127.0.0.1` breaks Docker `-p` port forwarding!',
        'Use `docker network inspect <net>` to confirm both containers are actually members of the exact same bridge.',
      ],
      securityBestPractices: [
        'Bind local dev ports to loopback (`-p 127.0.0.1:5432:5432`) instead of `0.0.0.0` so databases aren\'t exposed on public Wi-Fi.',
        'Place frontend/proxy and internal DBs on separate segmented networks (`frontend-net` and `backend-net`) when needed.',
        'Remember on Linux hosts, Docker `-p` rules can bypass `ufw` by inserting rules directly in `DOCKER` iptables chain!',
      ],
      awsExamples: {
        title: 'Amazon ECS `awsvpc` Mode',
        description: 'Gives every ECS task its own dedicated VPC ENI and Security Group instead of host bridge NAT.',
        example: 'ECS tasks receive real VPC private IPs directly from your subnet CIDR.',
      },
      azureEquivalents: {
        title: 'Azure Container Instances / AKS CNI',
        description: 'Azure CNI assigns VNet IP addresses directly to pods/containers for native NSG enforcement.',
        example: 'Matches `awsvpc` architecture seamlessly for enterprise networking.',
      },
      interviewQuestions: [
        {
          question: 'Why does container-to-container DNS resolution work on a user-defined bridge but fail on the default `bridge` network?',
          answer: 'Docker intentionally leaves the legacy default `bridge` (`docker0`) without automatic embedded DNS for backward compatibility. User-defined bridge networks run Docker\'s embedded DNS resolver at `127.0.0.11`, resolving container names and network aliases automatically to current dynamic container IPs.',
        },
        {
          question: 'If container A maps `-p 8080:3000`, which port should sibling container B on the same user-defined bridge call?',
          answer: 'Port `3000` (the container\'s internal listening port)—NOT `8080`, which is only the published host-side mapping. Container-to-container bridge traffic bypasses host NAT completely.',
        },
      ],
      practicalAssignment: {
        title: 'Prove Segmented Bridge Isolation',
        objective: 'Create two separate user-defined networks and confirm DNS works within the same bridge but NOT across bridges.',
        steps: [
          'Create `net-alpha` and `net-beta`, place `redis` on `net-alpha`.',
          'Query `nslookup redis` from an Alpine container on `net-alpha` (succeeds) and on `net-beta` (fails).',
          'Clean up both test containers and networks.',
        ],
        deliverable: 'Terminal output proving intra-bridge DNS works and cross-bridge isolation blocks access.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day06-l5',
      dayNumber: 6,
      orderIndex: 5,
      title: 'Docker Storage: Volumes, Bind Mounts & tmpfs',
      summary: 'Persist databases safely across container upgrades using named volumes, streamline local live-reload dev with bind mounts, and store secrets/cache in RAM via tmpfs.',
      durationMinutes: 35,
      skills: ['Docker', 'Linux'],
      introduction:
        'Containers are designed to be disposable cattle—destroyed, replaced, and scaled horizontally without ceremony. Yet databases, uploaded files, and Redis snapshots must survive every upgrade intact. Docker gives you three distinct mount types for handling state cleanly.',
      definition:
        'Docker provides three mount mechanisms bypassing the ephemeral container writable layer: **Named Volumes** (Docker-managed persistent directories), **Bind Mounts** (arbitrary host paths mapped into containers), and **`tmpfs` Mounts** (RAM-only volatile memory filesystems).',
      whyNeeded:
        'Writing PostgreSQL data inside the container\'s UnionFS `upperdir` degrades write I/O (copy-on-write overhead) AND destroys 100% of your data the moment you upgrade the container image!',
      howItWorksInternally:
        'All three mount types bypass the UnionFS `overlay2` layer and attach directly into the container\'s Linux mount namespace (`mnt`):\n- **Named Volume (`-v pgdata:/var/lib/postgresql/data`)**: Managed by Docker under `/var/lib/docker/volumes/pgdata/_data` (inside WSL2 ext4!). Fastest I/O on Windows/macOS, easy backup/restore, portable, and safely isolated from host directory layouts.\n- **Bind Mount (`-v $(pwd)/src:/app/src`)**: Directly mounts a specific host path. Ideal for hot-reload local development—just make sure the path lives inside **Ubuntu WSL2 (`~/projects/...`)**, NOT `/mnt/c/...`, where 9P filesystem translation slows `node_modules` watch/I/O up to 20x!\n- **`tmpfs` Mount (`--mount type=tmpfs,dst=/tmp`)**: Stored exclusively in host RAM—never touches disk, ideal for ephemeral caches, session tokens, or decrypted secrets, and vanishes instantly when the container stops.',
      architecture:
        'Modern syntax favors explicit **`--mount`** over legacy `-v` because `--mount` is readable, self-documenting, and **errors immediately** if a bind-mount source path does not exist (whereas `-v` silently creates an empty root-owned folder at that typo path!). Use read-only `:ro` / `readonly` flags whenever a container only needs to read config files.',
      components: [
        { name: 'Named Volume', role: 'Docker-managed persistent disk storage; best choice for databases, state, and backups.' },
        { name: 'Anonymous Volume', role: 'Unnamed random-hash volume created automatically if omitted; avoid (hard to track & easy to orphan).' },
        { name: 'Bind Mount', role: 'Maps explicit host file/directory into container; best for live-reload dev code & config injection.' },
        { name: 'tmpfs Mount', role: 'Memory-backed volatile storage; never persists to SSD; best for secrets/ephemeral scratch data.' },
        { name: 'Read-Only Mount (`readonly`)', role: 'Prevents compromised containers from tampering with mounted configs or source files.' },
      ],
      realWorldUseCases: [
        'Persisting PostgreSQL, MySQL, MongoDB, or Redis AOF files across image version upgrades using named volumes.',
        'Mounting `./nginx.conf:/etc/nginx/conf.d/default.conf:ro` during local web dev to tweak proxy rules instantly.',
        'Mounting a `tmpfs` at `/tmp` when running a container with `--read-only` root filesystem for CIS security compliance.',
        'Backing up a named volume cleanly into a `.tar.gz` archive using a disposable Alpine container.',
      ],
      detailedExplanation:
        'Notice a subtle **initialization feature** exclusive to **Named Volumes**: when you mount a brand-new *empty* named volume onto a container directory that already contains files (e.g., `/var/lib/mysql` or `/usr/share/nginx/html`), Docker automatically **copies the image\'s initial contents into the named volume**. Bind mounts do **NOT** do that—mounting an empty host folder masks (hides!) whatever was inside the image directory!',
      practicalImplementation:
        'Use **named volumes** for all databases and stateful labs; use **bind mounts** inside `~/projects/...` (never `/mnt/c/...`) for hot-reload dev; use **tmpfs** for scratch/secret memory mounts; and pass `--read-only` + `--tmpfs /tmp` when hardening production containers.',
      commands: [
        {
          command: 'docker volume create redis-data && docker volume inspect redis-data',
          description: 'Create and inspect a Docker-managed named volume.',
          explanation: 'Shows exact WSL2 Linux ext4 mountpoint and driver metadata.',
          expectedOutput: '[\n  { "Name": "redis-data", "Driver": "local", "Mountpoint": "/var/lib/docker/volumes/redis-data/_data" }\n]',
        },
        {
          command: 'docker run --rm --mount source=redis-data,target=/data --mount type=bind,source="$(pwd)",target=/backup alpine:3.20 tar -czf /backup/redis-data-backup.tar.gz -C /data .',
          description: 'Back up a named volume into a portable `.tar.gz` archive safely.',
          explanation: 'Canonical backup pattern combining a named volume (`source=redis-data`) and a bind mount (`$(pwd)`).',
          expectedOutput: '(creates ./redis-data-backup.tar.gz cleanly in current directory)',
        },
        {
          command: 'docker run --rm --read-only --tmpfs /tmp:rw,size=32m alpine:3.20 sh -c "echo secret > /tmp/ok && cat /tmp/ok"',
          description: 'Run a hardened read-only container with a writable 32 MB in-memory `tmpfs` mount at `/tmp`.',
          explanation: 'Attackers cannot drop binaries onto the root filesystem while legitimate apps still have scratch space in RAM.',
          expectedOutput: 'secret',
        },
      ],
      configurationExamples: [
        {
          title: 'Docker Mount Comparison (--mount syntax)',
          filename: 'mount-examples.sh',
          language: 'bash',
          code: `# 1. Named Volume (best for DBs & persistent state)
docker run -d --name redis --mount type=volume,src=redis-data,dst=/data redis:7-alpine

# 2. Bind Mount (best for WSL2 dev code & read-only config)
docker run -d --name web --mount type=bind,src="$PWD/nginx.conf",dst=/etc/nginx/conf.d/default.conf,readonly nginx:1.27-alpine

# 3. tmpfs Mount (RAM-only scratch/secrets; vanishes on stop)
docker run --rm --tmpfs /run/secrets:size=16m,mode=0700 alpine:3.20 ls -ld /run/secrets`,
          explanation: 'Explicit `--mount` flags are easier to review in PRs and fail loudly on missing host paths instead of silently creating empty root directories.',
        },
      ],
      commonErrors: [
        {
          error: 'Bind mount appears empty inside container, hiding pre-installed files from the image',
          cause: 'Mounting an empty host directory over an image folder masks its existing contents (only Named Volumes auto-populate on first mount).',
          fix: 'Use a named volume, or populate/mount only the specific subdirectory (`src/`) you are editing.',
        },
        {
          error: 'Sluggish `npm run dev` / `docker build` when using Windows paths (`/mnt/c/...`)',
          cause: 'Cross-OS 9P filesystem bridge introduces massive latency on thousands of small files.',
          fix: 'Move your repo inside Ubuntu WSL2 (`~/projects/...`) and open it with VS Code Remote-WSL (`code .`).',
        },
      ],
      troubleshooting: [
        'Run `docker volume ls -f dangling=true` to locate orphaned volumes no container references anymore.',
        'If a non-root container gets `Permission denied` writing a bind mount, check UID match (`ls -ln`) between host folder owner and container `USER`.',
        'Use `docker system prune` safely (note: it does **NOT** delete named volumes unless you explicitly pass `--volumes`!).',
      ],
      securityBestPractices: [
        'Always append `,readonly` / `:ro` to bind mounts that only supply configs or static code.',
        'Never bind-mount sensitive host paths like `/`, `/etc`, or `/var/run/docker.sock` unless building dedicated trusted infra agents.',
        'Combine `--read-only` root filesystem with scoped `--tmpfs /tmp` for hardened API containers.',
      ],
      awsExamples: {
        title: 'Amazon EBS & EFS Persistent Storage for Containers',
        description: 'On ECS/EKS, single-AZ stateful pods attach EBS (`gp3`) volumes while multi-AZ shared files use Amazon EFS.',
        example: 'EBS CSI driver provides Kubernetes `ReadWriteOnce` PVCs; EFS CSI driver provides `ReadWriteMany`.',
      },
      azureEquivalents: {
        title: 'Azure Managed Disks & Azure Files',
        description: 'AKS mirrors container storage using Azure Disks (`RWO`) and Azure Files (`RWX`).',
        example: 'Maps directly to EBS vs EFS semantics.',
      },
      interviewQuestions: [
        {
          question: 'When do you choose a Named Volume, a Bind Mount, or a `tmpfs` mount?',
          answer: 'Use **Named Volumes** for persistent database/app state managed cleanly by Docker (portable, fastest on Windows/Mac WSL2, auto-populates if empty). Use **Bind Mounts** for local dev hot-reload source trees or injecting specific read-only host config files. Use **`tmpfs`** for volatile high-speed scratch space or sensitive tokens that must stay strictly in RAM and never hit disk.',
        },
        {
          question: 'What happens to a Named Volume when you run `docker rm -f db-container`?',
          answer: 'The named volume and all data inside it survive completely intact! You must explicitly run `docker volume rm <name>` (or `docker rm -v` for anonymous volumes) to delete volume data.',
        },
      ],
      practicalAssignment: {
        title: 'Verify Data Persistence Across Container Replacement',
        objective: 'Prove stateful data survives destroying and upgrading a Redis container.',
        steps: [
          'Start Redis with named volume `day06-redis-data` and append-only persistence (`--appendonly yes`).',
          'Set key `academy=devops`, remove the Redis container completely (`docker rm -f`).',
          'Launch a brand-new Redis container mounting the exact same volume and verify `GET academy` still returns `"devops"`.',
        ],
        deliverable: 'Terminal transcript proving key persisted across full container replacement.',
        estimatedMinutes: 15,
      },
    },
  ],
  lab: {
    id: 'day06-lab',
    dayNumber: 6,
    title: 'Containerize a Persistent Node.js + Redis Web App on WSL2',
    objective: 'On Windows 10/11 + Docker Desktop + Ubuntu WSL2 (16GB RAM), tune `.wslconfig`, create a multi-stage non-root Node.js web app Dockerfile with `.dockerignore` and `HEALTHCHECK`, connect it to Redis over a user-defined bridge network with embedded DNS, persist visit counts in a named volume, verify survival across container destruction, and clean up.',
    environmentNote: '100% free local lab (`FREE_LOCAL`). Store ALL project files inside Ubuntu WSL2 (`~/projects/day06-docker-lab`), NOT `/mnt/c/...`, for peak build and volume performance.',
    prerequisites: [
      'Windows 10/11 (16GB RAM) with WSL2 Ubuntu + VS Code (Remote-WSL extension).',
      'Docker Desktop installed with Settings > Resources > WSL Integration > Ubuntu enabled.',
      '`.wslconfig` created at `%UserProfile%\\.wslconfig` (`memory=6GB`, `processors=4`, `swap=2GB`).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Verify WSL2 RAM Tuning & Docker Engine Integration',
        instruction: 'Confirm Ubuntu WSL2 connects to Docker Desktop and respects your 6GB `.wslconfig` memory ceiling.',
        command: `docker info --format "Server={{.ServerVersion}} | Driver={{.Driver}} | Cgroup={{.CgroupVersion}} | MemBytes={{.MemTotal}}"
free -h`,
        expectedOutput: `Server=27.x.x | Driver=overlay2 | Cgroup=2 | MemBytes=6260580352
               total        used        free
Mem:           5.8Gi       620Mi       4.9Gi`,
        explanation: 'Capping WSL2 to ~6GB leaves plenty of RAM for Windows, VS Code, and browsers on a 16GB machine.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Scaffold the Node.js + Redis Visit Counter App inside WSL2 ext4',
        instruction: 'Create `~/projects/day06-docker-lab` inside the fast Linux filesystem and write `package.json`, `src/server.js`, `Dockerfile`, and `.dockerignore`.',
        command: `mkdir -p ~/projects/day06-docker-lab/src && cd ~/projects/day06-docker-lab

cat <<'EOF' > package.json
{
  "name": "day06-docker-web",
  "version": "1.0.0",
  "private": true,
  "scripts": { "start": "node src/server.js" },
  "dependencies": {
    "express": "^4.21.0",
    "redis": "^4.7.0"
  }
}
EOF

cat <<'EOF' > src/server.js
const express = require('express');
const { createClient } = require('redis');

const app = express();
const PORT = process.env.PORT || 3000;
const REDIS_URL = process.env.REDIS_URL || 'redis://redis:6379';
const client = createClient({ url: REDIS_URL });

client.on('error', (err) => console.error('Redis error:', err.message));

app.get('/health', async (_req, res) => {
  try {
    await client.ping();
    res.status(200).json({ status: 'ok', redis: 'connected' });
  } catch {
    res.status(503).json({ status: 'degraded', redis: 'disconnected' });
  }
});

app.get('/', async (_req, res) => {
  const visits = await client.incr('visits');
  res.json({ message: 'DevOps Academy Day 06 Web App', visits, hostname: require('os').hostname() });
});

async function start() {
  await client.connect();
  const server = app.listen(PORT, '0.0.0.0', () => console.log(\`Listening on 0.0.0.0:\${PORT}\`));
  process.on('SIGTERM', async () => {
    console.log('SIGTERM received: shutting down gracefully...');
    server.close(async () => { await client.quit(); process.exit(0); });
  });
}
start().catch((err) => { console.error(err); process.exit(1); });
EOF

cat <<'EOF' > .dockerignore
node_modules
.git
.env
*.log
Dockerfile*
EOF

cat <<'EOF' > Dockerfile
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node src/ ./src/
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]
EOF
ls -la`,
        expectedOutput: `Dockerfile  .dockerignore  package.json  src`,
        explanation: 'Notice `0.0.0.0` binding, graceful `SIGTERM` handler, `/health` endpoint verifying Redis, multi-stage Alpine build, non-root `USER node`, and JSON exec-form `CMD`.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Build the Production Image & Inspect Non-Root + Size',
        instruction: 'Build the image cleanly and check its final compact size.',
        command: `cd ~/projects/day06-docker-lab
docker build -t day06-web:1.0.0 .
docker images day06-web:1.0.0`,
        expectedOutput: `REPOSITORY   TAG       IMAGE ID       CREATED          SIZE
day06-web    1.0.0     a1b2c3d4e5f6   2 seconds ago    148MB`,
        explanation: 'Using `node:22-alpine` + multi-stage + `--omit=dev` produces a compact ~148 MB image (vs >1.1 GB on full Debian `node:22`!).',
        environment: 'DOCKER',
      },
      {
        stepNumber: 4,
        title: 'Create User-Defined Bridge Network & Persistent Named Volume',
        instruction: 'Provision isolated network `day06-net` and volume `day06-redis-data`.',
        command: `docker network create day06-net
docker volume create day06-redis-data
docker network ls --filter name=day06-net
docker volume ls --filter name=day06-redis-data`,
        expectedOutput: `day06-net        bridge    local
local            day06-redis-data`,
        explanation: 'Separating networking and storage from containers allows safe upgrades without losing data or hardcoding IPs.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 5,
        title: 'Run Redis + Web App & Verify Embedded DNS + Healthcheck',
        instruction: 'Launch Redis (no host port exposed!) with AOF persistence and launch `day06-web` with memory/CPU limits.',
        command: `docker run -d --name redis --network day06-net \\
  --mount type=volume,src=day06-redis-data,dst=/data \\
  --memory="128m" redis:7-alpine redis-server --appendonly yes

docker run -d --name web-app --network day06-net \\
  -p 127.0.0.1:3000:3000 \\
  -e REDIS_URL=redis://redis:6379 \\
  --memory="256m" --cpus="0.5" \\
  day06-web:1.0.0

sleep 6
curl -s http://127.0.0.1:3000/health && echo ""
curl -s http://127.0.0.1:3000/ && echo ""
curl -s http://127.0.0.1:3000/ && echo ""
docker exec web-app id`,
        expectedOutput: `{"status":"ok","redis":"connected"}
{"message":"DevOps Academy Day 06 Web App","visits":1,"hostname":"f8e7d6c5b4a3"}
{"message":"DevOps Academy Day 06 Web App","visits":2,"hostname":"f8e7d6c5b4a3"}
uid=1000(node) gid=1000(node) groups=1000(node)`,
        explanation: 'Notice Redis is completely invisible to your Windows host—only `web-app` reaches it via DNS `redis:6379`! `uid=1000(node)` proves non-root security.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 6,
        title: 'Prove Persistence Across Container Destruction & Graceful SIGTERM',
        instruction: 'Destroy BOTH containers completely, relaunch them against `day06-redis-data`, and prove visits continue at `3`!',
        command: `docker stop web-app && docker logs --tail 5 web-app
docker rm -f web-app redis
docker run -d --name redis --network day06-net --mount type=volume,src=day06-redis-data,dst=/data redis:7-alpine redis-server --appendonly yes
docker run -d --name web-app --network day06-net -p 127.0.0.1:3000:3000 -e REDIS_URL=redis://redis:6379 day06-web:1.0.0
sleep 3
curl -s http://127.0.0.1:3000/ && echo ""`,
        expectedOutput: `SIGTERM received: shutting down gracefully...
{"message":"DevOps Academy Day 06 Web App","visits":3,"hostname":"99a8b7c6d5e4"}`,
        explanation: 'Different container hostname proves a brand-new container booted—yet `visits` resumed at `3` from the named volume, AND logs confirmed clean `SIGTERM` shutdown!',
        environment: 'DOCKER',
      },
      {
        stepNumber: 7,
        title: 'Clean Up Lab Containers, Network, Volume & Inspect Disk Usage',
        instruction: 'Remove temporary containers, network, and volume so WSL2 stays tidy.',
        command: `docker rm -f web-app redis
docker network rm day06-net
docker volume rm day06-redis-data
docker system df`,
        expectedOutput: `web-app
redis
day06-net
day06-redis-data`,
        explanation: 'Keeps your 16GB RAM laptop SSD clean while preserving the cached base image for future labs.',
        environment: 'DOCKER',
      },
    ],
    verificationSteps: [
      { check: 'Image runs as non-root `node` user', command: 'docker run --rm --entrypoint id day06-web:1.0.0', expected: 'uid=1000(node) gid=1000(node)' },
      { check: 'No leftover lab containers running', command: 'docker ps -a --filter name=web-app --filter name=redis -q', expected: '(empty output)' },
      { check: 'WSL2 memory capped cleanly', command: 'docker info --format "{{.MemTotal}}"', expected: '~6260580352 (~6 GB)' },
    ],
    commonFailures: [
      {
        error: 'Docker build or `npm install` fails with TLS/DNS timeout inside WSL2',
        cause: 'Corporate VPN or stale WSL2 `/etc/resolv.conf` breaking DNS inside Docker.',
        fix: 'Restart Docker Desktop, or check DNS with `docker run --rm alpine:3.20 nslookup registry.npmjs.org`.',
      },
      {
        error: '`curl: (56) Recv failure: Connection reset by peer` on localhost:3000',
        cause: 'App bound to `127.0.0.1` inside container instead of `0.0.0.0`.',
        fix: 'Ensure `app.listen(PORT, "0.0.0.0")` is used inside containerized servers.',
      },
    ],
    troubleshooting: [
      'Run `docker inspect web-app --format "{{json .State.Health}}"` to inspect exact `HEALTHCHECK` exit codes and stdout.',
      'Check `docker logs web-app` immediately if `curl` fails.',
      'Ensure you run inside `~/projects/...`, not `/mnt/c/...`, if builds feel unusually slow.',
    ],
    checklist: [
      { id: 'd6-c1', text: 'Configured `.wslconfig` (`memory=6GB`, `processors=4`) on 16GB Windows host' },
      { id: 'd6-c2', text: 'Built multi-stage non-root image with `.dockerignore` and `HEALTHCHECK`' },
      { id: 'd6-c3', text: 'Connected `web-app` to `redis` via user-defined bridge DNS (no hardcoded IP)' },
      { id: 'd6-c4', text: 'Bound host port safely to `127.0.0.1:3000:3000`' },
      { id: 'd6-c5', text: 'Verified `SIGTERM` graceful shutdown log output' },
      { id: 'd6-c6', text: 'Verified Redis visit counter survived `docker rm -f` via named volume' },
      { id: 'd6-c7', text: 'Cleaned up lab containers, network, and volume' },
    ],
    downloadableFiles: [
      {
        filename: '.wslconfig',
        language: 'ini',
        description: 'Recommended WSL2 + Docker Desktop tuning config for 16GB RAM Windows 10/11 laptops.',
        content: `[wsl2]
memory=6GB
processors=4
swap=2GB
localhostForwarding=true

[experimental]
autoMemoryReclaim=gradual
sparseVhd=true`,
      },
      {
        filename: 'Dockerfile',
        language: 'dockerfile',
        description: 'Reusable multi-stage non-root Node.js production Dockerfile.',
        content: `FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=deps --chown=node:node /app/node_modules ./node_modules
COPY --chown=node:node src/ ./src/
COPY --chown=node:node package.json ./
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]`,
      },
    ],
  },
  project: {
    title: 'Containerize a Production-Ready Web Application',
    summary: 'Take a small web application (your own or the provided Express + Redis service), containerize it with an optimized multi-stage non-root Dockerfile, enforce `.dockerignore` hygiene, connect backing storage via a named volume over a user-defined bridge network, and document reproducible run/verify/cleanup steps.',
    estimatedMinutes: 75,
    deliverables: [
      'Git repo with `src/`, `package.json`, optimized `Dockerfile`, `.dockerignore`, and `run.sh` / `cleanup.sh`.',
      'Layer cache proof showing rebuild time drops dramatically when only `src/` changes.',
      'Proof of non-root user (`id`), healthy `HEALTHCHECK`, `SIGTERM` handling, and named volume persistence.',
      'Size comparison table (single-stage root vs multi-stage Alpine non-root).',
    ],
    repositoryStructure: `docker-day06-webapp/
├── README.md
├── .dockerignore
├── Dockerfile
├── package.json
├── src/
│   └── server.js
└── scripts/
    ├── run.sh
    ├── verify.sh
    └── cleanup.sh`,
    instructions: [
      'Create the repository inside Ubuntu WSL2 (`~/projects/docker-day06-webapp`).',
      'Add a strict `.dockerignore` excluding `node_modules`, `.git`, `.env`, and `*.pem`.',
      'Write a multi-stage Dockerfile running as `USER node` with `HEALTHCHECK`, `EXPOSE`, and JSON exec-form `CMD`.',
      'Expose a `/health` endpoint verifying backing dependencies and a `SIGTERM` handler closing connections cleanly.',
      'Script `run.sh` deploying `redis` + `web-app` on a user-defined bridge with a named volume, `verify.sh` testing persistence across container destruction, and `cleanup.sh` removing everything cleanly.',
    ],
    starterFiles: [
      {
        filename: 'scripts/verify.sh',
        language: 'bash',
        description: 'Automated verification checking non-root UID, health status, and volume persistence.',
        content: `#!/bin/bash
set -euo pipefail
echo "1) Checking non-root UID..."
docker exec web-app id
echo "2) Checking Docker HEALTHCHECK status..."
docker inspect web-app --format "{{.State.Health.Status}}"
echo "3) Checking HTTP health..."
curl -sf http://127.0.0.1:3000/health && echo ""
echo "4) Recording visit before restart..."
curl -sf http://127.0.0.1:3000/ && echo ""
echo "All checks complete."`,
      },
    ],
    evaluationCriteria: [
      'Multi-stage image size under 180 MB (Node Alpine).',
      'Runs as non-root UID (`uid != 0`).',
      'Cache hit confirmed for dependency layer on source-only edit.',
      'Zero host ports published for Redis; web port bound to `127.0.0.1`.',
      'Data survives full `docker rm -f` of both app and database containers.',
    ],
  },
  assessment: {
    dayNumber: 6,
    passingScore: 75,
    mcqs: [
      { id: 'd6-m01', topic: 'VMs vs Containers', question: 'What is the fundamental architectural difference between a Virtual Machine and a Docker container?', options: ['Containers run their own separate Linux kernel', 'Containers share the host OS kernel while isolating processes via namespaces and cgroups', 'VMs cannot run Linux', 'Containers require dedicated hardware GPUs'], correctIndex: 1, explanation: 'Sharing the host kernel makes containers megabytes in size and sub-second to launch.' },
      { id: 'd6-m02', topic: 'Docker Architecture', question: 'Which low-level OCI runtime actually creates Linux namespaces and cgroups and then exits once the container process starts?', options: ['docker CLI', 'dockerd', 'runc', 'Compose'], correctIndex: 2, explanation: '`runc` sets up namespaces/cgroups, execs the container PID 1, and exits leaving `containerd-shim` as parent.' },
      { id: 'd6-m03', topic: 'Docker Architecture', question: 'Which process stays alive per container so restarting `dockerd` does not kill running containers?', options: ['containerd-shim', 'docker-proxy', 'kubectl', 'systemd-udevd'], correctIndex: 0, explanation: '`containerd-shim` becomes the parent of the container process and manages stdio/exit codes.' },
      { id: 'd6-m04', topic: 'Linux Kernel', question: 'Which Linux kernel feature limits how much CPU and RAM a container can consume?', options: ['Namespaces', 'cgroups (Control Groups)', 'iptables', 'DNS'], correctIndex: 1, explanation: 'Namespaces control *visibility*; cgroups meter and cap *resource usage* (CPU, memory, PIDs, I/O).' },
      { id: 'd6-m05', topic: 'Images & Layers', question: 'How does Docker `overlay2` handle a container editing a file from a read-only image layer?', options: ['It modifies the base image globally for all containers', 'Copy-on-Write (CoW) copies the file into the thin writable container layer', 'It crashes with EROFS', 'It uploads a new layer to Docker Hub'], correctIndex: 1, explanation: 'CoW leaves shared immutable image layers intact while writing changes to `upperdir`.' },
      { id: 'd6-m06', topic: 'Security', question: 'If a Dockerfile does `COPY .env .` in layer 3 and `RUN rm .env` in layer 4, is `.env` safe?', options: ['Yes, rm erases all layers', 'No, `.env` remains permanently stored inside layer 3\'s tarball', 'Yes, Docker Hub strips .env automatically', 'Only on Alpine images'], correctIndex: 1, explanation: 'Image layers are immutable; deleting files later only hides them with a whiteout marker.' },
      { id: 'd6-m07', topic: 'Lifecycle', question: 'What does container exit code `137` most commonly indicate?', options: ['Clean exit', 'Missing Dockerfile', 'SIGKILL (128+9), often from the OOM Killer or `docker kill`', 'Invalid YAML syntax'], correctIndex: 2, explanation: 'Exit code `137 = 128 + 9` signals abrupt termination via SIGKILL.' },
      { id: 'd6-m08', topic: 'Lifecycle', question: 'What is the difference between `docker stop` and `docker kill`?', options: ['They send identical signals', '`docker stop` sends SIGTERM (graceful wait) then SIGKILL; `docker kill` sends SIGKILL immediately', '`docker kill` removes the container image', '`docker stop` deletes named volumes'], correctIndex: 1, explanation: '`docker stop` lets apps close DB pools and flush logs before escalating after 10 seconds.' },
      { id: 'd6-m09', topic: 'Dockerfile', question: 'Why should `COPY package*.json ./` and `RUN npm ci` appear BEFORE `COPY src/ ./src/`?', options: ['Alphabetical order is enforced', 'To maximize layer cache reuse when only source code changes', 'Otherwise Node cannot find index.js', 'To shrink the kernel'], correctIndex: 1, explanation: 'Any change invalidates all subsequent layers; putting rarely-changed dependencies first saves huge CI time.' },
      { id: 'd6-m10', topic: 'Dockerfile', question: 'What is the primary benefit of a **multi-stage** Dockerfile?', options: ['It runs two containers automatically', 'It strips build-time compilers/devDependencies out of the final runtime image, shrinking size and CVEs', 'It replaces Docker Compose', 'It enables host networking'], correctIndex: 1, explanation: 'Only compiled artifacts are copied into the clean slim runtime stage.' },
      { id: 'd6-m11', topic: 'Dockerfile', question: 'Why is JSON exec form `CMD ["node", "server.js"]` preferred over shell form `CMD node server.js`?', options: ['Shell form cannot use Node.js', 'Exec form runs the app directly as PID 1 so it receives SIGTERM cleanly', 'Exec form automatically adds TLS', 'Shell form forbids port 3000'], correctIndex: 1, explanation: 'Shell form wraps the command in `/bin/sh -c`, which blocks signal delivery and breaks graceful shutdowns.' },
      { id: 'd6-m12', topic: 'Dockerfile', question: 'Does `EXPOSE 3000` inside a Dockerfile automatically publish port 3000 on your Windows/Linux host?', options: ['Yes, always', 'No, it is documentation/metadata; you still need `-p 3000:3000` at runtime', 'Only on Ubuntu', 'Only with root user'], correctIndex: 1, explanation: 'Host publishing strictly requires `-p` (or `-P`).' },
      { id: 'd6-m13', topic: 'Networking', question: 'Which Docker network driver provides automatic DNS resolution by container name (`127.0.0.11`)?', options: ['Default `bridge` (`docker0`)', 'User-defined bridge network', 'none', 'macvlan only'], correctIndex: 1, explanation: 'User-defined bridge networks embed Docker\'s DNS resolver at `127.0.0.11`.' },
      { id: 'd6-m14', topic: 'Networking', question: 'Inside container A, what does `localhost` (`127.0.0.1`) refer to?', options: ['Your Windows laptop', 'All sibling containers on the bridge', 'Container A itself only', 'Docker Hub'], correctIndex: 2, explanation: 'Every container owns an isolated loopback interface inside its network namespace.' },
      { id: 'd6-m15', topic: 'Networking', question: 'Which flag isolates a batch-processing container completely with ZERO external network access?', options: ['--network host', '--network none', '--network bridge', '--expose 0'], correctIndex: 1, explanation: '`--network none` leaves only the internal loopback interface.' },
      { id: 'd6-m16', topic: 'Volumes', question: 'Which mount type is Docker-managed and best suited for persisting PostgreSQL or Redis data across container upgrades?', options: ['tmpfs', 'Named Volume', 'Ephemeral writable layer', 'Read-only bind mount'], correctIndex: 1, explanation: 'Named volumes survive `docker rm` cleanly and deliver optimal WSL2 ext4 I/O.' },
      { id: 'd6-m17', topic: 'Volumes', question: 'Where are `tmpfs` mount contents stored?', options: ['Inside the Docker image', 'In host RAM only (never persisted to disk)', 'In S3 automatically', 'In `/var/lib/docker/volumes`'], correctIndex: 1, explanation: '`tmpfs` is volatile memory storage ideal for scratch files and sensitive tokens.' },
      { id: 'd6-m18', topic: 'WSL2 Tuning', question: 'Where do you place `.wslconfig` to cap Docker Desktop + WSL2 RAM at 6GB on a 16GB Windows laptop?', options: ['Inside `/etc/wsl.conf` on Ubuntu', 'At `%UserProfile%\\.wslconfig` on Windows', 'Inside every Dockerfile', 'Inside `~/.ssh/config`'], correctIndex: 1, explanation: '`.wslconfig` lives in the Windows user profile directory and configures global WSL2 VM limits.' },
      { id: 'd6-m19', topic: 'WSL2 Performance', question: 'Where should you store project repos when developing with Docker Desktop + Ubuntu WSL2 for fastest builds and bind mounts?', options: ['`C:\\Users\\You\\Desktop` (`/mnt/c/...`)', 'Inside the Linux WSL2 filesystem (`~/projects/...`)', 'Inside OneDrive', 'Inside `C:\\Windows\\Temp`'], correctIndex: 1, explanation: 'Linux ext4 avoids the slow cross-OS 9P filesystem bridge.' },
      { id: 'd6-m20', topic: 'Cleanup', question: 'Does running `docker system prune` (without extra flags) delete named volumes containing database data?', options: ['Yes, always', 'No—you must explicitly pass `--volumes` for prune to touch volumes', 'It deletes bind mounts too', 'It uninstalls Docker Desktop'], correctIndex: 1, explanation: 'Docker protects persistent volumes by default during `system prune`.' },
    ],
    technicalQuestions: [
      { id: 'd6-t01', topic: 'Architecture', question: 'Trace the exact chain of components invoked when you run `docker run nginx`.', modelAnswer: '1) `docker` CLI sends REST API call over `/var/run/docker.sock` to `dockerd`. 2) `dockerd` calls `containerd` over gRPC. 3) `containerd` pulls/unpacks OCI image layers and starts `containerd-shim`. 4) `shim` invokes `runc` (OCI runtime). 5) `runc` creates Linux namespaces + cgroups v2, executes `nginx` as PID 1, and exits. 6) `containerd-shim` remains alive to monitor stdio/exit status.', keyPoints: ['CLI -> dockerd -> containerd -> shim -> runc -> kernel', 'runc exits after spawn'] },
      { id: 'd6-t02', topic: 'Kernel Isolation', question: 'Distinguish Linux namespaces from cgroups with concrete examples.', modelAnswer: 'Namespaces control what a process can *see*: `pid` (own process tree), `net` (own IP/ports), `mnt` (own rootfs), `uts` (hostname), `ipc`, `user`. Cgroups control how much a process can *use*: memory ceilings (`--memory`), CPU quotas (`--cpus`), block I/O, and max PIDs (`--pids-limit`).', keyPoints: ['Namespaces = visibility isolation', 'cgroups = resource limits'] },
      { id: 'd6-t03', topic: 'Images', question: 'Explain Copy-on-Write (CoW) in Docker `overlay2` and why ephemeral layers are unsafe for databases.', modelAnswer: 'Image layers are immutable (`lowerdir`). A container adds one writable `upperdir`. Editing an existing image file copies it up into `upperdir` before modifying, leaving shared base layers untouched. Databases suffer slower CoW write amplification AND lose all data permanently when `docker rm` deletes `upperdir`.', keyPoints: ['Read-only shared lowerdir', 'Writable upperdir lost on rm'] },
      { id: 'd6-t04', topic: 'Dockerfile', question: 'List 5 practices that make a Dockerfile production-grade.', modelAnswer: '1) Pin minimal base tags (`node:22-alpine`), never `:latest`. 2) Use multi-stage builds to strip compilers/devDeps. 3) Order layers from least- to most-changed for cache hits. 4) Drop to a non-root `USER`. 5) Pair with a strict `.dockerignore`, JSON exec-form `CMD`, and `HEALTHCHECK`.', keyPoints: ['Multi-stage', 'Non-root', 'Layer caching', '.dockerignore', 'Exec-form CMD'] },
      { id: 'd6-t05', topic: 'Networking', question: 'Why is a user-defined bridge always preferred over the default `bridge` (`docker0`)?', modelAnswer: 'User-defined bridges include embedded DNS (`127.0.0.11`) resolving container names automatically, isolate separate app stacks cleanly, allow hot connecting/disconnecting running containers, and avoid legacy deprecated `--link` flags.', keyPoints: ['Embedded DNS 127.0.0.11', 'Isolation', 'Dynamic connect/disconnect'] },
      { id: 'd6-t06', topic: 'Storage', question: 'Compare Named Volumes, Bind Mounts, and `tmpfs` mounts across lifecycle and best use case.', modelAnswer: 'Named volumes are Docker-managed, survive `docker rm`, auto-populate if empty, and excel for DBs/persistent data. Bind mounts map arbitrary host paths (best for live-reload dev inside WSL2 ext4 or read-only config injection) and mask image folders if empty. `tmpfs` lives solely in RAM, never touches disk, and clears on stop (secrets/scratch).', keyPoints: ['Persistence', 'Auto-population rule', 'RAM vs disk'] },
      { id: 'd6-t07', topic: 'Signals', question: 'Why does a container sometimes take 10 full seconds to stop and end with exit code `137`?', modelAnswer: 'Either the Dockerfile used shell-form `CMD` (wrapping PID 1 in `/bin/sh -c` which swallows `SIGTERM`), or the app has no `SIGTERM` handler / ignored it—causing Docker to wait out its 10s grace period and escalate to `SIGKILL` (`128+9 = 137`).', keyPoints: ['Exec-form CMD', 'SIGTERM handler', '10s grace -> SIGKILL'] },
      { id: 'd6-t08', topic: 'Security', question: 'Why is adding a user to the Linux `docker` group considered root-equivalent?', modelAnswer: 'Any user who can talk to `/var/run/docker.sock` can execute `docker run -v /:/host alpine chroot /host sh`, gaining instant unrestricted root read/write access to the entire host OS filesystem.', keyPoints: ['Host `/` bind mount escalation', 'Protect docker.sock'] },
      { id: 'd6-t09', topic: 'Port Binding', question: 'What is the security difference between `-p 5432:5432` and `-p 127.0.0.1:5432:5432`?', modelAnswer: '`-p 5432:5432` binds `0.0.0.0:5432`, exposing the database port on every network interface (including Wi-Fi/LAN and potentially bypassing Linux `ufw`). `-p 127.0.0.1:5432:5432` restricts access strictly to local processes on the machine itself.', keyPoints: ['0.0.0.0 vs loopback', 'ufw bypass note on Linux'] },
      { id: 'd6-t10', topic: 'WSL2', question: 'Explain why `.wslconfig` tuning matters on a 16GB Windows laptop running Docker Desktop.', modelAnswer: 'Without `.wslconfig`, WSL2\'s Hyper-V VM (`vmmemWSL`) can claim half or more of host RAM and hold onto page cache aggressively, causing browser/VS Code swapping. Setting `memory=6GB`, `processors=4`, `swap=2GB`, and `autoMemoryReclaim=gradual` keeps the host snappy while giving Docker ample headroom.', keyPoints: ['Prevents vmmemWSL bloat', 'Balances Windows + WSL2'] },
    ],
    commandTasks: [
      { id: 'd6-cmd01', topic: 'Build', prompt: 'Build a Docker image tagged `myapp:1.0` from the Dockerfile in the current directory.', expectedCommand: 'docker build -t myapp:1.0 .', acceptedPatterns: ['docker build -t myapp:1.0 .', 'docker image build -t myapp:1.0 .'], explanation: '`-t` assigns name:tag; `.` sets build context to current directory.', hint: 'Use `docker build -t <name>:<tag> .`' },
      { id: 'd6-cmd02', topic: 'Network', prompt: 'Create a user-defined bridge network named `app-net`.', expectedCommand: 'docker network create app-net', acceptedPatterns: ['docker network create app-net', 'docker network create --driver bridge app-net'], explanation: 'Enables automatic container-name DNS resolution on `app-net`.', hint: 'Use `docker network create`.' },
      { id: 'd6-cmd03', topic: 'Exec', prompt: 'Open an interactive `sh` shell inside running container `web-app`.', expectedCommand: 'docker exec -it web-app sh', acceptedPatterns: ['docker exec -it web-app sh', 'docker exec -i -t web-app sh', 'docker exec -it web-app /bin/sh'], explanation: '`-it` attaches interactive stdin and pseudo-TTY inside the container namespaces.', hint: 'Combine `docker exec -it` with container name and `sh`.' },
      { id: 'd6-cmd04', topic: 'Logs', prompt: 'Follow live logs and show the last 50 lines for container `web-app`.', expectedCommand: 'docker logs -f --tail 50 web-app', acceptedPatterns: ['docker logs -f --tail 50 web-app', 'docker logs --tail 50 -f web-app', 'docker logs -fn 50 web-app'], explanation: 'Streams stdout/stderr without dumping thousands of old lines.', hint: 'Combine `-f` and `--tail 50`.' },
      { id: 'd6-cmd05', topic: 'Cleanup Audit', prompt: 'Display disk space consumed by Docker images, containers, local volumes, and build cache.', expectedCommand: 'docker system df', acceptedPatterns: ['docker system df'], explanation: 'Identifies reclaimable gigabytes before running targeted prune commands.', hint: 'Use `docker system` with `df`.' },
    ],
    troubleshootingQuestions: [
      { id: 'd6-tr01', topic: 'Networking', symptom: 'Node.js container logs `connect ECONNREFUSED 127.0.0.1:6379` while Redis container is healthy and running.', question: 'What is wrong and how do you fix it?', rootCause: 'App connected to `localhost` (its own namespace) instead of the Redis container name on a user-defined bridge.', resolutionSteps: ['Create/attach both containers to a shared user-defined bridge (`docker network create app-net`).', 'Set `REDIS_URL=redis://redis:6379` matching Redis\'s container name.', 'Verify with `docker exec web-app nslookup redis`.'] },
      { id: 'd6-tr02', topic: 'OOM Kill', symptom: 'A Java/Node worker container dies suddenly under load with `Exited (137)`.', question: 'How do you confirm whether it was OOM-killed and fix it?', rootCause: 'Process exceeded its cgroup `--memory` limit (or WSL2 RAM ceiling), triggering the Linux OOM Killer.', resolutionSteps: ['Run `docker inspect <name> --format "{{.State.OOMKilled}}"` (returns `true`).', 'Monitor usage via `docker stats` and inspect heap leaks.', 'Right-size container memory cap and set runtime heap flag (e.g., `NODE_OPTIONS=--max-old-space-size=...`).'] },
      { id: 'd6-tr03', topic: 'Port Forwarding', symptom: 'Container runs cleanly on `-p 3000:3000`, yet `curl http://localhost:3000` returns `Connection reset by peer`.', question: 'Why is the host unable to reach a running server inside the container?', rootCause: 'App bound to loopback `127.0.0.1:3000` inside the container instead of `0.0.0.0:3000`.', resolutionSteps: ['Check `docker exec <name> netstat -tulpn` or app startup log.', 'Update bind host from `127.0.0.1` to `0.0.0.0`.', 'Rebuild and re-test `curl http://127.0.0.1:3000`.'] },
      { id: 'd6-tr04', topic: 'Build Performance', symptom: 'Every tiny 1-line edit in `src/server.js` causes `docker build` to spend 90 seconds re-downloading npm packages.', question: 'What Dockerfile anti-pattern broke caching?', rootCause: '`COPY . .` was placed *before* `RUN npm ci`, invalidating the dependency layer on every code change.', resolutionSteps: ['Split into `COPY package.json package-lock.json ./` -> `RUN npm ci --omit=dev` -> `COPY src/ ./src/`.', 'Add `node_modules` to `.dockerignore`.', 'Rebuild twice and verify `CACHED` appears on `npm ci`.'] },
      { id: 'd6-tr05', topic: 'Permissions', symptom: 'Hardened non-root container (`USER node`) crashes immediately with `EACCES: permission denied` writing `/app/logs/app.log`.', question: 'Why did it fail and what is the idiomatic container fix?', rootCause: 'Directory was owned by `root:root` from Dockerfile `COPY` or an unowned host mount—AND containers should log to stdout/stderr instead of local files anyway.', resolutionSteps: ['Write structured JSON logs directly to `stdout`/`stderr` (read via `docker logs`).', 'If a writable directory is truly needed, use `COPY --chown=node:node` or a properly owned volume/tmpfs.'] },
    ],
    realWorldScenarios: [
      { id: 'd6-sc01', topic: 'Image Optimization & Security', title: '1.4 GB Image Failing Security Scan with 42 High CVEs', scenario: 'A team\'s CI pipeline builds a Node.js API using `FROM node:22`, copies the whole repo including `.git` and `.env`, installs all devDependencies, and runs as `root`. Image size is 1.4 GB and Trivy flags 42 High CVEs in Debian OS tools.', question: 'Outline the refactoring plan to shrink size >85% and eliminate root + secret leaks.', modelSolution: '1) Add strict `.dockerignore` blocking `.git`, `.env`, `node_modules`, and keys. 2) Rotate any secret previously baked into `.env` layers! 3) Switch to a two-stage build based on `node:22-alpine` (or Distroless) running `npm ci --omit=dev` in `deps` and copying only runtime deps + `src/` into `runtime`. 4) Set `USER node`, exec-form `CMD`, and `HEALTHCHECK`. 5) Re-scan with Trivy and add CI gating.', tradeoffs: ['Alpine uses `musl` libc instead of `glibc`, which occasionally requires testing native C/C++ Node addons (`bcrypt`, `sharp`)—use `-slim` Debian if incompatible.'] },
      { id: 'd6-sc02', topic: 'State Loss Incident', title: 'Database Reset to Empty After Routine Container Upgrade', scenario: 'An intern upgraded a production PostgreSQL container from `postgres:15` to `postgres:16` by running `docker rm -f pg && docker run -d --name pg postgres:16`. Every single customer record vanished.', question: 'Explain why data vanished and how to architect upgrades safely.', modelSolution: 'PostgreSQL wrote `/var/lib/postgresql/data` into the container\'s ephemeral writable layer (`upperdir`), which `docker rm -f` destroyed permanently. Always attach a **Named Volume** (or managed cloud DB like RDS / Azure DB for PostgreSQL), automate scheduled backups (`pg_dump` to S3/Blob with restore testing!), and note major PostgreSQL version jumps (15->16) require `pg_upgrade` or logical dump/restore rather than blindly swapping images on the same data directory.', tradeoffs: ['Managed cloud databases cost more than self-hosted Docker Postgres, yet eliminate catastrophic data-loss risk and backup toil.'] },
      { id: 'd6-sc03', topic: 'WSL2 Developer Experience', title: 'Slow Builds & Laptop Freezing on 16GB Windows Dev Team', scenario: 'Five developers on 16GB RAM Windows laptops report `docker build` takes 8 minutes and Chrome/VS Code freeze constantly while running Docker Desktop.', question: 'What two immediate WSL2 fixes dramatically resolve both issues?', modelSolution: '1) Move Git repos from Windows NTFS (`/mnt/c/Users/...`) directly into the native Ubuntu WSL2 filesystem (`~/projects/...`) and open with VS Code Remote-WSL—eliminating the slow 9P cross-OS bridge (builds drop from 8 min to seconds). 2) Add `%UserProfile%\\.wslconfig` capping `memory=6GB`, `processors=4`, `swap=2GB`, and `autoMemoryReclaim=gradual`, followed by `wsl --shutdown`—preventing `vmmemWSL` from starving Windows. Also schedule `docker system df` / cache pruning.', tradeoffs: ['WSL2 caps limit huge concurrent container stacks locally, encouraging lean Compose profiles or ephemeral remote devboxes when needed.'] },
    ],
    miniProject: {
      title: 'Harden & Benchmark a Multi-Stage Container Image',
      prompt: 'Build two images of the same Node.js app—one naive single-stage `node:22` root image and one hardened multi-stage `node:22-alpine` non-root image—and document size, rebuild speed, UID, and healthcheck differences.',
      requirements: [
        'Keep code in Ubuntu WSL2 (`~/projects/...`).',
        'Include `.dockerignore` and verify zero `.env`/`.git` files exist inside the final image.',
        'Measure `docker images` size and timed source-only rebuild latency for both versions.',
        'Verify non-root `USER`, `HEALTHCHECK=healthy`, and clean `SIGTERM` shutdown.',
      ],
      acceptanceCriteria: [
        'Multi-stage image is at least 70% smaller than naive image.',
        'Cached source-only rebuild finishes in <3 seconds.',
        'All test containers removed cleanly afterward.',
      ],
      estimatedMinutes: 30,
    },
  },
  interviews: [
    {
      id: 'd6-i01', dayNumber: 6, category: 'Beginner', topic: 'VMs vs Containers',
      question: 'How would you explain the difference between a Virtual Machine and a Docker container to a junior developer?',
      modelAnswer: 'A VM emulates hardware via a hypervisor and boots a complete guest OS kernel—strongest isolation, but heavy (GBs) and slow to start (tens of seconds). A container shares the host Linux kernel directly and uses namespaces (isolation) + cgroups (limits) to behave like an isolated box—lightweight (MBs) and starts in milliseconds.',
      keyTerms: ['Hypervisor', 'Shared Kernel', 'Namespaces', 'cgroups'],
      followUpQuestion: 'Does sharing the host kernel have any security tradeoff?',
      followUpAnswer: 'Yes—a kernel vulnerability can affect containers on the same host, so teams run containers as non-root, drop capabilities, keep host kernels patched, and isolate untrusted workloads with Firecracker/Kata microVMs or VMs.',
    },
    {
      id: 'd6-i02', dayNumber: 6, category: 'Intermediate', topic: 'Dockerfile Caching & Multi-Stage',
      question: 'Why are multi-stage builds and proper instruction ordering critical in Dockerfiles?',
      modelAnswer: 'Docker caches layers top-to-bottom; any modified instruction/file invalidates every layer below it. Copying dependency manifests (`package*.json`) and running `npm ci` before `COPY src/ .` preserves heavy dependency caches on source edits. Multi-stage builds keep compilers/devDependencies in a throwaway builder stage so the shipped runtime image is 70–95% smaller with far fewer CVEs.',
      keyTerms: ['Layer Cache', 'Multi-Stage', 'Attack Surface', 'COPY Order'],
      followUpQuestion: 'Why isn\'t `RUN rm .env` enough if `.env` was included in an earlier `COPY . .`?',
      followUpAnswer: 'Because UnionFS layers are immutable. `rm` only adds a whiteout marker in a newer layer—the original `.env` stays readable inside the older layer tarball. Always exclude secrets with `.dockerignore` or BuildKit `--mount=type=secret`.',
    },
    {
      id: 'd6-i03', dayNumber: 6, category: 'Advanced', topic: 'Docker Runtime Internals',
      question: 'Explain the relationship between `dockerd`, `containerd`, `containerd-shim`, and `runc`.',
      modelAnswer: '`dockerd` exposes the high-level Docker REST API (builds, volumes, networks). It delegates container lifecycle via gRPC to `containerd`, which pulls OCI images and starts one lightweight `containerd-shim` per container. The shim invokes `runc` (OCI runtime) to configure Linux namespaces and cgroups and launch PID 1. `runc` then exits immediately while `containerd-shim` stays alive to capture stdio and exit codes—allowing `dockerd` restarts without killing running containers.',
      keyTerms: ['dockerd', 'containerd', 'containerd-shim', 'runc', 'OCI'],
      followUpQuestion: 'Which component does Kubernetes talk to directly without needing `dockerd`?',
      followUpAnswer: 'Kubernetes kubelet talks directly to `containerd` (or CRI-O) through the Container Runtime Interface (CRI).',
    },
    {
      id: 'd6-i04', dayNumber: 6, category: 'Scenario', topic: 'Networking & Volumes',
      question: 'You need to run a web API and PostgreSQL locally with Docker—how do you wire networking and storage cleanly?',
      modelAnswer: 'Create a user-defined bridge network (`docker network create app-net`) so the API discovers Postgres by DNS name (`postgres:5432`) without hardcoding IPs or publishing port `5432` globally (if local DB GUI access is desired, bind strictly `-p 127.0.0.1:5432:5432`). Attach a Named Volume (`--mount type=volume,src=pgdata,dst=/var/lib/postgresql/data`) so database files survive container replacement.',
      keyTerms: ['User-Defined Bridge', 'Embedded DNS', 'Named Volume', 'Loopback Bind'],
      followUpQuestion: 'Why use a named volume instead of a bind mount to `/mnt/c/...` on Windows WSL2?',
      followUpAnswer: 'WSL2 ext4 named volumes avoid the slow cross-OS 9P filesystem translation, prevent NTFS permission mismatches that break PostgreSQL startup, and keep DB files portable and isolated.',
    },
    {
      id: 'd6-i05', dayNumber: 6, category: 'Troubleshooting', topic: 'Container Exits Immediately',
      question: 'A container you launch exits in less than a second. Walk through how you diagnose and fix it.',
      modelAnswer: '1) Run `docker ps -a` to read the exact Exit Code (`0` = PID 1 finished normally with no foreground process; `1` = app crash; `127` = missing binary; `137` = OOM/SIGKILL). 2) Run `docker logs <name>` to read startup exceptions. 3) Run `docker inspect <name> --format "{{json .State}}"` to check `OOMKilled` and `Error`. 4) Override entrypoint temporarily (`docker run --rm -it --entrypoint sh <image>`) to inspect files/PATH/permissions manually.',
      keyTerms: ['docker ps -a', 'Exit Code', 'docker logs', '--entrypoint sh'],
      followUpQuestion: 'Why does `docker run nginx` stay alive while `docker run ubuntu` exits with code 0 immediately?',
      followUpAnswer: 'A container lives only while its PID 1 process runs. The official Nginx image runs `nginx -g "daemon off;"` in the foreground, whereas Ubuntu\'s default `bash` exits immediately when no interactive TTY (`-it`) is attached.',
    },
    {
      id: 'd6-i06', dayNumber: 6, category: 'Command', topic: 'Graceful Stops & Live Stats',
      question: 'Which commands check why a container stopped, verify its live CPU/RAM usage, and safely reclaim unused disk space without deleting database volumes?',
      modelAnswer: '`docker inspect <id> --format "Exit={{.State.ExitCode}} OOM={{.State.OOMKilled}}"` diagnoses termination. `docker stats` (or `--no-stream`) displays real-time CPU, RAM, and I/O. `docker system df` previews disk usage, and `docker system prune` reclaims stopped containers, dangling images, and unused networks while preserving named volumes unless `--volumes` is explicitly passed.',
      keyTerms: ['docker inspect', 'docker stats', 'docker system df', 'docker system prune'],
      followUpQuestion: 'How do you inspect disk usage inside a single running container\'s writable layer?',
      followUpAnswer: 'Run `docker ps -s` (adds `SIZE` showing writable layer size + virtual image size) or `docker diff <name>` to list modified/added files.',
    },
    {
      id: 'd6-i07', dayNumber: 6, category: 'Incident', topic: 'OOM CrashLoop & Signal Handling',
      question: 'In production, your containerized API drops active customer HTTP requests on every rolling deploy AND periodically restarts with exit code `137`. What two root causes do you fix?',
      modelAnswer: '1) **Dropped requests on deploy**: Likely shell-form `CMD` swallowing `SIGTERM` or missing graceful shutdown hook. Switch to JSON exec-form `CMD ["node", "server.js"]`, catch `SIGTERM` to stop accepting new connections, drain in-flight requests, close DB pools, and exit `0`. 2) **Periodic exit `137`**: Check `OOMKilled=true` via inspect/events—container exceeded its cgroup memory limit. Profile memory leaks, set runtime heap limits below the container cap, and right-size limits with alerting.',
      keyTerms: ['SIGTERM', 'Exec Form CMD', 'Exit 137', 'OOMKilled', 'Graceful Drain'],
      followUpQuestion: 'What happens if the app takes 25 seconds to drain requests while Docker\'s default stop timeout is 10 seconds?',
      followUpAnswer: 'Docker kills it with `SIGKILL` at 10s. Pass `--stop-timeout 30` (or `stop_grace_period: 30s` in Compose / `terminationGracePeriodSeconds` in Kubernetes) matching your drain SLA.',
    },
  ],
  resources: [
    { title: 'Docker Overview & Engine Architecture', type: 'Official Docs', url: 'https://docs.docker.com/get-started/docker-overview/', description: 'Official architectural overview of Docker daemon, client, images, containers, and registries.', technology: 'Docker' },
    { title: 'Dockerfile Best Practices', type: 'Official Docs', url: 'https://docs.docker.com/build/building/best-practices/', description: 'Authoritative guide on multi-stage builds, layer caching, .dockerignore, and security.', technology: 'Docker' },
    { title: 'Docker Networking Overview', type: 'Official Docs', url: 'https://docs.docker.com/engine/network/', description: 'Official documentation covering bridge, host, none, overlay, and embedded DNS.', technology: 'Docker' },
    { title: 'Docker Storage: Volumes, Bind Mounts & tmpfs', type: 'Official Docs', url: 'https://docs.docker.com/engine/storage/', description: 'Complete guide comparing persistent named volumes, bind mounts, and RAM-only tmpfs.', technology: 'Docker' },
    { title: 'Docker Desktop WSL2 Backend Guide', type: 'Official Docs', url: 'https://docs.docker.com/desktop/features/wsl/', description: 'Official setup and performance best practices for Docker Desktop with WSL2 on Windows 10/11.', technology: 'Docker' },
    { title: 'WSL2 .wslconfig Advanced Settings', type: 'Official Docs', url: 'https://learn.microsoft.com/en-us/windows/wsl/wsl-config', description: 'Microsoft Learn reference for capping WSL2 memory, processors, swap, and memory reclamation.', technology: 'Linux' },
  ],
};
