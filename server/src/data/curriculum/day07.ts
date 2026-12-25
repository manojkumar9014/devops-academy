import type { DayCurriculum } from '../../../../shared/types.js';

export const day07: DayCurriculum = {
  dayNumber: 7,
  slug: 'advanced-docker',
  title: 'Advanced Docker & Container Supply Chain',
  subtitle: 'Multi-stage builds, Docker Compose, ECR/ACR registries, immutable tagging, optimization, and container security',
  phase: 'Phase 3: Containerization & Orchestration',
  estimatedHours: 6,
  difficulty: 'Intermediate',
  skills: ['Docker', 'AWS', 'Azure', 'DevSecOps', 'Networking', 'Linux', 'CI/CD'],
  overview:
    'Moving containers from "it runs on my laptop" to production requires small, reproducible, secure, and well-versioned images. On Day 7 you will master multi-stage Dockerfiles, BuildKit layer caching, multi-container orchestration with Docker Compose, persistent storage and environment configuration, registry workflows across Docker Hub, AWS ECR, and Azure ACR, immutable tagging strategies, and container hardening practices including non-root execution, read-only filesystems, distroless images, build-time secrets, and vulnerability scanning.',
  objectives: [
    'Design multi-stage Dockerfiles with .dockerignore and BuildKit cache mounts to cut image size by 70–90%.',
    'Orchestrate a multi-container stack (frontend, API, PostgreSQL, Redis) using Docker Compose with healthchecks, networks, environment variables, and named volumes.',
    'Authenticate to, push images to, and configure lifecycle policies on Docker Hub, AWS ECR, and Azure ACR.',
    'Implement immutable image tagging strategies combining semantic versioning, Git SHAs, and SHA-256 digests instead of relying on :latest.',
    'Harden containers using non-root users, read-only root filesystems, distroless bases, dropped Linux capabilities, BuildKit secret mounts, and Trivy/Docker Scout scanning.',
  ],
  costWarning: {
    level: 'FREE_TIER',
    summary:
      'All Docker builds, Compose stacks, and vulnerability scans run locally at zero cost. Cloud registries (Docker Hub, AWS ECR, Azure ACR) offer free or very low-cost storage tiers, but unpruned images can accrue minor charges.',
    estimatedCost: '$0.00 locally; AWS ECR free tier includes 500 MB/month for 12 months ($0.10/GB-month thereafter); Azure ACR Basic costs ~$0.167/day (~$5/month) if left running.',
    cleanupReminder:
      'Delete test AWS ECR repositories and Azure ACR registries immediately after verifying your push/pull workflow, and run `docker system prune` periodically to reclaim WSL2 disk space.',
    tips: [
      'Complete 100% of builds, optimization checks, and Compose testing locally before pushing to AWS or Azure.',
      'Configure an ECR lifecycle policy to keep only the last 5 tagged images and expire untagged manifests after 1 day.',
      'If testing Azure ACR Basic, delete the entire resource group (`az group delete --name rg-acr-demo --yes --no-wait`) as soon as you finish.',
      'Avoid committing large images repeatedly to paid registries; use Docker Hub free personal repositories for quick learning iterations.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: Optimization', duration: '60 min', focus: 'Multi-stage builds, .dockerignore, layer caching, Alpine vs Slim vs Distroless' },
    { block: 'Block 2: Compose & Data', duration: '70 min', focus: 'Docker Compose spec, networks, healthchecks, env vars, named volumes vs bind mounts' },
    { block: 'Block 3: Registries & Tagging', duration: '60 min', focus: 'Docker Hub, AWS ECR, Azure ACR, lifecycle policies, semver/SHA/digest tagging' },
    { block: 'Block 4: Container Security', duration: '60 min', focus: 'Non-root, read-only FS, distroless, BuildKit secrets, capability dropping, Trivy scanning' },
    { block: 'Block 5: Hands-On Lab & Project', duration: '90 min', focus: 'Build, harden, scan, orchestrate, and publish the multi-container TaskPulse app' },
    { block: 'Block 6: Assessment & Prep', duration: '20 min', focus: '20 MCQs, command tasks, troubleshooting drills, and interview review' },
  ],
  architectureDiagram: `
+---------------------------------------------------------------------------------+
|                         DEVOPS CONTAINER PIPELINE (DAY 7)                       |
+---------------------------------------------------------------------------------+
|                                                                                 |
|  [Source Code + .dockerignore + Dockerfile (Multi-Stage + BuildKit)]            |
|        |                                                                        |
|        +--> Stage 1: builder (node:22-alpine / golang:1.23)                     |
|        |        - Install dev deps + compile + run unit tests                   |
|        |        - Output: compiled dist/ or static binary                       |
|        |                                                                        |
|        +--> Stage 2: runtime (distroless / alpine, USER nonroot, RO rootfs)     |
|                 - Minimal attack surface, zero compilers/shells                 |
|                 - Trivy / Docker Scout scan (HIGH/CRITICAL gate)                |
|                       |                                                         |
|                       v                                                         |
|        +--------------+-------------------------------+                         |
|        |              |                               |                         |
|        v              v                               v                         |
|  [Docker Hub]    [AWS ECR]                      [Azure ACR]                     |
|  user/app:1.0.0  acct.dkr.ecr.reg/app:sha       myacr.azurecr.io/app:1.0.0      |
|  Immutable tags  Lifecycle policy + scan        RBAC / Managed Identity pull    |
|                                                                                 |
|  +------------------------ Local WSL2 Docker Compose ------------------------+  |
|  |  frontend (nginx:alpine :8080) --[app-net]--> api (node distroless :3000) |  |
|  |                                                  |              |         |  |
|  |                                                  v              v         |  |
|  |                                         postgres:16-alpine   redis:7      |  |
|  |                                         [pgdata volume]      (ephemeral)  |  |
|  +---------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------+`,
  lessons: [
    {
      id: 'day07-lesson-01',
      dayNumber: 7,
      orderIndex: 1,
      title: 'Multi-Stage Builds, Layer Caching & Image Optimization',
      summary: 'Shrink container images from gigabytes to megabytes using multi-stage builds, .dockerignore, optimal layer ordering, and minimal base images.',
      durationMinutes: 60,
      skills: ['Docker', 'Linux', 'CI/CD'],
      introduction:
        'A naive Dockerfile often ships compilers, build tools, source code, node_modules devDependencies, and temporary caches straight into production. Not only does a 1.2 GB image waste registry storage and slow down CI/CD and Kubernetes pod startup, it also exposes dozens of unnecessary CVEs inside the runtime container. In this lesson you will learn how BuildKit executes multi-stage builds, how to maximize layer cache hit rates, and how to pick the right base image (Alpine, Debian Slim, or Distroless) for your workload.',
      definition:
        'A multi-stage build is a single Dockerfile containing multiple `FROM` instructions, where intermediate stages compile artifacts or install dependencies and the final runtime stage copies only the minimal artifacts required to execute the application.',
      whyNeeded:
        'Single-stage builds force you to choose between having build tools available and keeping the runtime lean. Multi-stage builds give you both: full SDKs and compilers during build time, and a tiny, hardened runtime image in production with fewer CVEs, faster pulls, and lower storage/egress costs.',
      howItWorksInternally:
        'Each instruction (`FROM`, `RUN`, `COPY`, `ENV`) creates an immutable filesystem layer identified by a content-addressable SHA-256 hash stored inside Docker\'s overlay2 storage driver. When BuildKit builds a stage, it computes the cache key from the parent layer digest, the instruction text, and (for `COPY`/`ADD`) the hashes of copied files. If any layer misses the cache, all subsequent instructions in that stage are invalidated. With BuildKit (the default in modern Docker), independent stages execute concurrently in a directed acyclic graph (DAG), and stages not referenced by the final target are skipped unless explicitly targeted with `--target`.',
      architecture:
        'Build Context (filtered by .dockerignore) -> BuildKit Daemon -> Parallel DAG Execution of Stages (deps -> builder -> test -> runtime) -> Content-Addressable Layer Cache -> Final Exported OCI Image Manifest + Blobs.',
      components: [
        { name: '.dockerignore', role: 'Prevents unwanted files (.git, node_modules, .env, logs) from entering the build context and breaking layer cache.' },
        { name: 'BuildKit', role: 'Modern concurrent build engine supporting cache mounts (`--mount=type=cache`), secret mounts, and unused stage pruning.' },
        { name: 'Builder Stage', role: 'Full SDK image (e.g., `node:22-alpine`, `golang:1.23`, `mcr.microsoft.com/dotnet/sdk`) that compiles and tests source code.' },
        { name: 'Runtime Stage', role: 'Minimal base image (`node:22-alpine`, `debian:bookworm-slim`, or `gcr.io/distroless/nodejs22-debian12`) containing only runtime artifacts.' },
        { name: 'overlay2 UnionFS', role: 'Linux filesystem stacking read-only image layers beneath a thin writable container layer via copy-on-write.' },
      ],
      realWorldUseCases: [
        'Reducing a Go API image from ~850 MB (`golang:1.23`) to ~12 MB (`scratch` or `distroless/static`).',
        'Cutting a React/Vite frontend image from ~1.1 GB (Node build container) to ~25 MB (`nginx:1.27-alpine` serving static `/dist`).',
        'Speeding up CI builds from 8 minutes to 35 seconds by copying `package*.json` before source code and using BuildKit npm cache mounts.',
        'Running unit tests and linting inside a dedicated `test` stage invoked with `docker build --target test .` in CI pipelines.',
      ],
      detailedExplanation:
        'Optimization rests on four pillars: (1) Context hygiene via `.dockerignore`—never send `.git/`, local `node_modules/`, or `.env` files to the daemon. (2) Layer ordering—place instructions that change infrequently (OS packages, lockfiles, dependency installation) above instructions that change on every commit (`COPY . .`). (3) Combine chained shell commands (`apt-get update && apt-get install -y --no-install-recommends curl && rm -rf /var/lib/apt/lists/*`) in a single `RUN` layer so deleted caches do not remain trapped in lower read-only layers. (4) Choose your base image deliberately: `alpine` uses musl libc (tiny ~7 MB, watch out for C-extension incompatibilities with Python wheels or certain Node native modules), `slim` uses glibc (~75 MB, broad compatibility), and `distroless` omits package managers and shells entirely for maximum security.',
      practicalImplementation:
        'Always enable BuildKit (`DOCKER_BUILDKIT=1`, enabled by default in Docker Engine 23+ and Docker Desktop). Use pinned base image tags such as `node:22.12-alpine3.20` rather than floating tags like `node:latest`. Inspect image layers with `docker history --no-trunc <image>` or the `dive` CLI tool to spot bloated layers and wasted space.',
      commands: [
        {
          command: 'docker build --target builder -t taskpulse-api:builder .',
          description: 'Build up to a specific named stage',
          explanation: 'Stops BuildKit after the `builder` stage, useful for debugging compilation failures or running CI test stages.',
          expectedOutput: '[builder 5/5] RUN npm run build -> exporting to image taskpulse-api:builder',
        },
        {
          command: 'docker image ls --format "table {{.Repository}}:{{.Tag}}\\t{{.Size}}"',
          description: 'Compare image sizes cleanly',
          explanation: 'Displays formatted repository tags and sizes so you can quantify multi-stage build savings.',
          expectedOutput: 'taskpulse-api:single   1.12GB\ntaskpulse-api:multi    148MB',
        },
        {
          command: 'docker history --no-trunc --format "{{.Size}}\\t{{.CreatedBy}}" taskpulse-api:multi',
          description: 'Inspect per-layer size and build command',
          explanation: 'Reveals which Dockerfile instruction contributed the largest layers.',
          expectedOutput: '84.2MB  COPY /app/node_modules ./node_modules\n1.2MB   COPY /app/dist ./dist',
        },
        {
          command: 'docker buildx du --verbose',
          description: 'Inspect BuildKit build cache usage',
          explanation: 'Shows how much disk space cached layers and mounts consume inside WSL2.',
          expectedOutput: 'ID   Reclaimable   Size   Last Used\nabc1 true          320MB  10 minutes ago',
        },
      ],
      configurationExamples: [
        {
          title: 'Multi-Stage Node.js TypeScript Dockerfile',
          filename: 'Dockerfile',
          language: 'dockerfile',
          code: `# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

FROM node:22-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine AS runtime
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=builder --chown=appuser:appgroup /app/package.json ./
COPY --from=builder --chown=appuser:appgroup /app/node_modules ./node_modules
COPY --from=builder --chown=appuser:appgroup /app/dist ./dist
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \\
  CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "dist/index.js"]`,
          explanation: 'Separates dependency installation (with a BuildKit npm cache mount), TypeScript compilation + devDependency pruning, and a lean non-root runtime stage.',
        },
        {
          title: 'Strict .dockerignore',
          filename: '.dockerignore',
          language: 'gitignore',
          code: `node_modules
dist
.git
.gitignore
.env
.env.*
*.log
coverage
Dockerfile*
docker-compose*.yml
README.md
.vscode`,
          explanation: 'Excludes VCS metadata, local dependencies, secrets, and documentation from the build context for faster builds and safer images.',
        },
      ],
      commonErrors: [
        {
          error: 'Build is slow and re-runs `npm ci` on every code edit',
          cause: '`COPY . .` was placed before `COPY package*.json ./` and `RUN npm ci`.',
          fix: 'Copy only manifest and lockfiles first, install dependencies, then copy application source files.',
        },
        {
          error: 'Native module fails to load on Alpine (`Error loading shared library ...`)',
          cause: 'Alpine uses musl libc, whereas prebuilt binaries often target Debian/Ubuntu glibc.',
          fix: 'Install build dependencies in the builder stage or switch the runtime base to `node:22-bookworm-slim` (glibc).',
        },
        {
          error: 'Deleting temp files in a separate `RUN rm -rf ...` does not shrink image size',
          cause: 'UnionFS layers are immutable; a later layer only adds a whiteout marker hiding the file.',
          fix: 'Chain download, install, and cleanup (`&& rm -rf ...`) within the same `RUN` instruction or use multi-stage `COPY --from=`.',
        },
      ],
      troubleshooting: [
        'Run `docker build --progress=plain --no-cache .` to read full uncollapsed compiler logs and verify step timings.',
        'Check build context size at the top of `docker build` output (`transferring context:`); if it exceeds a few MB for a code repo, audit `.dockerignore`.',
        'Verify which files were copied into the runtime stage using `docker run --rm -it --entrypoint sh <image> -c "ls -la /app"`.',
      ],
      securityBestPractices: [
        'Pin base images by specific version tag and ideally by SHA-256 digest in production builds (`FROM node:22.12-alpine@sha256:...`).',
        'Never keep `.env` files, `.git` history, SSH keys, or test credentials in the Docker build context.',
        'Remove build tools (`gcc`, `make`, `python3`, package caches) from the final runtime image via multi-stage builds.',
      ],
      awsExamples: {
        title: 'AWS CodeBuild with Docker Layer Caching',
        description: 'AWS CodeBuild supports local Docker layer caching or pulling cached layers from Amazon ECR using BuildKit registry cache (`--cache-from`/`--cache-to`).',
        example: 'docker buildx build --cache-from type=registry,ref=123456789012.dkr.ecr.us-east-1.amazonaws.com/api:buildcache --cache-to type=registry,ref=123456789012.dkr.ecr.us-east-1.amazonaws.com/api:buildcache,mode=max -t api:1.0.0 .',
      },
      azureEquivalents: {
        title: 'Azure Container Registry (ACR) Tasks Remote Builds',
        description: 'ACR Tasks offloads multi-stage Docker builds directly to Azure cloud agents without consuming local WSL2 CPU or RAM.',
        example: 'az acr build --registry mytaskpulseacr --image taskpulse-api:1.0.0 --file Dockerfile .',
      },
      interviewQuestions: [
        {
          question: 'Why does deleting a large file in a subsequent `RUN` instruction fail to reduce Docker image size?',
          answer: 'Docker image layers are immutable. Creating a file in layer N permanently stores those bytes in layer N; running `rm` in layer N+1 simply creates an overlayfs whiteout entry hiding the file from the merged filesystem. The bytes remain inside layer N and are still pushed/pulled. Fix it by deleting within the same `RUN` instruction or using a multi-stage build.',
        },
        {
          question: 'When would you choose `debian-slim` over `alpine` for a production container?',
          answer: 'Choose `debian-slim` when the application relies on glibc-linked native extensions (such as certain Python data science wheels, Node native addons, or Oracle/ODBC drivers), or when debugging musl DNS quirks in Kubernetes. Alpine is great for Go/static binaries or pure JS/Python services without native C dependencies.',
        },
      ],
      practicalAssignment: {
        title: 'Optimize a Single-Stage Node.js Image',
        objective: 'Convert a bloated single-stage Dockerfile into a multi-stage BuildKit Dockerfile and document the size reduction.',
        steps: [
          'Build a baseline single-stage Dockerfile using `node:22` and record its size.',
          'Add a `.dockerignore` excluding `node_modules`, `.git`, `.env`, and `dist`.',
          'Refactor into a 3-stage Dockerfile (`deps`, `builder`, `runtime`) using `node:22-alpine` and a non-root user.',
          'Rebuild and compare sizes with `docker image ls` and inspect layers with `docker history`.',
        ],
        deliverable: 'Multi-stage `Dockerfile`, `.dockerignore`, and a short comparison showing before/after image size and rebuild time after editing one source file.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day07-lesson-02',
      dayNumber: 7,
      orderIndex: 2,
      title: 'Docker Compose, Environment Variables & Persistent Storage',
      summary: 'Define and run reproducible multi-container architectures with isolated networks, health-gated startup ordering, env configuration, and durable volumes.',
      durationMinutes: 70,
      skills: ['Docker', 'Networking', 'Linux'],
      introduction:
        'Real-world applications rarely consist of a single container. An API depends on a database, a cache, maybe a reverse proxy and a background worker. Running four separate `docker run` commands with manual flags quickly becomes error-prone. Docker Compose lets you declare your entire application stack—services, networks, volumes, environment variables, resource limits, and healthchecks—in a single version-controlled `compose.yaml` file.',
      definition:
        'Docker Compose is a declarative tool for defining and running multi-container Docker applications from a YAML specification, automatically provisioning isolated bridge networks, named volumes, service DNS discovery, and lifecycle ordering.',
      whyNeeded:
        'Manual `docker run` commands do not scale across teams or local development environments. Compose guarantees that every developer and CI runner boots the exact same topology with identical ports, environment variables, storage mounts, and startup checks using one command: `docker compose up -d`.',
      howItWorksInternally:
        'When you run `docker compose up`, the Compose v2 plugin parses `compose.yaml` (and optional `compose.override.yaml`), substitutes `${VAR}` placeholders from your shell or `.env` file, creates a project-scoped user-defined bridge network (`<project>_default`), and registers each service name in Docker\'s embedded DNS server (`127.0.0.11`). Containers resolve one another by service name (e.g., `postgres:5432` or `redis:6379`)—never `localhost`. With `depends_on: { condition: service_healthy }`, Compose polls the dependency\'s `healthcheck` command and waits until it reports healthy before starting dependent services.',
      architecture:
        'compose.yaml + .env -> Docker Compose v2 CLI -> Docker Engine API -> Frontend Network (nginx <-> api) + Backend Network (api <-> postgres, redis) + Named Volume (pgdata persisted under /var/lib/docker/volumes).',
      components: [
        { name: 'Services', role: 'Containerized application units defining image/build context, ports, env vars, healthchecks, and restart policies.' },
        { name: 'User-Defined Bridge Networks', role: 'Provide DNS-based service discovery and isolate internal services (like databases) from external exposure.' },
        { name: 'Named Volumes', role: 'Docker-managed persistent storage surviving container destruction/recreation (`docker compose down` keeps volumes unless `-v` is passed).' },
        { name: 'Bind Mounts', role: 'Map a specific host/WSL2 path into a container—ideal for live-reload dev code or read-only config files, avoid Windows `/mnt/c` for DB data.' },
        { name: 'Healthchecks & depends_on', role: 'Prevent race conditions where an API starts before PostgreSQL finishes initializing and accepts TCP queries.' },
      ],
      realWorldUseCases: [
        'Running an entire microservices local dev environment (Nginx, Node API, PostgreSQL, Redis, Mailpit) on a 16 GB RAM laptop.',
        'Executing integration tests in CI using `docker compose up --wait` followed by test runners and `docker compose down -v`.',
        'Separating frontend and backend networks so the Nginx reverse proxy cannot directly talk to PostgreSQL.',
        'Swapping dev vs prod behavior using multiple compose files (`docker compose -f compose.yaml -f compose.prod.yaml up -d`).',
      ],
      detailedExplanation:
        'Environment variables follow a clear precedence order: hardcoded container `ENV` < `env_file` < `environment` block in `compose.yaml` < shell environment variable interpolation (`${VAR:-default}`). Never commit real credentials inside `.env`; commit `.env.example` with safe placeholders and list `.env` in `.gitignore`. For storage, understand the difference between named volumes (managed by Docker, fast on WSL2 ext4), bind mounts (host path mapped directly—great for hot reload, terrible performance if pointing at `/mnt/c/` from WSL2), and `tmpfs` (RAM-backed ephemeral storage, great for read-only root filesystems that need a writable `/tmp`).',
      practicalImplementation:
        'Drop the legacy `version: "3.8"` key—Compose Specification v2 ignores it and prints a warning. Always name your project file `compose.yaml` (or `docker-compose.yml` for backwards compatibility), define explicit `frontend` and `backend` networks, add `mem_limit` to protect 16 GB WSL2 hosts, and include `healthcheck` on databases before chaining `depends_on: condition: service_healthy`.',
      commands: [
        {
          command: 'docker compose up -d --build --wait',
          description: 'Build images, start stack detached, and wait until healthy',
          explanation: 'Blocks until every service with a healthcheck reports `healthy`, making it ideal for CI pipelines and scripted workflows.',
          expectedOutput: 'Container taskpulse-db-1      Healthy\nContainer taskpulse-api-1     Healthy\nContainer taskpulse-web-1     Started',
        },
        {
          command: 'docker compose config',
          description: 'Validate and render final merged Compose YAML',
          explanation: 'Expands variable interpolation and merges override files so you can catch typos before starting containers.',
          expectedOutput: 'name: taskpulse\nservices:\n  api:\n    environment:\n      DB_HOST: postgres',
        },
        {
          command: 'docker compose exec postgres psql -U app -d taskpulse -c "\\dt"',
          description: 'Run a command inside a running Compose service',
          explanation: 'Verifies tables and persisted rows inside the PostgreSQL service container.',
          expectedOutput: 'Schema | Name  | Type  | Owner\npublic | tasks | table | app',
        },
        {
          command: 'docker compose down',
          description: 'Stop and remove containers and networks while preserving volumes',
          explanation: 'Destroys ephemeral containers and bridge networks without wiping `pgdata`. Append `-v` only when you intentionally want to reset database state.',
          expectedOutput: 'Container taskpulse-web-1  Removed\nNetwork taskpulse_backend  Removed',
        },
      ],
      configurationExamples: [
        {
          title: 'Production-Style Multi-Container Compose Stack',
          filename: 'compose.yaml',
          language: 'yaml',
          code: `name: taskpulse
services:
  postgres:
    image: postgres:16-alpine
    restart: unless-stopped
    environment:
      POSTGRES_DB: \${POSTGRES_DB:-taskpulse}
      POSTGRES_USER: \${POSTGRES_USER:-appuser}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD in .env}
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks:
      - backend
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER:-appuser} -d \${POSTGRES_DB:-taskpulse}"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 512m

  redis:
    image: redis:7-alpine
    command: ["redis-server", "--appendonly", "yes"]
    volumes:
      - redisdata:/data
    networks:
      - backend
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    mem_limit: 128m

  api:
    build:
      context: ./api
      dockerfile: Dockerfile
    restart: unless-stopped
    env_file:
      - .env
    environment:
      DB_HOST: postgres
      REDIS_HOST: redis
      PORT: 3000
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - frontend
      - backend
    read_only: true
    tmpfs:
      - /tmp
    mem_limit: 256m

  web:
    build:
      context: ./web
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    depends_on:
      - api
    networks:
      - frontend
    mem_limit: 128m

networks:
  frontend:
  backend:
    internal: true

volumes:
  pgdata:
  redisdata:`,
          explanation: 'Isolates PostgreSQL and Redis on an `internal: true` backend network, persists DB data in named volumes, gates API startup on healthy checks, caps RAM per container, and enforces read-only rootfs on the API.',
        },
        {
          title: 'Safe Environment Variable Template',
          filename: '.env.example',
          language: 'ini',
          code: `POSTGRES_DB=taskpulse
POSTGRES_USER=appuser
POSTGRES_PASSWORD=replace-with-strong-local-password
NODE_ENV=production
LOG_LEVEL=info`,
          explanation: 'Committed to Git as documentation for required variables; developers copy it to `.env` (gitignored).',
        },
      ],
      commonErrors: [
        {
          error: 'API logs `ECONNREFUSED 127.0.0.1:5432` inside Compose',
          cause: 'The API is trying to connect to `localhost` instead of the Compose service name `postgres`.',
          fix: 'Set `DB_HOST=postgres` so Docker embedded DNS resolves the database container IP on the shared bridge network.',
        },
        {
          error: 'PostgreSQL container exits immediately or corrupts data on WSL2',
          cause: 'PostgreSQL data directory was bind-mounted to a Windows NTFS path (`/mnt/c/...`), which breaks POSIX permissions and fsync semantics.',
          fix: 'Always use a Docker named volume (`pgdata:/var/lib/postgresql/data`) stored on the Linux ext4 filesystem.',
        },
        {
          error: '`depends_on` finishes too early and API crashes with connection refused',
          cause: 'Plain `depends_on` only waits for the container process to start, not for Postgres to be ready for connections.',
          fix: 'Define a `healthcheck` on `postgres` and use `depends_on: postgres: { condition: service_healthy }`.',
        },
      ],
      troubleshooting: [
        'Inspect container health status and failing probe logs with `docker inspect --format "{{json .State.Health}}" taskpulse-postgres-1 | jq`.',
        'Check DNS resolution between services via `docker compose exec api nslookup postgres`.',
        'Remember that changing `.env` requires `docker compose up -d` (not `docker compose restart`) so Docker recreates containers with new env vars.',
      ],
      securityBestPractices: [
        'Mark database networks with `internal: true` and never publish port `5432` or `6379` to `0.0.0.0` in production Compose stacks.',
        'Use `${VAR:?error}` syntax in `compose.yaml` to fail fast instead of silently booting with empty passwords.',
        'Never store secrets inside `.env` files committed to Git; use Docker secrets or cloud secret managers (AWS Secrets Manager / Azure Key Vault) outside local dev.',
      ],
      awsExamples: {
        title: 'Translating Compose Concepts to AWS ECS',
        description: 'Multi-container Compose stacks map cleanly to Amazon ECS Task Definitions (containers sharing a network namespace) with Amazon RDS for PostgreSQL, ElastiCache for Redis, and AWS Secrets Manager.',
        example: 'aws ecs register-task-definition --cli-input-json file://task-def.json',
      },
      azureEquivalents: {
        title: 'Azure Container Apps / ACI Multi-Container Deployments',
        description: 'Azure Container Apps runs containerized APIs with managed ingress, Dapr/Redis integrations, and Azure Database for PostgreSQL Flexible Server.',
        example: 'az containerapp up --name taskpulse-api --resource-group rg-taskpulse --image myacr.azurecr.io/taskpulse-api:1.0.0 --target-port 3000 --ingress external',
      },
      interviewQuestions: [
        {
          question: 'What is the difference between a Docker named volume and a bind mount?',
          answer: 'Named volumes are created and managed by Docker under `/var/lib/docker/volumes/`, making them portable, safe for databases (especially on WSL2/macOS), and decoupled from host directory layout. Bind mounts map an explicit host path directly into a container—ideal for local source code hot-reload or injecting single config files, but sensitive to host permissions and cross-OS filesystem overhead.',
        },
        {
          question: 'Why does `docker compose restart` not pick up edits made to `.env`?',
          answer: 'Environment variables are baked into a container\'s configuration snapshot when the container is created. `restart` only restarts the existing container process with the old config. You must run `docker compose up -d` so Compose detects the config diff and recreates the container.',
        },
      ],
      practicalAssignment: {
        title: 'Persist and Verify PostgreSQL Data Across Container Destruction',
        objective: 'Prove named volume durability and health-gated startup ordering in Docker Compose.',
        steps: [
          'Start the Compose stack (`postgres`, `redis`, `api`, `web`) with `docker compose up -d --wait`.',
          'Create a table and insert 3 rows into PostgreSQL via `docker compose exec` or the API.',
          'Run `docker compose down` (without `-v`), verify containers are gone, then run `docker compose up -d --wait`.',
          'Query PostgreSQL again and confirm all 3 rows survived intact.',
        ],
        deliverable: 'Terminal transcript showing row count before `down`, after `up`, and `docker volume ls` output.',
        estimatedMinutes: 25,
      },
    },
    {
      id: 'day07-lesson-03',
      dayNumber: 7,
      orderIndex: 3,
      title: 'Container Registries: Docker Hub, AWS ECR & Azure ACR',
      summary: 'Store, authenticate, replicate, scan, and auto-prune container images across Docker Hub, Amazon ECR, and Azure Container Registry.',
      durationMinutes: 60,
      skills: ['Docker', 'AWS', 'Azure', 'CI/CD', 'DevSecOps'],
      introduction:
        'A container image built on your workstation or CI runner cannot run on Kubernetes, ECS, or AKS until it is pushed to a reachable container registry. Choosing and securing your registry is central to DevOps delivery: public base images come from Docker Hub or GitHub Container Registry (GHCR), while private enterprise images belong in AWS ECR or Azure ACR right next to your compute clusters.',
      definition:
        'A container registry is a networked HTTP service implementing the OCI Distribution Specification that stores versioned container image manifests, layer blobs, signatures, and vulnerability scan results for authenticated push/pull operations.',
      whyNeeded:
        'Registries decouple image builds from runtime deployments, enforce IAM/RBAC access controls, deduplicate shared image layers, minimize cross-region egress latency, and provide centralized vulnerability scanning and lifecycle cleanup.',
      howItWorksInternally:
        'When you run `docker push`, the client checks each layer blob digest against the registry via `HEAD` requests. Only missing blobs are uploaded (chunked PUT/PATCH). Finally, the client uploads the OCI image manifest JSON linking all layer digests and the image config JSON, and associates a tag pointer (e.g., `1.0.0`). Authentication uses short-lived OAuth/Bearer tokens (ECR tokens expire every 12 hours; ACR tokens/Entra ID refresh tokens are scoped by RBAC roles like `AcrPull` and `AcrPush`).',
      architecture:
        'CI/CD Runner / Local Docker -> OIDC/IAM/Entra Auth Token -> OCI Registry API (Docker Hub | AWS ECR | Azure ACR) -> Blob Storage (S3 / Azure Storage) + Scan Engine (ECR Inspector / Defender) + Lifecycle Policy Engine.',
      components: [
        { name: 'Docker Hub', role: 'Largest public registry with strict anonymous/free pull rate limits; ideal for open-source base images and quick personal demos.' },
        { name: 'Amazon ECR (Elastic Container Registry)', role: 'AWS-managed private & public registry backed by S3, secured by IAM policies, with tag immutability, KMS encryption, and lifecycle rules.' },
        { name: 'Azure Container Registry (ACR)', role: 'Azure-managed private registry with Microsoft Entra ID RBAC (`AcrPull`/`AcrPush`), geo-replication (Premium), and ACR Tasks cloud builds.' },
        { name: 'Lifecycle / Retention Policies', role: 'Automatically expire untagged manifests and old dev tags to control storage bills and reduce clutter.' },
        { name: 'Tag Immutability', role: 'Prevents overwriting an existing tag like `1.2.3`, guaranteeing deployed artifacts cannot be silently mutated.' },
      ],
      realWorldUseCases: [
        'Pulling private application images into Amazon EKS using IAM Roles for Service Accounts (IRSA) or node instance profiles with zero static passwords.',
        'Integrating AKS with Azure ACR via `az aks update --attach-acr <acr>` so clusters pull securely over Microsoft Entra ID managed identity.',
        'Setting up ECR pull-through cache rules to mirror Docker Hub images internally and bypass rate limits.',
        'Automating image retention so `dev-*` tags expire after 14 days while `v*` release tags are retained permanently.',
      ],
      detailedExplanation:
        'Comparing the three registries: Docker Hub is effortless for learning but enforces pull rate limits and caps private repos on the free tier. AWS ECR charges no flat monthly fee—only $0.10/GB-month after the 500 MB/month free tier—and requires one repository per image (`aws ecr create-repository --repository-name taskpulse-api`). Azure ACR hosts multiple repositories under a single registry namespace (`myacr.azurecr.io/taskpulse-api`, `myacr.azurecr.io/taskpulse-web`) and bills by SKU tier (Basic ~$5/month, Standard ~$20/month, Premium ~$50/month with private endpoints and geo-replication). Always enable tag immutability and scan-on-push on production repositories.',
      practicalImplementation:
        'Never store static registry passwords in CI/CD variables when short-lived federated auth is available. Use GitHub Actions OIDC to assume an AWS IAM role (`ecr:PutImage`) or Azure Federated Credential (`AcrPush`). On your WSL2 workstation, pipe `aws ecr get-login-password` into `docker login --password-stdin` so credentials never appear in shell history.',
      commands: [
        {
          command: 'docker login -u <dockerhub-user>',
          description: 'Authenticate to Docker Hub interactively',
          explanation: 'Prompts securely for a Docker Hub Personal Access Token (PAT) rather than passing it via `-p` on the CLI.',
          expectedOutput: 'Login Succeeded',
        },
        {
          command: 'aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com',
          description: 'Authenticate Docker CLI to AWS ECR',
          explanation: 'Retrieves a 12-hour temporary authorization token from AWS IAM and pipes it safely via stdin.',
          expectedOutput: 'Login Succeeded',
        },
        {
          command: 'az acr login --name mytaskpulseacr',
          description: 'Authenticate Docker CLI to Azure Container Registry',
          explanation: 'Uses your active `az login` session to obtain a scoped token for Docker push/pull operations.',
          expectedOutput: 'Login Succeeded',
        },
        {
          command: 'aws ecr list-images --repository-name taskpulse-api --region us-east-1',
          description: 'List pushed image digests and tags in ECR',
          explanation: 'Confirms uploaded manifests and tags exist in the remote AWS registry.',
          expectedOutput: '{"imageIds":[{"imageDigest":"sha256:9f2a...","imageTag":"1.0.0"}]}',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS ECR Lifecycle Policy (Keep Last 5 Releases, Expire Untagged)',
          filename: 'ecr-lifecycle-policy.json',
          language: 'json',
          code: `{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Expire untagged images older than 1 day",
      "selection": {
        "tagStatus": "untagged",
        "countType": "sinceImagePushed",
        "countUnit": "days",
        "countNumber": 1
      },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "Keep only the last 5 versioned images",
      "selection": {
        "tagStatus": "tagged",
        "tagPrefixList": ["v", "1."],
        "countType": "imageCountMoreThan",
        "countNumber": 5
      },
      "action": { "type": "expire" }
    }
  ]
}`,
          explanation: 'Prevents forgotten untagged layers and old CI builds from accumulating storage costs in AWS ECR.',
        },
        {
          title: 'Create Hardened AWS ECR Repository CLI',
          filename: 'create-ecr.sh',
          language: 'bash',
          code: `aws ecr create-repository \\
  --repository-name taskpulse-api \\
  --region us-east-1 \\
  --image-tag-mutability IMMUTABLE \\
  --image-scanning-configuration scanOnPush=true

aws ecr put-lifecycle-policy \\
  --repository-name taskpulse-api \\
  --region us-east-1 \\
  --lifecycle-policy-text file://ecr-lifecycle-policy.json`,
          explanation: 'Creates a private ECR repo enforcing immutable tags, automatic scan-on-push, and cost-saving lifecycle cleanup.',
        },
      ],
      commonErrors: [
        {
          error: 'AWS ECR returns `no basic auth credentials` on `docker push`',
          cause: 'ECR authorization tokens expire every 12 hours or were issued for a different AWS region/account.',
          fix: 'Re-run `aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com`.',
        },
        {
          error: 'Docker Hub returns `toomanyrequests: You have reached your pull rate limit`',
          cause: 'Unauthenticated pulls from shared IPs hit Docker Hub\'s hourly rate limit.',
          fix: 'Authenticate with a free Docker Hub account, use ECR Public (`public.ecr.aws`), or configure an ECR pull-through cache.',
        },
        {
          error: 'Azure ACR push fails with `unauthorized: authentication required`',
          cause: 'The signed-in user or service principal lacks the `AcrPush` role, or the `az acr login` token expired.',
          fix: 'Assign `AcrPush` via RBAC and re-run `az acr login --name <registry>`.',
        },
      ],
      troubleshooting: [
        'Verify your active cloud identity before pushing: `aws sts get-caller-identity` (AWS) or `az account show` (Azure).',
        'Double-check image tag prefix matches the exact registry URI including account ID and region (e.g., `123456789012.dkr.ecr.us-east-1.amazonaws.com/repo:tag`).',
        'If `docker push` stalls inside WSL2 on a VPN, lower MTU or test registry reachability with `curl -I https://registry-1.docker.io/v2/`.',
      ],
      securityBestPractices: [
        'Use IAM/Entra ID least-privilege roles: CI runners get `push`, runtime clusters (EKS/AKS) get `pull` only.',
        'Enable `IMMUTABLE` tags and `scanOnPush` on all production repositories.',
        'Never pass plaintext passwords on the command line (`docker login -p`); always use `--password-stdin`.',
      ],
      awsExamples: {
        title: 'Amazon ECR Private Registry with Tag Immutability',
        description: 'Stores images in S3 with AES-256 or KMS encryption, integrates natively with EKS/ECS/Lambda container images, and charges zero flat monthly fee.',
        example: 'docker tag taskpulse-api:1.0.0 123456789012.dkr.ecr.us-east-1.amazonaws.com/taskpulse-api:1.0.0 && docker push 123456789012.dkr.ecr.us-east-1.amazonaws.com/taskpulse-api:1.0.0',
      },
      azureEquivalents: {
        title: 'Azure Container Registry (ACR) with Managed Identity',
        description: 'Single registry namespace supporting multiple repositories, Entra ID RBAC, ACR Tasks remote builds, and seamless AKS integration.',
        example: 'az acr create --resource-group rg-acr-demo --name mytaskpulseacr --sku Basic --admin-enabled false',
      },
      interviewQuestions: [
        {
          question: 'How does authentication differ between Docker Hub, AWS ECR, and Azure ACR in CI/CD?',
          answer: 'Docker Hub typically uses a scoped Personal Access Token (PAT). AWS ECR uses short-lived (12-hour) IAM tokens via `get-login-password`, ideally obtained through GitHub Actions OIDC role assumption. Azure ACR uses Microsoft Entra ID RBAC (`AcrPush`/`AcrPull`) with federated identity credentials or managed identities, allowing you to disable the legacy static admin account completely.',
        },
        {
          question: 'Why should you disable the ACR admin user in production?',
          answer: 'The ACR admin user provides a single shared static username/password with full push/pull/delete privileges across all repositories, which cannot be scoped per app or tied to audit identities. Entra ID RBAC and managed identities enforce least-privilege access with automatic token rotation and full audit trails.',
        },
      ],
      practicalAssignment: {
        title: 'Push Your Hardened Image to a Registry',
        objective: 'Authenticate to Docker Hub (or AWS ECR / Azure ACR), push an immutable tagged image, inspect it remotely, and clean up cloud resources if used.',
        steps: [
          'Log into Docker Hub (free) using a PAT, or create a temporary ECR repository with a lifecycle policy.',
          'Tag your `taskpulse-api` image with both a semantic version (`1.0.0`) and short Git SHA.',
          'Push both tags and verify the manifest digest in the registry.',
          'Delete the temporary cloud repository if using ECR/ACR to avoid charges.',
        ],
        deliverable: 'Screenshot or terminal log of successful push, remote image list, and cleanup confirmation (if cloud registry used).',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day07-lesson-04',
      dayNumber: 7,
      orderIndex: 4,
      title: 'Image Tagging Strategies: SemVer, Git SHA & Immutability',
      summary: 'Eliminate ":latest" chaos in production with deterministic, traceable, and immutable tagging using semantic versions, Git SHAs, and SHA-256 digests.',
      durationMinutes: 45,
      skills: ['Docker', 'CI/CD', 'Git', 'DevSecOps'],
      introduction:
        'Deploying `myapp:latest` to production is one of the fastest ways to cause an un-debuggable outage. When two pods run `myapp:latest` pulled 10 minutes apart, they might be executing completely different code—and rolling back becomes impossible because the previous image reference was overwritten. This lesson establishes production-grade tagging conventions used by high-performing DevOps teams.',
      definition:
        'An image tagging strategy is a disciplined convention for labeling OCI image manifests so every deployed container maps unambiguously and immutably back to a specific Git commit, CI build, and software version.',
      whyNeeded:
        'Mutable tags like `:latest`, `:prod`, or `:dev` break reproducibility, hide which commit caused an incident, confuse Kubernetes (`imagePullPolicy: IfNotPresent` skips pulling a changed mutable tag), and sabotage instant rollbacks.',
      howItWorksInternally:
        'A tag is merely a human-readable mutable pointer in a registry referencing an immutable content-addressable manifest digest (`sha256:...`). Multiple tags can point to the exact same digest without duplicating storage bytes. When an image is pushed with `taskpulse-api:v1.4.0` and `taskpulse-api:sha-a1b2c3d`, both tags reference one identical manifest digest. Pinning by digest (`image@sha256:...`) bypasses tag resolution altogether and guarantees bit-for-bit identical pulls across every node.',
      architecture:
        'Git Commit (a1b2c3d) + Git Tag (v1.4.0) -> CI Build -> Single Immutable Image (sha256:9f2a...) -> Multi-Tagged in Registry (1.4.0, sha-a1b2c3d) -> Deployed to Staging/Prod by SHA or Digest.',
      components: [
        { name: 'Semantic Version (SemVer)', role: '`MAJOR.MINOR.PATCH` (e.g., `1.4.2`) communicates API breaking changes, features, and bug fixes for release milestones.' },
        { name: 'Git Commit SHA', role: 'Short or full SHA (e.g., `sha-a1b2c3d`) guarantees 1:1 traceability from a running container back to exact source code.' },
        { name: 'SHA-256 Digest', role: 'Cryptographic content hash (`repo@sha256:...`) providing absolute immutability even if registry immutability is misconfigured.' },
        { name: 'OCI Labels', role: 'Embedded image metadata (`org.opencontainers.image.revision`, `.version`, `.source`) viewable via `docker inspect`.' },
        { name: 'Build-Once-Promote-Many', role: 'Never rebuild separate images for dev, staging, and prod; promote the exact same verified digest across environments.' },
      ],
      realWorldUseCases: [
        'Tracing a P1 production latency spike directly to commit `a1b2c3d` in under 10 seconds by checking the running container image tag.',
        'Executing zero-surprise rollbacks in Kubernetes by reverting the image tag in GitOps from `v1.4.3-a1b2c3d` back to `v1.4.2-8f9e0d1`.',
        'Supply-chain attestation where Sigstore Cosign signs an image digest rather than a mutable tag.',
        'Ensuring canary and stable Kubernetes Deployments pull byte-identical artifacts across Availability Zones.',
      ],
      detailedExplanation:
        'Never treat `:latest` as "latest production release"—Docker only uses `:latest` as a default fallback when you omit a tag. A strong enterprise pattern builds once in CI and pushes: `sha-<7char>` for every main-branch commit, `v<major>.<minor>.<patch>` on release tags, and optionally a branch/PR slug (`pr-142`) with short lifecycle expiration. In Kubernetes manifests, reference explicit immutable tags (`1.4.2` or `sha-a1b2c3d`) or full digests (`image:1.4.2@sha256:...`), and avoid `imagePullPolicy: Always` solely as a hack around overwritten tags.',
      practicalImplementation:
        'Compute tags dynamically in CI from Git metadata (`GIT_SHA=$(git rev-parse --short HEAD)`). Embed OCI labels inside your Dockerfile with `ARG` and `LABEL` so even offline `docker inspect` commands reveal source commit, build timestamp, and version.',
      commands: [
        {
          command: 'GIT_SHA=$(git rev-parse --short HEAD) && docker build -t taskpulse-api:1.0.0 -t taskpulse-api:sha-$GIT_SHA .',
          description: 'Build once and attach both SemVer and Git SHA tags',
          explanation: 'Tags the exact same image manifest ID with both human-friendly SemVer and commit-traceable SHA.',
          expectedOutput: 'naming to docker.io/library/taskpulse-api:1.0.0\nnaming to docker.io/library/taskpulse-api:sha-a1b2c3d',
        },
        {
          command: 'docker inspect --format "{{index .RepoDigests 0}}" myuser/taskpulse-api:1.0.0',
          description: 'Retrieve the immutable SHA-256 registry digest',
          explanation: 'Returns the exact `repo@sha256:...` reference suitable for strict production pinning.',
          expectedOutput: 'myuser/taskpulse-api@sha256:9f2a8c3b...',
        },
        {
          command: 'docker inspect --format "{{json .Config.Labels}}" taskpulse-api:1.0.0 | jq',
          description: 'Inspect embedded OCI revision and version metadata',
          explanation: 'Audits provenance labels baked into the image at build time.',
          expectedOutput: '{"org.opencontainers.image.revision":"a1b2c3d","org.opencontainers.image.version":"1.0.0"}',
        },
      ],
      configurationExamples: [
        {
          title: 'OCI Provenance Labels in Dockerfile',
          filename: 'Dockerfile.labels',
          language: 'dockerfile',
          code: `ARG APP_VERSION=dev
ARG GIT_SHA=unknown
ARG BUILD_DATE=unknown

LABEL org.opencontainers.image.title="taskpulse-api" \\
      org.opencontainers.image.version="\${APP_VERSION}" \\
      org.opencontainers.image.revision="\${GIT_SHA}" \\
      org.opencontainers.image.created="\${BUILD_DATE}" \\
      org.opencontainers.image.source="https://github.com/example/taskpulse"`,
          explanation: 'Embeds standardized Open Containers Initiative annotations linking every container image to its exact Git commit and build time.',
        },
      ],
      commonErrors: [
        {
          error: 'Kubernetes nodes keep running old code after pushing a rebuilt `:latest` image',
          cause: 'Nodes cached the previous `:latest` image and `imagePullPolicy` defaulted to `IfNotPresent` (or stale tag was pinned).',
          fix: 'Stop overwriting `:latest`; deploy a unique immutable tag (SemVer or Git SHA) so Kubernetes detects the spec diff and pulls the new digest.',
        },
        {
          error: 'Registry rejects push with `TAG_INVALID` or `manifest is immutable`',
          cause: 'Repository has tag immutability enabled and CI tried to re-push an already existing tag.',
          fix: 'Increment the version or append the unique Git SHA / build number (`1.0.0-a1b2c3d`).',
        },
      ],
      troubleshooting: [
        'Compare image digests across environments (`staging` vs `prod`) to verify both truly run identical binaries.',
        'Use `docker image ls --digests` to inspect local RepoDigests alongside tags.',
      ],
      securityBestPractices: [
        'Enable tag immutability in AWS ECR and lock release tags in Azure ACR (`az acr repository update --write-enabled false`).',
        'Pin production manifests and Helm charts by both tag and digest (`myrepo/app:1.4.2@sha256:...`).',
        'Verify base image provenance and sign release digests with Cosign in CI/CD pipelines.',
      ],
      awsExamples: {
        title: 'ECR Immutable Tag Enforcement',
        description: 'AWS ECR rejects `PutImage` overwrites when `--image-tag-mutability IMMUTABLE` is configured, guaranteeing release integrity.',
        example: 'aws ecr put-image-tag-mutability --repository-name taskpulse-api --image-tag-mutability IMMUTABLE',
      },
      azureEquivalents: {
        title: 'Azure ACR Tag Locking',
        description: 'Lock individual production tags in ACR so they cannot be deleted or overwritten accidentally.',
        example: 'az acr repository update --name mytaskpulseacr --image taskpulse-api:1.0.0 --write-enabled false --delete-enabled false',
      },
      interviewQuestions: [
        {
          question: 'Why is deploying `:latest` considered an anti-pattern in production?',
          answer: 'Because `:latest` is mutable. It breaks deterministic deployments (different nodes may pull different code), prevents traceability back to a Git commit, confuses rollback workflows since the old version was overwritten, and can cause subtle caching bugs with Kubernetes `IfNotPresent` pull policies.',
        },
        {
          question: 'What is the difference between a Docker tag and a digest?',
          answer: 'A tag (like `1.4.0`) is a human-readable alias that can normally be repointed to another image unless locked. A digest (`sha256:...`) is a cryptographic hash of the image manifest itself—it is globally unique and mathematically immutable.',
        },
      ],
      practicalAssignment: {
        title: 'Implement Dual SemVer + SHA Tagging',
        objective: 'Tag a single build with SemVer, Git SHA, and OCI labels, then inspect its digest.',
        steps: [
          'Add OCI `ARG`/`LABEL` metadata to your `Dockerfile`.',
          'Build once with `--build-arg APP_VERSION=1.0.0 --build-arg GIT_SHA=$(git rev-parse --short HEAD)`.',
          'Tag the built image with both `:1.0.0` and `:sha-<short>`.',
          'Verify both tags share the exact same Image ID and inspect embedded labels.',
        ],
        deliverable: 'Output of `docker images` showing identical Image IDs and `docker inspect` label JSON.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day07-lesson-05',
      dayNumber: 7,
      orderIndex: 5,
      title: 'Container Security & Supply Chain Hardening',
      summary: 'Defend containers against breakout and supply-chain attacks using non-root users, read-only root filesystems, distroless bases, BuildKit secrets, capability dropping, and Trivy scanning.',
      durationMinutes: 60,
      skills: ['Docker', 'DevSecOps', 'Linux'],
      introduction:
        'Containers share the host Linux kernel with every other container on the node. If an attacker exploits a vulnerability inside a container running as `root` with full Linux capabilities and a writable filesystem, they can install malware, exfiltrate secrets, or attempt a container escape. Defense-in-depth minimizes both what vulnerabilities exist in the image and what an attacker can do if code execution occurs.',
      definition:
        'Container hardening is the practice of minimizing attack surface and enforcing least-privilege runtime constraints through minimal/distroless images, non-root execution, read-only filesystems, dropped Linux capabilities, secure build-time secret handling, and automated CVE scanning.',
      whyNeeded:
        'Default Docker containers run as UID 0 (`root`), mount a writable root filesystem, retain dangerous Linux capabilities, and inherit OS utilities like `curl`, `apt`, and `/bin/sh`—turning minor RCE bugs into severe breaches.',
      howItWorksInternally:
        'Linux enforces container isolation via namespaces (PID, NET, MNT, UTS, IPC, USER) and cgroups (CPU/memory limits), while seccomp filters block risky syscalls and Linux capabilities partition root power into granular units (like `NET_BIND_SERVICE`, `CHOWN`, `SYS_ADMIN`). Dropping all capabilities (`--cap-drop=ALL`) and setting `--security-opt=no-new-privileges:true` removes privilege escalation vectors inside the kernel even if a setuid binary is present. Meanwhile, BuildKit `--mount=type=secret` mounts secrets into tmpfs strictly for a single `RUN` step so zero secret bytes are persisted into image layers.',
      architecture:
        'Build Time (BuildKit Secret Mounts + Distroless/Alpine + USER 65532) -> Scan Gate (Trivy/Docker Scout fail on CRITICAL/HIGH) -> Runtime Guardrails (read_only FS, tmpfs /tmp, cap_drop: ALL, no-new-privileges).',
      components: [
        { name: 'Non-Root User (UID >= 1000 / 65532)', role: 'Ensures the application process cannot modify system binaries or gain host root easily if escaped.' },
        { name: 'Read-Only Root Filesystem', role: 'Prevents attackers from writing malicious binaries or tampering with app code at runtime; writable scratch data goes to `/tmp` tmpfs.' },
        { name: 'Distroless Images', role: 'Google-maintained images (`gcr.io/distroless/...`) containing only the app and its language runtime—no shell, no `curl`, no package manager.' },
        { name: 'BuildKit Secret Mounts', role: 'Injects npm/PyPI/Git tokens temporarily during `docker build` without leaking them into `docker history` or image layers.' },
        { name: 'Vulnerability Scanners (Trivy / Docker Scout)', role: 'Scan OS packages and language lockfiles for known CVEs and fail CI pipelines on fixable HIGH/CRITICAL issues.' },
      ],
      realWorldUseCases: [
        'Blocking a pull request in CI when Trivy detects a critical OpenSSL or glibc vulnerability with an available fix.',
        'Passing SOC 2 / PCI-DSS audits by running production APIs as UID `65532` on `gcr.io/distroless/nodejs22-debian12` with `readOnlyRootFilesystem: true`.',
        'Downloading private npm packages during build using `--secret id=npmrc,src=$HOME/.npmrc` without leaving tokens in image layers.',
        'Eliminating Living-off-the-Land attacks (no `sh`, `wget`, or `nc` inside distroless containers).',
      ],
      detailedExplanation:
        'Avoid passing secrets via `ARG` or `ENV` in a Dockerfile: `ARG` values appear in plain text inside `docker history`, and `ENV` values persist inside the final image config JSON forever. Always use BuildKit secret mounts (`RUN --mount=type=secret,id=token ...`) for build-time credentials and inject runtime secrets via environment/secret files at container startup. When enabling `read_only: true`, identify legitimate write paths (like `/tmp`, `/var/cache/nginx`, or framework caches) and mount them as small `tmpfs` volumes.',
      practicalImplementation:
        'Install Trivy locally in WSL2 or run it via its official container (`aquasec/trivy`) so zero extra host setup is needed. Integrate `--exit-code 1 --ignore-unfixed --severity CRITICAL,HIGH` as a CI quality gate, and pair every hardened image with runtime flags (`--read-only --tmpfs /tmp --cap-drop ALL --security-opt no-new-privileges`).',
      commands: [
        {
          command: 'docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --ignore-unfixed taskpulse-api:1.0.0',
          description: 'Scan a local Docker image for fixable HIGH/CRITICAL CVEs using Trivy',
          explanation: 'Runs Trivy inside a container without polluting your WSL2 host; exits non-zero if you add `--exit-code 1`.',
          expectedOutput: 'taskpulse-api:1.0.0 (alpine 3.20)\nTotal: 0 (HIGH: 0, CRITICAL: 0)',
        },
        {
          command: 'docker run --rm --read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges:true -p 3000:3000 taskpulse-api:1.0.0',
          description: 'Run a hardened container with minimal Linux privileges',
          explanation: 'Enforces read-only rootfs, RAM-backed `/tmp`, drops all Linux capabilities, and blocks setuid privilege escalation.',
          expectedOutput: 'Server listening on port 3000',
        },
        {
          command: 'docker build --secret id=npmrc,src=$HOME/.npmrc -t private-api:1.0.0 .',
          description: 'Pass build-time secrets safely with BuildKit',
          explanation: 'Exposes the secret only to the `RUN --mount=type=secret` instruction in tmpfs—never written to any image layer.',
          expectedOutput: 'Successfully built private-api:1.0.0',
        },
        {
          command: 'docker run --rm --entrypoint "" taskpulse-api:1.0.0 id || docker inspect --format "{{.Config.User}}" taskpulse-api:1.0.0',
          description: 'Verify non-root user configuration',
          explanation: 'Confirms the container does not run as UID 0 (`root`). For distroless images without `id`, inspect `.Config.User`.',
          expectedOutput: 'appuser (or 65532)',
        },
      ],
      configurationExamples: [
        {
          title: 'Hardened Distroless Dockerfile with Secret Mount',
          filename: 'Dockerfile.distroless',
          language: 'dockerfile',
          code: `# syntax=docker/dockerfile:1.7
FROM node:22-bookworm-slim AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=secret,id=npmrc,target=/root/.npmrc,required=false \\
    --mount=type=cache,target=/root/.npm \\
    npm ci
COPY tsconfig.json ./
COPY src ./src
RUN npm run build && npm prune --omit=dev

FROM gcr.io/distroless/nodejs22-debian12:nonroot AS runtime
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/package.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
USER nonroot
EXPOSE 3000
CMD ["dist/index.js"]`,
          explanation: 'Uses BuildKit secret mount for optional private registries and deploys into Google Distroless `nonroot` (UID 65532) with no shell or package manager.',
        },
        {
          title: 'Compose Security Hardening Snippet',
          filename: 'compose.security.yaml',
          language: 'yaml',
          code: `services:
  api:
    image: taskpulse-api:1.0.0
    user: "65532:65532"
    read_only: true
    tmpfs:
      - /tmp:size=64m,noexec,nosuid
    cap_drop:
      - ALL
    security_opt:
      - no-new-privileges:true`,
          explanation: 'Applies defense-in-depth runtime restrictions directly inside Docker Compose.',
        },
      ],
      commonErrors: [
        {
          error: 'Application crashes with `EROFS: read-only file system`',
          cause: 'The app or runtime attempts to write logs, temp files, or cache data to a path inside the read-only container filesystem.',
          fix: 'Log to stdout/stderr (12-factor pattern) and mount a `tmpfs` volume for legitimate scratch directories such as `/tmp`.',
        },
        {
          error: 'Non-root Nginx fails with `bind() to 0.0.0.0:80 failed (13: Permission denied)`',
          cause: 'Unprivileged users cannot bind to privileged ports below 1024 without `NET_BIND_SERVICE`.',
          fix: 'Listen on an unprivileged port such as `8080` inside the container (use `nginxinc/nginx-unprivileged:1.27-alpine`) and map `80:8080` externally if needed.',
        },
        {
          error: 'Secret value leaks in `docker history` output',
          cause: 'Secret was passed via `ARG API_TOKEN=...` or copied via `COPY .npmrc .`.',
          fix: 'Remove the secret from `ARG`/`COPY`, rotate the exposed credential immediately, and switch to `RUN --mount=type=secret`.',
        },
      ],
      troubleshooting: [
        'Use `docker scout quickview <image>` or Trivy to compare CVE counts between `node:22`, `node:22-alpine`, and `gcr.io/distroless/nodejs22-debian12`.',
        'To debug a distroless container that has no shell, use Kubernetes ephemeral debug containers (`kubectl debug`) or temporarily switch to the `:debug` distroless tag.',
        'Scan your Dockerfile itself for misconfigurations using `aquasec/trivy config .`.',
      ],
      securityBestPractices: [
        'Never bake secrets, private keys, or `.env` files into any image layer; even deleting them in the next line leaves them readable.',
        'Always run containers as a non-root UID, drop `ALL` capabilities, and set `no-new-privileges:true`.',
        'Scan images both in CI before push and continuously in the registry (ECR Inspector / Microsoft Defender for Containers) to catch newly disclosed CVEs.',
      ],
      awsExamples: {
        title: 'Amazon ECR Enhanced Scanning with AWS Inspector',
        description: 'AWS Inspector continuously re-scans images in ECR for both OS and programming language package vulnerabilities as new CVEs are published.',
        example: 'aws ecr describe-image-scan-findings --repository-name taskpulse-api --image-id imageTag=1.0.0',
      },
      azureEquivalents: {
        title: 'Microsoft Defender for Containers on ACR',
        description: 'Automatically scans every image pushed to Azure ACR and reports actionable remediation recommendations inside Microsoft Defender for Cloud.',
        example: 'az security assessment list --query "[?contains(displayName, \'container\')].{Name:displayName,Status:status.code}"',
      },
      interviewQuestions: [
        {
          question: 'If you pass an API key via `ARG` and never use `ENV`, can someone still extract it from the built image?',
          answer: 'Yes. `ARG` values used during `RUN` instructions are recorded inside the image build history (`docker history --no-trunc`). Anyone with pull access to the image can read it. Always use BuildKit secret mounts (`--mount=type=secret`) so secrets stay in ephemeral tmpfs during build and never touch image metadata or layers.',
        },
        {
          question: 'How do you troubleshoot a crashed distroless container when it has no shell (`sh`/`bash`)?',
          answer: 'First inspect stdout/stderr logs (`docker logs` or `kubectl logs --previous`) and exit codes (`docker inspect`). For live filesystem/process inspection, in Kubernetes use an ephemeral debug container (`kubectl debug -it <pod> --image=busybox --target=<container>`), or temporarily reproduce with the `:debug` variant of the distroless image in a non-prod environment.',
        },
      ],
      practicalAssignment: {
        title: 'Scan and Harden with Trivy',
        objective: 'Compare CVE counts across base images and enforce read-only + non-root runtime constraints.',
        steps: [
          'Run Trivy against your original single-stage `node:22` image and record HIGH/CRITICAL counts.',
          'Run Trivy against your multi-stage `alpine` or `distroless` image and compare counts.',
          'Run the hardened image with `--read-only --tmpfs /tmp --cap-drop=ALL --security-opt=no-new-privileges:true`.',
          'Confirm the `/health` endpoint returns HTTP 200 under full hardening.',
        ],
        deliverable: 'Trivy scan summary before/after and proof that the hardened container stays healthy with read-only rootfs.',
        estimatedMinutes: 25,
      },
    },
  ],
  lab: {
    id: 'day07-lab',
    dayNumber: 7,
    title: 'Multi-Container Optimization, Hardening & Registry Lab (WSL2)',
    objective:
      'Build a hardened, multi-stage TaskPulse stack (Nginx unprivileged frontend, Node.js API, PostgreSQL, Redis) with Docker Compose, scan images with Trivy, tag immutably, and push to Docker Hub (with optional AWS ECR cleanup).',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu 24.04 WSL2 + VS Code + 16 GB RAM. Keep all files inside your Linux WSL2 home directory (`~/devops-labs/day07`)—never under `/mnt/c/`—to preserve fast I/O and POSIX permissions. Cap WSL2 memory in `%UserProfile%\\.wslconfig` (e.g., `memory=8GB`, `swap=2GB`) if Docker Desktop runs alongside VS Code.',
    prerequisites: [
      'Docker Engine / Docker Desktop with WSL2 backend enabled and BuildKit + Compose v2 (`docker compose version`).',
      'Git and `jq` installed in Ubuntu WSL2 (`sudo apt-get update && sudo apt-get install -y git jq`).',
      'Free Docker Hub account with a Personal Access Token (optional: AWS CLI configured for ECR).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create WSL2 Workspace and Verify Toolchain',
        instruction: 'Create your Day 7 directory on the native Linux filesystem and confirm Docker Compose v2 and BuildKit are active.',
        command: 'mkdir -p ~/devops-labs/day07/{api/src,web} && cd ~/devops-labs/day07 && docker version --format "{{.Server.Version}}" && docker compose version',
        expectedOutput: '27.x.x\nDocker Compose version v2.x.x',
        explanation: 'Working inside `~/` avoids the severe cross-OS bind-mount overhead of `/mnt/c/` on WSL2.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Author Minimal TaskPulse API and Hardened Multi-Stage Dockerfile',
        instruction: 'Create `api/package.json`, `api/src/server.js`, `.dockerignore`, and a multi-stage non-root Dockerfile using `node:22-alpine`.',
        command: 'cat <<\'EOF\' > api/package.json\n{"name":"taskpulse-api","version":"1.0.0","main":"src/server.js","scripts":{"start":"node src/server.js"}}\nEOF\ncat <<\'EOF\' > api/src/server.js\nconst http = require("http");\nconst port = process.env.PORT || 3000;\nconst server = http.createServer((req, res) => {\n  if (req.url === "/health") {\n    res.writeHead(200, {"Content-Type": "application/json"});\n    return res.end(JSON.stringify({status: "ok", dbHost: process.env.DB_HOST, version: process.env.APP_VERSION || "1.0.0"}));\n  }\n  res.writeHead(200, {"Content-Type": "application/json"});\n  res.end(JSON.stringify({service: "taskpulse-api", message: "Hello from hardened container"}));\n});\nserver.listen(port, () => console.log("API listening on " + port));\nEOF\ncat <<\'EOF\' > api/.dockerignore\nnode_modules\n.git\n.env\n*.log\nEOF\ncat <<\'EOF\' > api/Dockerfile\n# syntax=docker/dockerfile:1.7\nFROM node:22-alpine AS base\nWORKDIR /app\nCOPY package.json ./\nRUN addgroup -S appgroup && adduser -S appuser -G appgroup\n\nFROM base AS runtime\nARG APP_VERSION=1.0.0\nARG GIT_SHA=local\nLABEL org.opencontainers.image.version="${APP_VERSION}" org.opencontainers.image.revision="${GIT_SHA}"\nENV NODE_ENV=production APP_VERSION=${APP_VERSION}\nCOPY --chown=appuser:appgroup src ./src\nUSER appuser\nEXPOSE 3000\nHEALTHCHECK --interval=10s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:3000/health || exit 1\nCMD ["node", "src/server.js"]\nEOF',
        expectedOutput: 'Files created in ~/devops-labs/day07/api/',
        explanation: 'Demonstrates non-root user creation, OCI provenance labels, `.dockerignore`, and a built-in container healthcheck.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 3,
        title: 'Create Unprivileged Nginx Reverse Proxy',
        instruction: 'Add a lightweight Nginx configuration and Dockerfile running on unprivileged port `8080`.',
        command: 'cat <<\'EOF\' > web/default.conf\nserver {\n  listen 8080;\n  location /api/ {\n    proxy_pass http://api:3000/;\n  }\n  location / {\n    default_type text/plain;\n    return 200 "TaskPulse Web (Nginx unprivileged)\\n";\n  }\n}\nEOF\ncat <<\'EOF\' > web/Dockerfile\nFROM nginxinc/nginx-unprivileged:1.27-alpine\nCOPY default.conf /etc/nginx/conf.d/default.conf\nEXPOSE 8080\nEOF',
        expectedOutput: 'Files created in ~/devops-labs/day07/web/',
        explanation: 'Using `nginx-unprivileged` avoids running the web proxy as root or binding to privileged port 80.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 4,
        title: 'Write compose.yaml with Internal Network, Volumes & RAM Limits',
        instruction: 'Create `.env` and `compose.yaml` with health-gated startup and hardened runtime flags.',
        command: 'cat <<\'EOF\' > .env\nPOSTGRES_DB=taskpulse\nPOSTGRES_USER=appuser\nPOSTGRES_PASSWORD=StrongLocalPass2026!\nEOF\ncat <<\'EOF\' > compose.yaml\nname: taskpulse-day07\nservices:\n  postgres:\n    image: postgres:16-alpine\n    environment:\n      POSTGRES_DB: ${POSTGRES_DB}\n      POSTGRES_USER: ${POSTGRES_USER}\n      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?required}\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n    networks: [backend]\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER} -d ${POSTGRES_DB}"]\n      interval: 5s\n      timeout: 3s\n      retries: 10\n    mem_limit: 512m\n  redis:\n    image: redis:7-alpine\n    networks: [backend]\n    healthcheck:\n      test: ["CMD", "redis-cli", "ping"]\n      interval: 5s\n      timeout: 3s\n      retries: 5\n    mem_limit: 128m\n  api:\n    build: ./api\n    image: taskpulse-api:1.0.0\n    environment:\n      DB_HOST: postgres\n      REDIS_HOST: redis\n    depends_on:\n      postgres: { condition: service_healthy }\n      redis: { condition: service_healthy }\n    networks: [frontend, backend]\n    read_only: true\n    tmpfs: [/tmp]\n    cap_drop: [ALL]\n    security_opt: [no-new-privileges:true]\n    mem_limit: 256m\n  web:\n    build: ./web\n    image: taskpulse-web:1.0.0\n    ports: ["8080:8080"]\n    depends_on:\n      api: { condition: service_healthy }\n    networks: [frontend]\n    mem_limit: 128m\nnetworks:\n  frontend:\n  backend:\n    internal: true\nvolumes:\n  pgdata:\nEOF',
        expectedOutput: 'compose.yaml and .env created',
        explanation: 'Isolates Postgres and Redis inside an internal network, enforces `read_only`, `cap_drop: ALL`, and caps memory safely for 16 GB WSL2.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 5,
        title: 'Launch Stack and Verify Health + Persistence',
        instruction: 'Validate Compose config, build and start all 4 services, wait for healthy status, and curl through Nginx.',
        command: 'docker compose config -q && docker compose up -d --build --wait && curl -s http://localhost:8080/api/health',
        expectedOutput: '{"status":"ok","dbHost":"postgres","version":"1.0.0"}',
        explanation: 'Confirms Compose DNS resolution, read-only rootfs compatibility, health-gated startup, and reverse proxy routing.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 6,
        title: 'Scan Hardened Image with Trivy',
        instruction: 'Run Trivy against `taskpulse-api:1.0.0` to inspect any fixable HIGH or CRITICAL vulnerabilities.',
        command: 'docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --ignore-unfixed taskpulse-api:1.0.0',
        expectedOutput: 'Report Summary table showing taskpulse-api:1.0.0 vulnerability count',
        explanation: 'Establishes a local security scan habit matching CI/CD gates.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 7,
        title: 'Tag Immutably and Push to Registry (Docker Hub)',
        instruction: 'Replace `<YOUR_USER>` with your Docker Hub username, log in with a PAT, tag with SemVer + SHA, and push.',
        command: 'export DH_USER=<YOUR_USER>\nexport SHA=$(date +%Y%m%d)\ndocker tag taskpulse-api:1.0.0 $DH_USER/taskpulse-api:1.0.0\ndocker tag taskpulse-api:1.0.0 $DH_USER/taskpulse-api:sha-$SHA\ndocker login -u $DH_USER && docker push $DH_USER/taskpulse-api:1.0.0 && docker push $DH_USER/taskpulse-api:sha-$SHA',
        expectedOutput: '1.0.0: digest: sha256:... size: ...\nsha-2026xxxx: digest: sha256:... size: ...',
        explanation: 'Both tags point to the exact same immutable digest in the remote registry.',
        environment: 'DOCKER',
      },
      {
        stepNumber: 8,
        title: 'Clean Up Local Stack (Optional Volume Wipe)',
        instruction: 'Stop containers and networks after verifying everything; run `down -v` only when finished with the lab.',
        command: 'docker compose down -v && docker system df',
        expectedOutput: 'Containers and networks removed; disk usage summary printed',
        explanation: 'Frees WSL2 memory and verifies how much disk space images, containers, and build cache consume.',
        environment: 'WSL2_LOCAL',
      },
    ],
    verificationSteps: [
      {
        check: 'All 4 services reached healthy/running state',
        command: 'docker compose ps --format "table {{.Service}}\\t{{.State}}\\t{{.Status}}"',
        expected: 'postgres, redis, api show (healthy); web shows Up',
      },
      {
        check: 'API runs as non-root user with read-only rootfs',
        command: 'docker compose exec api sh -c "id; touch /test 2>&1 || true"',
        expected: 'uid=100(appuser) ... Read-only file system',
      },
      {
        check: 'Reverse proxy routes /api/health to API container',
        command: 'curl -fsS http://localhost:8080/api/health',
        expected: '{"status":"ok","dbHost":"postgres","version":"1.0.0"}',
      },
      {
        check: 'PostgreSQL is unreachable directly from host',
        command: 'docker compose port postgres 5432 || echo "Not exposed (good)"',
        expected: 'Not exposed (good)',
      },
    ],
    commonFailures: [
      {
        error: 'Port `8080` is already allocated',
        cause: 'Another local service or container is bound to host port `8080`.',
        fix: 'Change `ports: ["8081:8080"]` in `compose.yaml` and curl `http://localhost:8081/api/health`.',
      },
      {
        error: 'Docker daemon permission denied in WSL2',
        cause: 'User lacks membership in the `docker` group or WSL integration is toggled off in Docker Desktop.',
        fix: 'Enable Ubuntu integration under Docker Desktop -> Settings -> Resources -> WSL Integration, or add your user with `sudo usermod -aG docker $USER`.',
      },
      {
        error: 'WSL2 runs sluggishly during builds',
        cause: 'Unbounded Linux cache or project located under `/mnt/c/`.',
        fix: 'Move the folder to `~/devops-labs/day07` and configure `%UserProfile%\\.wslconfig` with `memory=8GB`.',
      },
    ],
    troubleshooting: [
      'Run `docker compose logs -f api` if `web` hangs waiting for `api` to become healthy.',
      'Use `docker inspect taskpulse-day07-api-1 --format "{{json .HostConfig.CapDrop}}"` to confirm `["ALL"]` is applied.',
      'Reclaim old build caches anytime with `docker builder prune --filter "until=48h"`.',
    ],
    checklist: [
      { id: 'd7-c1', text: 'Created hardened multi-stage Dockerfile with .dockerignore and non-root user' },
      { id: 'd7-c2', text: 'Launched 4-container Compose stack with internal backend network and named volume' },
      { id: 'd7-c3', text: 'Verified read-only root filesystem and dropped Linux capabilities on the API' },
      { id: 'd7-c4', text: 'Scanned image with Trivy and documented HIGH/CRITICAL counts' },
      { id: 'd7-c5', text: 'Tagged image with both SemVer and SHA and pushed to a registry (cleaned up any paid cloud repo)' },
    ],
    downloadableFiles: [
      {
        filename: 'compose.yaml',
        language: 'yaml',
        description: 'Complete hardened 4-container TaskPulse Compose specification',
        content: `name: taskpulse-day07
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: \${POSTGRES_DB:-taskpulse}
      POSTGRES_USER: \${POSTGRES_USER:-appuser}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?Set POSTGRES_PASSWORD}
    volumes:
      - pgdata:/var/lib/postgresql/data
    networks: [backend]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U \${POSTGRES_USER:-appuser} -d \${POSTGRES_DB:-taskpulse}"]
      interval: 5s
      timeout: 3s
      retries: 10
    mem_limit: 512m
  redis:
    image: redis:7-alpine
    networks: [backend]
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 3s
      retries: 5
    mem_limit: 128m
  api:
    build: ./api
    image: taskpulse-api:1.0.0
    environment:
      DB_HOST: postgres
      REDIS_HOST: redis
    depends_on:
      postgres: { condition: service_healthy }
      redis: { condition: service_healthy }
    networks: [frontend, backend]
    read_only: true
    tmpfs: [/tmp]
    cap_drop: [ALL]
    security_opt: [no-new-privileges:true]
    mem_limit: 256m
  web:
    build: ./web
    image: taskpulse-web:1.0.0
    ports: ["8080:8080"]
    depends_on:
      api: { condition: service_healthy }
    networks: [frontend]
    mem_limit: 128m
networks:
  frontend:
  backend:
    internal: true
volumes:
  pgdata:`,
      },
      {
        filename: 'ecr-lifecycle-policy.json',
        language: 'json',
        description: 'AWS ECR lifecycle cleanup policy template',
        content: `{
  "rules": [
    {
      "rulePriority": 1,
      "description": "Expire untagged images older than 1 day",
      "selection": { "tagStatus": "untagged", "countType": "sinceImagePushed", "countUnit": "days", "countNumber": 1 },
      "action": { "type": "expire" }
    },
    {
      "rulePriority": 2,
      "description": "Keep last 5 tagged releases",
      "selection": { "tagStatus": "tagged", "tagPrefixList": ["v", "1."], "countType": "imageCountMoreThan", "countNumber": 5 },
      "action": { "type": "expire" }
    }
  ]
}`,
      },
    ],
  },
  project: {
    title: 'Build and Publish a Multi-Container Application (TaskPulse)',
    summary:
      'Package a full multi-container TaskPulse web application (Nginx frontend, REST API, PostgreSQL database, Redis cache) with multi-stage Dockerfiles, strict security hardening, Docker Compose orchestration, automated Trivy scanning, and immutable publishing to Docker Hub, AWS ECR, or Azure ACR.',
    estimatedMinutes: 120,
    deliverables: [
      'Git repository containing `api/`, `web/`, `compose.yaml`, `.env.example`, and `.dockerignore` files.',
      'Hardened multi-stage Dockerfiles using non-root users, OCI labels, and healthchecks.',
      'Trivy scan report proving 0 unpatched CRITICAL vulnerabilities (or documented mitigations).',
      'Published immutable SemVer + Git SHA tags on Docker Hub, AWS ECR, or Azure ACR with lifecycle/cleanup documentation.',
      'README.md documenting architecture, local startup, persistence verification, and registry cleanup.',
    ],
    repositoryStructure: `taskpulse-containers/
├── .env.example
├── .gitignore
├── compose.yaml
├── README.md
├── ecr-lifecycle-policy.json
├── api/
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── package.json
│   └── src/
│       └── server.js
└── web/
    ├── .dockerignore
    ├── Dockerfile
    ├── default.conf
    └── index.html`,
    instructions: [
      'Scaffold the repository inside WSL2 (`~/devops-labs/taskpulse-containers`) and initialize Git.',
      'Implement multi-stage Dockerfiles for both `api` (non-root Alpine/Distroless) and `web` (`nginx-unprivileged:1.27-alpine`).',
      'Configure `compose.yaml` with `frontend` and `internal: true` `backend` networks, named volume `pgdata`, health-gated `depends_on`, read-only rootfs, `cap_drop: [ALL]`, and memory limits.',
      'Run `docker compose up -d --build --wait`, insert data into PostgreSQL, tear down with `docker compose down`, bring back up, and verify persistence.',
      'Scan both built images with Trivy (`HIGH,CRITICAL`) and verify no secrets exist in `docker history`.',
      'Tag images with both `1.0.0` and `sha-<git-short-sha>`, push to Docker Hub (or temporary ECR/ACR repo), record the SHA-256 digest, and remove any paid cloud resources afterward.',
    ],
    starterFiles: [
      {
        filename: 'api/Dockerfile',
        language: 'dockerfile',
        description: 'Multi-stage hardened API Dockerfile',
        content: `# syntax=docker/dockerfile:1.7
FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json ./
COPY src ./src

FROM node:22-alpine AS runtime
ARG APP_VERSION=1.0.0
ARG GIT_SHA=dev
LABEL org.opencontainers.image.title="taskpulse-api" \\
      org.opencontainers.image.version="\${APP_VERSION}" \\
      org.opencontainers.image.revision="\${GIT_SHA}"
ENV NODE_ENV=production
WORKDIR /app
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
COPY --from=builder --chown=appuser:appgroup /app/package.json ./
COPY --from=builder --chown=appuser:appgroup /app/src ./src
USER appuser
EXPOSE 3000
HEALTHCHECK --interval=15s --timeout=3s --retries=3 CMD wget -qO- http://127.0.0.1:3000/health || exit 1
CMD ["node", "src/server.js"]`,
      },
      {
        filename: 'web/index.html',
        language: 'html',
        description: 'Minimal frontend page verifying API proxy connectivity',
        content: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>TaskPulse</title></head>
<body>
  <h1>TaskPulse Multi-Container App</h1>
  <pre id="out">Checking API...</pre>
  <script>
    fetch('/api/health').then(r => r.json()).then(d => {
      document.getElementById('out').textContent = JSON.stringify(d, null, 2);
    });
  </script>
</body>
</html>`,
      },
      {
        filename: '.gitignore',
        language: 'gitignore',
        description: 'Prevent secrets and local artifacts from entering Git',
        content: `.env
*.log
node_modules/
dist/`,
      },
    ],
    evaluationCriteria: [
      'Final API and Web images are under 180 MB and 60 MB respectively with zero dev/build artifacts.',
      '`.dockerignore` exists for every build context and `.env` is excluded from Git.',
      'Both app containers run as non-root with zero exposed database/cache ports on the host.',
      'Database records survive `docker compose down` + `docker compose up -d`.',
      'Trivy scan passes cleanly or documents upstream unfixed CVEs.',
      'Remote registry contains immutable SemVer + Git SHA tags pointing to identical digests, and any cloud test resources are deleted.',
    ],
  },
  assessment: {
    dayNumber: 7,
    passingScore: 70,
    mcqs: [
      {
        id: 'd7-mcq-01',
        topic: 'Multi-Stage Builds',
        question: 'What is the primary benefit of a multi-stage Dockerfile?',
        options: [
          'It automatically deploys containers to Kubernetes clusters.',
          'It keeps build SDKs out of the final runtime image, shrinking size and attack surface.',
          'It encrypts environment variables inside Docker Hub.',
          'It allows a single container to run multiple Linux kernels.',
        ],
        correctIndex: 1,
        explanation: 'Multi-stage builds compile in a builder stage and copy only runtime artifacts into a minimal final stage.',
      },
      {
        id: 'd7-mcq-02',
        topic: 'Layer Caching',
        question: 'Which Dockerfile ordering maximizes layer cache hits for a Node.js application?',
        options: [
          'COPY . . followed by COPY package.json ./ and RUN npm ci',
          'RUN npm ci followed by COPY package*.json ./',
          'COPY package*.json ./ followed by RUN npm ci and then COPY src ./src',
          'ENV NODE_ENV=production placed on the very last line only',
        ],
        correctIndex: 2,
        explanation: 'Copying lockfiles and installing dependencies before copying frequently changing source code prevents reinstalling packages on every code edit.',
      },
      {
        id: 'd7-mcq-03',
        topic: 'Build Context',
        question: 'What is the purpose of a `.dockerignore` file?',
        options: [
          'It tells Docker Compose which services not to start.',
          'It excludes unnecessary or sensitive files from the build context sent to the Docker daemon.',
          'It hides vulnerable CVEs from Trivy scans.',
          'It marks image layers as read-only at runtime.',
        ],
        correctIndex: 1,
        explanation: '`.dockerignore` prevents `.git`, `node_modules`, `.env`, and logs from slowing builds, invalidating caches, or leaking into images.',
      },
      {
        id: 'd7-mcq-04',
        topic: 'UnionFS Layers',
        question: 'Why does adding `RUN rm -rf /var/cache/apk/*` as a separate instruction fail to shrink an image?',
        options: [
          'Docker ignores `rm` commands during builds.',
          'Previous image layers are immutable; the delete only adds a whiteout marker in a new layer.',
          'Alpine Linux recreates the cache on every container boot.',
          'BuildKit compresses deleted files into metadata.',
        ],
        correctIndex: 1,
        explanation: 'Bytes written in layer N remain inside layer N forever; cleanup must occur in the same `RUN` instruction.',
      },
      {
        id: 'd7-mcq-05',
        topic: 'Base Images',
        question: 'Which characteristic best describes a Google Distroless container image?',
        options: [
          'Includes bash, curl, and apt for rapid debugging',
          'Contains only the application and runtime dependencies with no shell or package manager',
          'Requires root privileges to start any workload',
          'Automatically bundles PostgreSQL for local testing',
        ],
        correctIndex: 1,
        explanation: 'Distroless strips shells and OS package tools to dramatically reduce attack surface and CVEs.',
      },
      {
        id: 'd7-mcq-06',
        topic: 'Base Images',
        question: 'Why might a Python or Node.js app with native C extensions fail on `alpine` base images?',
        options: [
          'Alpine lacks TCP networking support.',
          'Alpine uses musl libc instead of glibc, causing incompatibilities with prebuilt glibc binaries.',
          'Alpine prohibits non-root users.',
          'Alpine does not support environment variables.',
        ],
        correctIndex: 1,
        explanation: 'Prebuilt wheels/binaries commonly target glibc; Debian Slim solves this cleanly when native compilation is impractical.',
      },
      {
        id: 'd7-mcq-07',
        topic: 'Docker Compose',
        question: 'How do two containers on the same user-defined Docker Compose network discover each other?',
        options: [
          'Via `localhost` and their internal container port',
          'Via the Compose service name resolved by Docker embedded DNS (`127.0.0.11`)',
          'By hardcoding the WSL2 host IP address',
          'Via `/etc/fstab` entries',
        ],
        correctIndex: 1,
        explanation: 'Every user-defined bridge network provides DNS resolution using service names.',
      },
      {
        id: 'd7-mcq-08',
        topic: 'Docker Compose',
        question: 'What does `depends_on: { postgres: { condition: service_healthy } }` guarantee?',
        options: [
          'PostgreSQL data will never be deleted.',
          'Compose waits until the PostgreSQL healthcheck passes before starting the dependent service.',
          'PostgreSQL traffic is encrypted with TLS.',
          'Compose exposes port 5432 to the public internet.',
        ],
        correctIndex: 1,
        explanation: 'Without `condition: service_healthy`, Compose only waits for container start, not readiness.',
      },
      {
        id: 'd7-mcq-09',
        topic: 'Persistent Storage',
        question: 'Which storage option is safest and fastest for PostgreSQL data under Docker Compose on WSL2?',
        options: [
          'Bind mount to `/mnt/c/pgdata`',
          'Container writable layer with no mount',
          'Docker named volume stored inside the Linux filesystem',
          'tmpfs RAM disk',
        ],
        correctIndex: 2,
        explanation: 'Named volumes stay on native WSL2 ext4 storage, survive container recreation, and preserve POSIX permissions and fsync safety.',
      },
      {
        id: 'd7-mcq-10',
        topic: 'Docker Compose',
        question: 'What happens to a named volume when you run `docker compose down` (without flags)?',
        options: [
          'It is permanently deleted immediately.',
          'It is preserved on disk so data survives container recreation.',
          'It is uploaded to Docker Hub.',
          'It is converted into a bind mount.',
        ],
        correctIndex: 1,
        explanation: 'Only `docker compose down -v` removes named volumes.',
      },
      {
        id: 'd7-mcq-11',
        topic: 'Environment Variables',
        question: 'Which command properly applies edits made to `.env` in a running Docker Compose stack?',
        options: [
          'docker compose restart',
          'docker compose pause && docker compose unpause',
          'docker compose up -d',
          'docker compose logs --tail 10',
        ],
        correctIndex: 2,
        explanation: 'Env vars are fixed at container creation time; `up -d` detects the change and recreates affected containers.',
      },
      {
        id: 'd7-mcq-12',
        topic: 'Registries',
        question: 'How long is an AWS ECR authorization token returned by `aws ecr get-login-password` valid?',
        options: ['15 minutes', '1 hour', '12 hours', '30 days'],
        correctIndex: 2,
        explanation: 'ECR temporary tokens expire after 12 hours and should be refreshed dynamically in scripts and CI.',
      },
      {
        id: 'd7-mcq-13',
        topic: 'Registries',
        question: 'Which Azure RBAC role grants pull-only access to Azure Container Registry for AKS nodes?',
        options: ['AcrDelete', 'Owner', 'AcrPull', 'Key Vault Administrator'],
        correctIndex: 2,
        explanation: '`AcrPull` follows least-privilege by allowing runtime clusters to pull images without push or delete rights.',
      },
      {
        id: 'd7-mcq-14',
        topic: 'Registries',
        question: 'Why should teams configure lifecycle policies on AWS ECR repositories?',
        options: [
          'To automatically rotate Kubernetes TLS certificates',
          'To expire untagged manifests and old dev builds so storage costs stay low',
          'To grant anonymous public pull access',
          'To convert Alpine images to Distroless',
        ],
        correctIndex: 1,
        explanation: 'Lifecycle rules keep repositories clean and eliminate creeping storage charges from forgotten layers.',
      },
      {
        id: 'd7-mcq-15',
        topic: 'Tagging',
        question: 'Why is deploying `:latest` to production considered an anti-pattern?',
        options: [
          'Docker refuses to run `:latest` on Linux.',
          'It is mutable, breaking reproducibility, Git commit traceability, and clean rollbacks.',
          'It doubles the container image size.',
          'It disables container healthchecks.',
        ],
        correctIndex: 1,
        explanation: 'Mutable tags can point to different digests over time, causing inconsistent deployments across nodes.',
      },
      {
        id: 'd7-mcq-16',
        topic: 'Tagging',
        question: 'Which image reference provides absolute cryptographic immutability?',
        options: [
          'myorg/api:latest',
          'myorg/api:prod',
          'myorg/api:1.2.0@sha256:9f2a8c...',
          'myorg/api:main',
        ],
        correctIndex: 2,
        explanation: 'Pinning by SHA-256 manifest digest guarantees bit-for-bit identical pulls even if tags are moved.',
      },
      {
        id: 'd7-mcq-17',
        topic: 'Security',
        question: 'Why must build-time secrets (like private npm tokens) NOT be passed via `ARG` in a Dockerfile?',
        options: [
          '`ARG` cannot be read inside `RUN` instructions.',
          '`ARG` values remain visible in `docker history` metadata.',
          '`ARG` only works on Windows containers.',
          '`ARG` automatically commits the secret to Git.',
        ],
        correctIndex: 1,
        explanation: 'Build arguments are recorded in image history; use BuildKit `RUN --mount=type=secret` instead.',
      },
      {
        id: 'd7-mcq-18',
        topic: 'Security',
        question: 'What happens if you combine `read_only: true` with an app that writes temporary files to `/tmp`?',
        options: [
          'Docker automatically disables `read_only`.',
          'The app fails with `EROFS` unless you mount `/tmp` as a writable `tmpfs` or volume.',
          'The files are written to the host `/etc` directory.',
          'The container switches to root user automatically.',
        ],
        correctIndex: 1,
        explanation: 'Read-only rootfs blocks all writes; mount small ephemeral `tmpfs` mounts for legitimate scratch paths like `/tmp`.',
      },
      {
        id: 'd7-mcq-19',
        topic: 'Security',
        question: 'Which Docker runtime flag drops elevated kernel privileges such as `NET_RAW` and `SYS_ADMIN`?',
        options: ['--privileged', '--cap-drop=ALL', '--network=host', '--rm'],
        correctIndex: 1,
        explanation: '`--cap-drop=ALL` removes all Linux capabilities, allowing you to add back only what is strictly needed.',
      },
      {
        id: 'd7-mcq-20',
        topic: 'Security',
        question: 'What does running `trivy image --ignore-unfixed --severity HIGH,CRITICAL` accomplish?',
        options: [
          'Automatically upgrades your Dockerfile base image',
          'Filters scan findings to actionable HIGH/CRITICAL CVEs that have published patches',
          'Disables all Linux capabilities on the container',
          'Publishes an SBOM directly to Docker Hub',
        ],
        correctIndex: 1,
        explanation: 'Focusing on fixable HIGH/CRITICAL vulnerabilities reduces alert fatigue while blocking genuinely remediable risk.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd7-tq-01',
        topic: 'Multi-Stage Builds',
        question: 'Walk through how you would convert a 1.1 GB single-stage TypeScript/Node.js Dockerfile into a lean production image under 150 MB.',
        modelAnswer: 'Split the Dockerfile into `deps` (copies `package*.json`, runs `npm ci` with BuildKit cache mount), `builder` (copies source, runs `npm run build`, then `npm prune --omit=dev`), and `runtime` (starts from `node:22-alpine` or `gcr.io/distroless/nodejs22-debian12`, creates/uses non-root user, and copies only `package.json`, prod `node_modules`, and `dist/`). Add a strict `.dockerignore`.',
        keyPoints: ['`.dockerignore` hygiene', 'Separate dependency & compile stages', 'Prune devDependencies', 'Minimal runtime base + non-root user'],
      },
      {
        id: 'd7-tq-02',
        topic: 'Layer Caching',
        question: 'Explain how BuildKit invalidates layer cache and how `--mount=type=cache` improves CI build speed.',
        modelAnswer: 'BuildKit hashes each instruction, parent digest, and copied file contents. A single modified file invalidates that `COPY` layer and every subsequent layer. `--mount=type=cache` mounts a persistent package-manager cache (like `/root/.npm` or `/go/pkg/mod`) across builds without storing cache files in final layers, so even when `npm ci` reruns, downloads are served locally.',
        keyPoints: ['Content-addressable cache keys', 'Cascading invalidation', 'Persistent cache mounts excluded from final image'],
      },
      {
        id: 'd7-tq-03',
        topic: 'Base Images',
        question: 'Compare Alpine, Debian Slim, and Distroless base images in terms of size, compatibility, debugging, and security.',
        modelAnswer: 'Alpine (~7 MB) uses musl libc and BusyBox—very small and fast, occasional C-extension/DNS quirks. Debian Slim (~75 MB) uses glibc—high library compatibility, slightly larger CVE surface, easy shell debugging. Distroless (~20–50 MB) removes package managers and shells completely—lowest attack surface and fewest CVEs, harder ad-hoc debugging (requires logs or ephemeral debug containers).',
        keyPoints: ['musl vs glibc', 'Attack surface & CVE count', 'Shell availability for debugging', 'Selection criteria per runtime'],
      },
      {
        id: 'd7-tq-04',
        topic: 'Docker Compose',
        question: 'Why does network segmentation (`frontend` + `internal: true` `backend`) matter in Docker Compose?',
        modelAnswer: 'Putting every service on the default bridge allows a compromised web proxy to connect directly to PostgreSQL or Redis. Separating `frontend` (web <-> api) and `backend` with `internal: true` (api <-> postgres/redis) restricts lateral movement and blocks direct outbound internet access from the database tier.',
        keyPoints: ['Blast-radius containment', 'Dual-homed API gateway/backend', '`internal: true` blocks external egress'],
      },
      {
        id: 'd7-tq-05',
        topic: 'Persistent Storage',
        question: 'Compare named volumes, bind mounts, and tmpfs mounts, including one ideal use case for each.',
        modelAnswer: 'Named volumes are Docker-managed under `/var/lib/docker/volumes/` (ideal for PostgreSQL/MySQL data). Bind mounts expose an explicit host path (ideal for hot-reloading source code or read-only config injection). tmpfs stores ephemeral data purely in RAM (ideal for writable `/tmp` on read-only rootfs containers or temporary secrets).',
        keyPoints: ['Persistence lifecycle', 'WSL2 filesystem performance', 'RAM vs disk backing', 'Concrete use cases'],
      },
      {
        id: 'd7-tq-06',
        topic: 'Container Registries',
        question: 'Compare Docker Hub, AWS ECR, and Azure ACR for a team running multi-cloud workloads.',
        modelAnswer: 'Docker Hub excels for public open-source distribution but has pull rate limits and paid private tiers. AWS ECR integrates natively with IAM/IRSA, KMS, S3 durability, and Inspector scanning with pay-per-GB pricing. Azure ACR uses a single registry namespace with Entra ID RBAC, ACR Tasks remote builds, Defender scanning, and SKU-based billing (Basic/Standard/Premium with geo-replication).',
        keyPoints: ['Auth models (PAT vs IAM vs Entra ID)', 'Pricing model (per-GB vs SKU)', 'Scanning & lifecycle features'],
      },
      {
        id: 'd7-tq-07',
        topic: 'Image Tagging',
        question: 'Design a CI/CD image tagging and promotion policy that avoids rebuilding images per environment.',
        modelAnswer: 'On every merge to `main`, CI builds the image once, runs scans, attaches `sha-<7char>` (plus SemVer `vX.Y.Z` on release tags), and pushes to an immutable registry. Staging deploys that exact digest for verification; production promotes the identical `repo:tag@sha256:...` digest without rebuilding—ensuring tested binaries match production byte-for-byte.',
        keyPoints: ['Build once, promote many', 'Immutable SemVer + Git SHA tags', 'Digest pinning for production'],
      },
      {
        id: 'd7-tq-08',
        topic: 'Container Security',
        question: 'Explain why running as root inside a container is dangerous even though containers use namespaces.',
        modelAnswer: 'Without user namespace remapping, UID 0 inside the container maps directly to UID 0 on the host kernel. If an attacker discovers a kernel or runtime breakout vulnerability (or mounts the Docker socket or host filesystem), container root immediately translates to full host root compromise.',
        keyPoints: ['Shared kernel model', 'UID 0 mapping to host root', 'Mitigation via non-root UID + dropped caps'],
      },
      {
        id: 'd7-tq-09',
        topic: 'Secrets Management',
        question: 'Contrast passing secrets during `docker build` vs passing secrets at runtime.',
        modelAnswer: 'At build time, never use `ARG`/`ENV`/`COPY`; use BuildKit `RUN --mount=type=secret` so secrets live only in ephemeral tmpfs for one instruction. At runtime, inject secrets via orchestrator secret stores (Docker secrets, Kubernetes Secrets backed by AWS Secrets Manager/Azure Key Vault, or CSI Secrets Store Driver) rather than baking them into images.',
        keyPoints: ['BuildKit secret mounts', 'Avoiding layer leakage', 'External secret managers at runtime'],
      },
      {
        id: 'd7-tq-10',
        topic: 'Optimization',
        question: 'How would you verify your container stack stays well within a 16 GB RAM Windows + WSL2 laptop budget?',
        modelAnswer: 'Set explicit limits in `%UserProfile%\\.wslconfig` (e.g., `memory=8GB`, `swap=2GB`), add `mem_limit` per service in `compose.yaml`, keep projects on native ext4 (`~/`), monitor with `docker stats` and `docker system df`, and periodically prune stopped containers/build cache.',
        keyPoints: ['`.wslconfig` cap', 'Per-service `mem_limit`', 'Native ext4 I/O', '`docker stats` / `system df`'],
      },
    ],
    commandTasks: [
      {
        id: 'd7-cmd-01',
        topic: 'Multi-Stage Build',
        prompt: 'Build only up to the stage named `builder` in the current directory and tag it as `taskpulse-api:builder`.',
        expectedCommand: 'docker build --target builder -t taskpulse-api:builder .',
        acceptedPatterns: ['docker build --target builder -t taskpulse-api:builder .', 'docker buildx build --target builder -t taskpulse-api:builder .'],
        explanation: 'The `--target` flag stops BuildKit at a specified stage name.',
        hint: 'Use the `--target` option with `docker build`.',
      },
      {
        id: 'd7-cmd-02',
        topic: 'Docker Compose',
        prompt: 'Start all Docker Compose services in detached mode, rebuild images, and wait until all healthchecks pass.',
        expectedCommand: 'docker compose up -d --build --wait',
        acceptedPatterns: ['docker compose up -d --build --wait', 'docker compose up --build -d --wait'],
        explanation: '`--wait` blocks until healthchecks report healthy (Docker Compose v2).',
        hint: 'Combine `-d`, `--build`, and `--wait`.',
      },
      {
        id: 'd7-cmd-03',
        topic: 'AWS ECR Auth',
        prompt: 'Authenticate Docker CLI to AWS ECR in `us-east-1` for account `123456789012` without exposing the password in shell arguments.',
        expectedCommand: 'aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com',
        acceptedPatterns: ['aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin 123456789012.dkr.ecr.us-east-1.amazonaws.com'],
        explanation: 'Piping `get-login-password` into `--password-stdin` keeps tokens out of process lists and shell history.',
        hint: 'Pipe `aws ecr get-login-password` into `docker login --username AWS --password-stdin`.',
      },
      {
        id: 'd7-cmd-04',
        topic: 'Container Hardening',
        prompt: 'Run `taskpulse-api:1.0.0` detached with a read-only root filesystem, tmpfs at `/tmp`, and all Linux capabilities dropped.',
        expectedCommand: 'docker run -d --read-only --tmpfs /tmp --cap-drop=ALL taskpulse-api:1.0.0',
        acceptedPatterns: ['docker run -d --read-only --tmpfs /tmp --cap-drop=ALL taskpulse-api:1.0.0', 'docker run -d --read-only --tmpfs /tmp --cap-drop ALL taskpulse-api:1.0.0'],
        explanation: 'Combines immutable runtime filesystem, writable scratch mount, and zero Linux capabilities.',
        hint: 'Use `--read-only`, `--tmpfs /tmp`, and `--cap-drop=ALL`.',
      },
      {
        id: 'd7-cmd-05',
        topic: 'Vulnerability Scanning',
        prompt: 'Scan the local image `taskpulse-api:1.0.0` using the `aquasec/trivy:latest` container and fail/filter for fixable `HIGH,CRITICAL` CVEs.',
        expectedCommand: 'docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --ignore-unfixed taskpulse-api:1.0.0',
        acceptedPatterns: ['docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy:latest image --severity HIGH,CRITICAL --ignore-unfixed taskpulse-api:1.0.0', 'trivy image --severity HIGH,CRITICAL --ignore-unfixed taskpulse-api:1.0.0'],
        explanation: 'Mounting the Docker socket lets containerized Trivy inspect local daemon images.',
        hint: 'Pass `image --severity HIGH,CRITICAL --ignore-unfixed` to Trivy.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd7-ts-01',
        topic: 'Docker Compose Networking',
        symptom: 'Inside Docker Compose, the Node.js API repeatedly throws `Error: connect ECONNREFUSED 127.0.0.1:5432`.',
        question: 'Why is the API failing to reach PostgreSQL even though `postgres` is healthy?',
        rootCause: 'The API is configured with `DB_HOST=localhost` (`127.0.0.1`), which points to the API container\'s own loopback interface rather than the PostgreSQL container.',
        resolutionSteps: [
          'Update `DB_HOST=postgres` in `compose.yaml` or `.env`.',
          'Ensure both `api` and `postgres` share the `backend` network.',
          'Run `docker compose up -d` to recreate the API container with the new env var.',
          'Verify DNS via `docker compose exec api nslookup postgres`.',
        ],
      },
      {
        id: 'd7-ts-02',
        topic: 'Image Optimization',
        symptom: 'A team deleted a 500 MB build artifact using `RUN rm -rf /build` on the last line of their Dockerfile, yet the pushed image size did not shrink.',
        question: 'What caused the image to remain bloated and how do you fix it?',
        rootCause: 'UnionFS layers are immutable; deleting files in a subsequent `RUN` instruction only adds a whiteout entry without freeing bytes from earlier layers.',
        resolutionSteps: [
          'Inspect layers with `docker history --no-trunc <image>` to locate the 500 MB layer.',
          'Move the `rm -rf /build` into the same `RUN` instruction that created the artifacts, or better yet switch to a multi-stage build copying only final outputs.',
          'Rebuild and verify reduced size with `docker image ls`.',
        ],
      },
      {
        id: 'd7-ts-03',
        topic: 'Container Security',
        symptom: 'After adding `read_only: true` to the Nginx container in Compose, it exits with `mkdir() "/var/cache/nginx/client_temp" failed (30: Read-only file system)`.',
        question: 'How do you fix this without sacrificing the read-only root filesystem?',
        rootCause: 'Nginx writes temporary request buffers, PID files, and cache directories to writable paths under `/var/cache/nginx`, `/var/run`, or `/tmp`.',
        resolutionSteps: [
          'Use `nginxinc/nginx-unprivileged:1.27-alpine` listening on port `8080`.',
          'Mount `tmpfs` entries for `/tmp`, `/var/cache/nginx`, and `/var/run`.',
          'Restart with `docker compose up -d` and confirm HTTP 200.',
        ],
      },
      {
        id: 'd7-ts-04',
        topic: 'AWS ECR',
        symptom: 'A CI/CD job fails during `docker push` to AWS ECR with `no basic auth credentials` after working fine the previous day.',
        question: 'What is the root cause and permanent fix?',
        rootCause: 'The cached ECR token expired (12-hour TTL) or the Docker login ran in a different region/account than the target repository URI.',
        resolutionSteps: [
          'Verify caller identity (`aws sts get-caller-identity`) and exact repo region.',
          'Add a fresh login step before push: `aws ecr get-login-password --region <region> | docker login --username AWS --password-stdin <account>.dkr.ecr.<region>.amazonaws.com`.',
          'Use GitHub Actions OIDC (`aws-actions/configure-aws-credentials`) + `amazon-ecr-login` action for automatic token refresh.',
        ],
      },
      {
        id: 'd7-ts-05',
        topic: 'WSL2 Storage',
        symptom: 'PostgreSQL inside Docker Compose fails on WSL2 with `chmod: changing permissions of \'/var/lib/postgresql/data\': Operation not permitted`.',
        question: 'Why did this happen and what is the correct fix?',
        rootCause: 'The Compose file bind-mounted a Windows NTFS directory (`/mnt/c/...`) into PostgreSQL; NTFS/drvfs does not satisfy PostgreSQL\'s strict POSIX ownership and permission requirements.',
        resolutionSteps: [
          'Replace the bind mount with a Docker named volume (`pgdata:/var/lib/postgresql/data`).',
          'Move the Compose project folder under native WSL2 ext4 (`~/devops-labs/...`).',
          'Recreate the stack with `docker compose up -d` and verify `pg_isready`.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd7-sc-01',
        topic: 'Registry & Supply Chain Security',
        title: 'Exposed Private npm Token in Public Image History',
        scenario: 'A junior engineer passed `ARG NPM_TOKEN=...` into a Dockerfile to install a private package and pushed the image to a public Docker Hub repo for a quick test. Security alerted you 20 minutes later.',
        question: 'What immediate incident steps and long-term architectural fixes do you execute?',
        modelSolution: 'Immediately revoke/rotate the exposed `NPM_TOKEN` and audit npm access logs for unauthorized downloads. Delete the compromised image tag/manifest from Docker Hub and switch the repo private (or move internal packages strictly to private AWS ECR / Azure ACR). Refactor the Dockerfile to use BuildKit `RUN --mount=type=secret,id=npmrc` so tokens never enter layers or `docker history`, and add secret scanning (Gitleaks/Trivy) to CI.',
        tradeoffs: ['Rotating tokens briefly pauses CI builds until secrets are updated', 'BuildKit secret mounts require Docker Engine 23+ / BuildKit enabled in CI runners'],
      },
      {
        id: 'd7-sc-02',
        topic: 'Image Optimization & Cost',
        title: 'CI/CD Pipeline Taking 14 Minutes and Blowing Up ECR Bill',
        scenario: 'Your microservices monorepo builds 12 Node.js images of ~1.4 GB each on every PR commit and pushes them all to AWS ECR with no lifecycle policy. Monthly ECR storage crossed $180 and EKS pod autoscaling takes 4 minutes to pull images.',
        question: 'How do you redesign the Dockerfiles, CI caching, and ECR policies?',
        modelSolution: 'Convert all 12 Dockerfiles to multi-stage builds targeting `node:22-alpine` or `distroless` with `.dockerignore` and proper lockfile ordering (expect ~100–160 MB each, ~90% reduction). Enable BuildKit registry cache (`--cache-from`/`--cache-to`) so unchanged layers reuse cached builds. Apply ECR lifecycle policies: expire untagged manifests after 1 day, expire `pr-*` tags after 7 days, and keep the last 10 `main`/`v*` release tags.',
        tradeoffs: ['Alpine/distroless migration requires verifying native module compatibility and adjusting debug workflows', 'Registry caching adds a small cache-push step to CI'],
      },
      {
        id: 'd7-sc-03',
        topic: 'Tagging & Release Governance',
        title: 'Mysterious Drift Between Staging and Production',
        scenario: 'QA signed off on `orders-api:latest` in staging on Friday. On Monday, prod rolled out `orders-api:latest` and threw database migration errors.',
        question: 'What went wrong and how do you redesign promotion so staging and prod are guaranteed identical?',
        modelSolution: 'A weekend merge pushed a new build overwriting `:latest`, so Monday\'s prod pull fetched untested code. Ban `:latest` from all non-local environments, enable tag immutability on ECR/ACR, tag every build with `sha-<short>` and SemVer on release, and deploy by exact SHA/digest (`orders-api:1.4.2@sha256:...`). Promote the exact verified digest from staging to prod via GitOps PR.',
        tradeoffs: ['Immutable tags force version bumps or unique SHAs for every rebuild', 'Digest references are less human-readable, so pair tag + digest (`v1.4.2@sha256:...`)'],
      },
    ],
    miniProject: {
      title: 'Zero-Root Hardened Microservice Pipeline Simulation',
      prompt: 'Build, harden, scan, and immutably publish a standalone container API that starts cleanly under `--read-only`, `--cap-drop=ALL`, `--security-opt=no-new-privileges:true`, and a non-root UID—and verify it passes a Trivy scan gate.',
      requirements: [
        'Multi-stage Dockerfile with `.dockerignore` and OCI labels (`version`, `revision`).',
        'Image size under 150 MB (or under 60 MB for static/Go/Nginx).',
        'Runs as non-root user and responds 200 OK on `/health` under read-only rootfs.',
        'Passes Trivy `HIGH,CRITICAL --ignore-unfixed` scan with 0 critical issues.',
        'Tagged with both SemVer and Git SHA, digest recorded.',
      ],
      acceptanceCriteria: [
        'Container rejects writes to `/` (`EROFS: Read-only file system`).',
        '`docker inspect` confirms non-root user and OCI labels.',
        'Trivy output and SHA-256 digest are saved in `REPORT.md`.',
      ],
      estimatedMinutes: 40,
    },
  },
  interviews: [
    {
      id: 'd7-int-01',
      dayNumber: 7,
      category: 'Beginner',
      topic: 'Multi-Stage Builds',
      question: 'What problem do multi-stage Docker builds solve?',
      modelAnswer: 'They decouple build-time dependencies (compilers, SDKs, devDependencies, tests) from runtime execution. You compile in a builder stage and copy only the compiled artifact into a tiny runtime stage, dramatically shrinking image size, accelerating pulls, and reducing CVE exposure.',
      keyTerms: ['builder stage', 'runtime stage', 'attack surface', 'image size', 'COPY --from'],
      followUpQuestion: 'Can you run tests inside a multi-stage Dockerfile?',
      followUpAnswer: 'Yes. Create a dedicated `test` stage and invoke `docker build --target test .` in CI, or reference a marker file from the `test` stage in the build graph so failing tests abort the image build.',
    },
    {
      id: 'd7-int-02',
      dayNumber: 7,
      category: 'Intermediate',
      topic: 'Docker Compose Networking & Storage',
      question: 'How would you configure a Compose stack so the frontend can reach the API, the API can reach Postgres, Postgres is unreachable from outside, and DB data survives `docker compose down`?',
      modelAnswer: 'Create two networks: `frontend` and `backend` (marked `internal: true`). Attach `web` only to `frontend`, `api` to both `frontend` and `backend`, and `postgres` only to `backend` with zero published host ports. Mount a named volume (`pgdata:/var/lib/postgresql/data`) so data survives `docker compose down` (without `-v`). Gate `api` startup using `depends_on: { postgres: { condition: service_healthy } }`.',
      keyTerms: ['internal network', 'named volume', 'service_healthy', 'DNS service discovery', 'least privilege'],
      followUpQuestion: 'Why not bind-mount `/mnt/c/pgdata` on a Windows WSL2 laptop?',
      followUpAnswer: 'Cross-OS NTFS mounts degrade I/O dramatically and break POSIX ownership/fsync semantics required by PostgreSQL, leading to startup errors or corruption.',
    },
    {
      id: 'd7-int-03',
      dayNumber: 7,
      category: 'Advanced',
      topic: 'Image Security & Supply Chain',
      question: 'How do you handle private registry tokens during `docker build` and harden the resulting container at runtime?',
      modelAnswer: 'During build, use BuildKit secret mounts (`RUN --mount=type=secret,id=token`) so credentials exist only in ephemeral tmpfs during that step and never enter `docker history` or layers. Build onto a distroless or minimal Alpine base running as a non-root UID (e.g., 65532), pin base images by digest, and scan with Trivy in CI. At runtime, enforce `read_only: true`, mount `/tmp` as `tmpfs`, drop all capabilities (`--cap-drop=ALL`), and set `no-new-privileges:true`.',
      keyTerms: ['BuildKit secret mount', 'distroless', 'non-root', 'read-only rootfs', 'cap_drop ALL'],
      followUpQuestion: 'Why does `ENV` or `ARG` leak secrets?',
      followUpAnswer: '`ARG` values are recorded in image build history metadata (`docker history --no-trunc`), and `ENV` values remain embedded in the final image config JSON viewable with `docker inspect`.',
    },
    {
      id: 'd7-int-04',
      dayNumber: 7,
      category: 'Scenario',
      topic: 'AWS ECR & Azure ACR Strategy',
      question: 'Your organization runs workloads on both AWS EKS and Azure AKS. How would you design registry access, tagging, and cost controls?',
      modelAnswer: 'Keep regional private registries close to compute: AWS ECR for EKS (IRSA/node role pull-only, KMS encryption, tag immutability, enhanced Inspector scanning) and Azure ACR for AKS (Entra ID RBAC `AcrPull`, admin user disabled, Defender scanning). Enforce identical immutable tagging (`vX.Y.Z` + `sha-<short>`) and build-once-promote-many pipelines using OIDC federation. Configure ECR lifecycle policies and ACR purge tasks to expire untagged manifests after 1 day and old dev tags after 7–14 days.',
      keyTerms: ['ECR', 'ACR', 'OIDC', 'AcrPull', 'lifecycle policy', 'immutable tags'],
      followUpQuestion: 'Why prefer OIDC over static AWS access keys or ACR admin passwords in CI?',
      followUpAnswer: 'OIDC issues short-lived, scoped tokens tied to a specific repo/branch with zero long-lived static secrets stored in CI to leak or rotate manually.',
    },
    {
      id: 'd7-int-05',
      dayNumber: 7,
      category: 'Troubleshooting',
      topic: 'Hardened Container Failures',
      question: 'A container works fine locally with `docker run app`, but crashes immediately when deployed with `--read-only --cap-drop=ALL` and a non-root user. How do you debug and fix it?',
      modelAnswer: 'Inspect exit code and logs first (`docker logs`). Typical failures fall into three categories: (1) `EROFS` from writing temp files, caches, or logs—fix by logging to stdout and adding `tmpfs` mounts for `/tmp` or cache dirs; (2) `EACCES` binding port 80/443—fix by switching to unprivileged port 8080; (3) `chown`/`chmod` failing—fix by setting `--chown` at build time in `COPY`.',
      keyTerms: ['EROFS', 'tmpfs', 'unprivileged port', 'COPY --chown', 'stdout logging'],
      followUpQuestion: 'What if the image is distroless and has no shell?',
      followUpAnswer: 'Rely on container logs/exit codes, inspect filesystem layout via `docker export` on a test box, use the `:debug` distroless tag temporarily in dev, or attach an ephemeral debug container in Kubernetes.',
    },
    {
      id: 'd7-int-06',
      dayNumber: 7,
      category: 'Command',
      topic: 'CLI Diagnostics',
      question: 'Which commands would you run to (a) find the largest layer in an image, (b) get its immutable registry digest, and (c) verify non-root UID?',
      modelAnswer: '(a) `docker history --no-trunc --format "{{.Size}}\\t{{.CreatedBy}}" <image>` (or `dive <image>`); (b) `docker inspect --format "{{index .RepoDigests 0}}" <image>`; (c) `docker inspect --format "{{.Config.User}}" <image>` (works even for distroless images without a shell).',
      keyTerms: ['docker history', 'RepoDigests', 'docker inspect', 'Config.User'],
      followUpQuestion: 'How do you reclaim unused BuildKit cache when WSL2 disk fills up?',
      followUpAnswer: 'Run `docker builder prune --filter "until=48h"` (or `docker system df` first to see exact breakdown).',
    },
    {
      id: 'd7-int-07',
      dayNumber: 7,
      category: 'Incident',
      topic: 'Mutable Tag Outage',
      question: 'Incident: After a minor config restart in production, half the API pods started throwing 500 errors returning a new JSON schema while the other half worked fine. What happened and how do you stop the bleeding and prevent recurrence?',
      modelAnswer: 'Classic mutable `:latest` tag drift: restarted pods pulled a newer overwritten `:latest` image from the registry while older pods stayed on the cached digest. Stop the bleeding by pinning the Deployment back to the last known good SHA-256 digest (`@sha256:...`) and rolling out so all pods converge on identical code. Post-incident: ban `:latest` via admission policy (Kyverno/OPA), enable immutable tags in ECR/ACR, and adopt SemVer + Git SHA tagging with GitOps promotion.',
      keyTerms: ['tag drift', 'digest rollback', 'immutable tags', 'Kyverno', 'incident response'],
      followUpQuestion: 'How do you confirm two running containers are actually executing different binaries?',
      followUpAnswer: 'Compare `.Image` / `imageID` SHA-256 digests across the running containers (`docker inspect --format "{{.Image}}"` or `kubectl get pod -o jsonpath="{.status.containerStatuses[0].imageID}"`).',
    },
  ],
  resources: [
    {
      title: 'Docker Multi-Stage Builds',
      type: 'Official Docs',
      url: 'https://docs.docker.com/build/building/multi-stage/',
      description: 'Official guide to writing multi-stage Dockerfiles, naming stages, targeting stages, and copying artifacts.',
      technology: 'Docker',
    },
    {
      title: 'Docker Compose Specification',
      type: 'Official Docs',
      url: 'https://docs.docker.com/reference/compose-file/',
      description: 'Complete reference for services, healthchecks, networks, volumes, secrets, and resource limits.',
      technology: 'Docker',
    },
    {
      title: 'Docker Build Secrets & Optimization',
      type: 'Official Docs',
      url: 'https://docs.docker.com/build/building/secrets/',
      description: 'How to mount build-time secrets safely using BuildKit without leaking credentials into layers.',
      technology: 'Docker',
    },
    {
      title: 'Amazon ECR User Guide',
      type: 'Official Docs',
      url: 'https://docs.aws.amazon.com/AmazonECR/latest/userguide/what-is-ecr.html',
      description: 'Official AWS documentation covering private repositories, authentication, tag immutability, lifecycle policies, and scanning.',
      technology: 'AWS',
    },
    {
      title: 'Azure Container Registry Documentation',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/container-registry/',
      description: 'Official Azure guide covering ACR SKUs, Entra ID RBAC, tag locking, ACR Tasks, and AKS integration.',
      technology: 'Azure',
    },
    {
      title: 'Docker Engine Security Best Practices',
      type: 'Official Docs',
      url: 'https://docs.docker.com/engine/security/',
      description: 'Linux namespaces, cgroups, capabilities, seccomp profiles, and non-root container hardening.',
      technology: 'DevSecOps',
    },
  ],
};
