import type { DayCurriculum } from '../../../../shared/types.js';

export const day08: DayCurriculum = {
  dayNumber: 8,
  slug: 'kubernetes-fundamentals',
  title: 'Kubernetes Fundamentals & Core Workloads',
  subtitle: 'Control plane & worker architecture, Pods, ReplicaSets, Deployments, Services, Namespaces, ConfigMaps, Secrets & kubectl',
  phase: 'Phase 3: Containerization & Orchestration',
  estimatedHours: 6,
  difficulty: 'Intermediate',
  skills: ['Kubernetes', 'Docker', 'Networking', 'Linux', 'DevSecOps'],
  overview:
    'Docker runs containers on a single host; Kubernetes orchestrates containers across a fleet with self-healing, declarative desired-state reconciliation, service discovery, zero-downtime scaling, and clean configuration separation. On Day 8 you will unpack Kubernetes control plane and worker node internals, author declarative YAML manifests for Pods, ReplicaSets, Deployments, Services, Namespaces, ConfigMaps, and Secrets, master everyday `kubectl` workflows, and deploy a multi-tier application onto a local `kind` cluster tuned for 16 GB RAM WSL2.',
  objectives: [
    'Explain how control plane components (`kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`) and worker node agents (`kubelet`, `kube-proxy`, `containerd`) cooperate via the reconciliation loop.',
    'Author declarative YAML manifests for Pods, ReplicaSets, and Deployments with accurate label/selector matching.',
    'Expose workloads reliably using ClusterIP, NodePort, and LoadBalancer Services backed by CoreDNS and EndpointSlices.',
    'Isolate environments with Namespaces and separate configuration from code using ConfigMaps and Secrets (understanding base64 vs encryption).',
    'Stand up a local Kubernetes cluster (`kind` / `minikube` / Docker Desktop K8s) on Windows WSL2 (16 GB RAM) and operate it confidently with `kubectl`.',
  ],
  costWarning: {
    level: 'FREE_LOCAL',
    summary:
      'Day 8 runs 100% locally on your WSL2 workstation using `kind` (Kubernetes IN Docker), `minikube`, or Docker Desktop Kubernetes at zero cloud cost.',
    estimatedCost: '$0.00 (completely free local execution).',
    cleanupReminder:
      'Delete your local `kind` cluster (`kind delete cluster --name devops-lab`) when done to reclaim 1–2 GB of RAM inside your 16 GB WSL2 host.',
    tips: [
      '`kind` uses ~800 MB–1.2 GB RAM per single-node cluster and boots in ~30 seconds—ideal for 16 GB RAM Windows + WSL2 laptops.',
      'Alternative: `minikube start --driver=docker --cpus=2 --memory=3072` caps resource usage strictly.',
      'Never enable cloud EKS/AKS clusters yet; Day 8 focuses exclusively on mastering core Kubernetes locally for free.',
      'Keep VS Code, Docker Desktop, and only one local cluster running at a time to stay comfortably under your WSL2 memory cap.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: Architecture', duration: '60 min', focus: 'Control plane, etcd, scheduler, controller-manager, reconciliation loop' },
    { block: 'Block 2: Nodes & Pods', duration: '60 min', focus: 'kubelet, kube-proxy, containerd/CRI, Pod lifecycle, init containers' },
    { block: 'Block 3: Workloads & YAML', duration: '60 min', focus: 'ReplicaSets, Deployments, labels/selectors, declarative kubectl apply' },
    { block: 'Block 4: Services & Namespaces', duration: '60 min', focus: 'ClusterIP, NodePort, LoadBalancer, CoreDNS, Namespaces, isolation' },
    { block: 'Block 5: Config & kubectl + Lab', duration: '95 min', focus: 'ConfigMaps, Secrets, kubectl mastery, local kind cluster deployment lab' },
    { block: 'Block 6: Assessment & Prep', duration: '25 min', focus: '20 MCQs, command tasks, troubleshooting drills, and interview Q&A' },
  ],
  architectureDiagram: `
+---------------------------------------------------------------------------------+
|                        KUBERNETES CLUSTER ARCHITECTURE                          |
+---------------------------------------------------------------------------------+
|                                                                                 |
|   [kubectl / CI/CD / GitOps]                                                    |
|            |  HTTPS REST (YAML / JSON)                                          |
|            v                                                                    |
|  +----------------------------- CONTROL PLANE -------------------------------+  |
|  |                                                                           |  |
|  |    +------------------+    watch/write     +--------------------------+   |  |
|  |    |  kube-apiserver  |<------------------>|  etcd (cluster state DB) |   |  |
|  |    +------------------+                    +--------------------------+   |  |
|  |       ^            ^                                                      |  |
|  |       |            |                                                      |  |
|  |  +-------------+  +-------------------------+   +----------------------+  |  |
|  |  | kube-       |  | kube-controller-manager |   | cloud-controller-mgr |  |  |
|  |  | scheduler   |  | (Deployment/RS/Node)    |   | (AWS/Azure LB/Nodes) |  |  |
|  |  +-------------+  +-------------------------+   +----------------------+  |  |
|  +---------------------------------------------------------------------------+  |
|            |  HTTPS watch & status updates                                      |
|            v                                                                    |
|  +------------------------------- WORKER NODE -------------------------------+  |
|  |  [kubelet] ---> CRI ---> [containerd] ---> Pods (App + ConfigMap/Secret)  |  |
|  |  [kube-proxy] -> iptables / IPVS --------> Service VIP -> Pod IPs         |  |
|  |  [CoreDNS Pod] --------------------------> svc.ns.svc.cluster.local       |  |
|  +---------------------------------------------------------------------------+  |
+---------------------------------------------------------------------------------+`,
  lessons: [
    {
      id: 'day08-lesson-01',
      dayNumber: 8,
      orderIndex: 1,
      title: 'Kubernetes Architecture & Control Plane Internals',
      summary: 'Understand how Kubernetes turns declarative YAML into self-healing infrastructure using the API server, etcd, scheduler, and controllers.',
      durationMinutes: 60,
      skills: ['Kubernetes', 'Linux', 'Networking'],
      introduction:
        'Before running a single `kubectl apply`, you should understand what actually happens inside the cluster when you ask Kubernetes for "3 replicas of my API." Unlike imperative scripts that execute once and forget, Kubernetes is a distributed system built around continuous control loops. Every component communicates exclusively through `kube-apiserver`, reading desired state from `etcd` and converging actual state toward it.',
      definition:
        'The Kubernetes control plane is the collection of cluster-level components responsible for storing cluster state, validating API requests, scheduling Pods onto nodes, and continuously reconciling actual cluster state with declared desired state.',
      whyNeeded:
        'Understanding the control plane eliminates guesswork during outages: knowing whether a Pod is stuck in `Pending` (scheduler), failing API writes (`etcd`/apiserver), or not recreating replicas (`controller-manager`) lets you pinpoint root causes rapidly.',
      howItWorksInternally:
        'When you execute `kubectl apply -f deploy.yaml`, `kubectl` sends an HTTPS request to `kube-apiserver`. The API server runs Authentication -> Authorization (RBAC) -> Mutating/Validating Admission Controllers -> Schema Validation, and persists the Deployment object into `etcd` (Raft-replicated distributed key-value store). The `kube-controller-manager` watches the API server for new Deployments, creates a ReplicaSet, and creates 3 Pod objects with empty `spec.nodeName`. The `kube-scheduler` watches for unscheduled Pods, filters feasible nodes (CPU/RAM/taints/selectors), scores candidates, and writes the chosen `spec.nodeName` back to the API server. Only `kube-apiserver` talks directly to `etcd`.',
      architecture:
        'kubectl -> kube-apiserver (AuthN/AuthZ/Admission) <-> etcd (Raft KV Store) | kube-controller-manager & kube-scheduler & cloud-controller-manager (all watch kube-apiserver asynchronously).',
      components: [
        { name: 'kube-apiserver', role: 'Single front-end REST gateway exposing the Kubernetes API, enforcing RBAC, admission control, and validation; the only component accessing etcd.' },
        { name: 'etcd', role: 'Consistent, Raft-backed distributed key-value store holding all cluster configuration, secrets, workloads, and current state.' },
        { name: 'kube-scheduler', role: 'Assigns unscheduled Pods to optimal worker nodes via Filtering (hard constraints) and Scoring (soft preferences).' },
        { name: 'kube-controller-manager', role: 'Runs reconciliation control loops (Deployment, ReplicaSet, Node, EndpointSlice, Job controllers) that drive actual state toward desired state.' },
        { name: 'cloud-controller-manager', role: 'Integrates cloud-provider APIs (AWS ELB/VPC, Azure Load Balancer/Disks) so core Kubernetes stays cloud-agnostic.' },
      ],
      realWorldUseCases: [
        'Self-healing: when a worker node fails, the Node controller marks it `NotReady` and reschedules stateless Pods onto healthy nodes automatically.',
        'GitOps reconciliation: tools like Argo CD compare Git YAML against `kube-apiserver` state continuously.',
        'Preventing bad manifests cluster-wide using Validating Admission Webhooks (e.g., Kyverno blocking `:latest` tags).',
        'Backing up cluster disaster recovery state via scheduled `etcd` snapshots (on self-managed clusters).',
      ],
      detailedExplanation:
        'The single most important mental model in Kubernetes is **declarative reconciliation**: you declare *what* you want (`replicas: 3`, `image: api:1.0.0`), never *how* to get there. Controllers run an infinite loop: `Observe -> Diff -> Act`. Notice also that Kubernetes components are loosely coupled and asynchronous—there is no direct RPC call from `controller-manager` to `kubelet`. Every component watches `kube-apiserver` events, which allows clusters to survive transient restarts cleanly.',
      practicalImplementation:
        'Inspect your control plane Pods inside the `kube-system` namespace on any local `kind` or `kubeadm` cluster. Note that managed services (AWS EKS, Azure AKS) host and operate the control plane for you, so you will not see `etcd` or `kube-apiserver` Pods inside `kube-system` on EKS/AKS.',
      commands: [
        {
          command: 'kubectl cluster-info',
          description: 'Display API server and CoreDNS endpoints',
          explanation: 'Quickly verifies `kubectl` can reach your active cluster context.',
          expectedOutput: 'Kubernetes control plane is running at https://127.0.0.1:6443\nCoreDNS is running at https://127.0.0.1:6443/api/v1/namespaces/kube-system/services/kube-dns:dns/proxy',
        },
        {
          command: 'kubectl get pods -n kube-system',
          description: 'List control plane and core system Pods',
          explanation: 'On `kind`/`minikube`, shows `kube-apiserver`, `etcd`, `kube-scheduler`, `kube-controller-manager`, `coredns`, and `kube-proxy`.',
          expectedOutput: 'etcd-devops-lab-control-plane             1/1   Running\nkube-apiserver-devops-lab-control-plane   1/1   Running\nkube-scheduler-devops-lab-control-plane   1/1   Running',
        },
        {
          command: 'kubectl get nodes -o wide',
          description: 'Inspect cluster nodes, roles, OS, kernel, and container runtime',
          explanation: 'Shows exact Kubernetes version, internal IP, and `containerd://...` runtime version.',
          expectedOutput: 'NAME                           STATUS   ROLES           AGE   VERSION   INTERNAL-IP   CONTAINER-RUNTIME\ndevops-lab-control-plane       Ready    control-plane   5m    v1.31.x   172.18.0.2    containerd://1.7.x',
        },
      ],
      configurationExamples: [
        {
          title: 'Minimal Single-Node + Worker kind Cluster Config (16 GB WSL2 Friendly)',
          filename: 'kind-config.yaml',
          language: 'yaml',
          code: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: devops-lab
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 30080
        hostPort: 30080
        protocol: TCP
      - containerPort: 80
        hostPort: 8080
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        protocol: TCP`,
          explanation: 'Runs one lightweight control-plane+schedulable node (~1 GB RAM) and forwards NodePort 30080 and Ingress HTTP/HTTPS ports cleanly to WSL2 localhost.',
        },
      ],
      commonErrors: [
        {
          error: 'The connection to the server localhost:8080 was refused',
          cause: '`KUBECONFIG` is unset, empty, or pointing to a deleted/stopped cluster context.',
          fix: 'Verify `kubectl config current-context` and ensure your `kind`/`minikube`/Docker Desktop cluster is running.',
        },
        {
          error: 'Static control plane Pod shows `CrashLoopBackOff` on kubeadm/kind',
          cause: 'Incorrect flag in `/etc/kubernetes/manifests/*.yaml`, expired cert, or memory exhaustion.',
          fix: 'Check container logs with `kubectl logs -n kube-system <pod> --previous` or inspect via `docker exec <node> crictl ps -a`.',
        },
      ],
      troubleshooting: [
        'Use `kubectl get events -A --sort-by=.lastTimestamp | tail -n 20` to spot cluster-wide scheduling or admission errors.',
        'Check API server readiness with `kubectl get --raw /readyz?verbose`.',
      ],
      securityBestPractices: [
        'Restrict direct access to `kube-apiserver` via RBAC least privilege and never share cluster-admin kubeconfigs across users.',
        'Enable encryption at rest for `etcd` Secrets (enabled by default with KMS integration in EKS/AKS).',
        'Never expose port `2379` (`etcd`) or `6443` publicly without strict IP allowlists/private endpoints.',
      ],
      awsExamples: {
        title: 'Amazon EKS Managed Control Plane',
        description: 'AWS manages highly available `kube-apiserver` and `etcd` across 3 Availability Zones for you ($0.10/hour per cluster).',
        example: 'aws eks describe-cluster --name demo-eks --query "cluster.{Status:status,Version:version,Endpoint:endpoint}"',
      },
      azureEquivalents: {
        title: 'Azure Kubernetes Service (AKS) Managed Control Plane',
        description: 'Azure operates the AKS control plane with a Free tier (no SLA, ideal for labs) and paid Standard tier with uptime SLA ($0.10/hour).',
        example: 'az aks show --resource-group rg-aks --name demo-aks --query "{State:provisioningState,Version:kubernetesVersion}"',
      },
      interviewQuestions: [
        {
          question: 'Which Kubernetes component is the only one that communicates directly with `etcd`?',
          answer: '`kube-apiserver`. Every other component (scheduler, controller-manager, kubelet, kubectl) reads and writes cluster state strictly through the API server, which enforces authentication, authorization, admission control, and optimistic concurrency (`resourceVersion`).',
        },
        {
          question: 'Walk through the lifecycle of a Pod creation from `kubectl apply` until it runs on a node.',
          answer: '1) `kubectl` sends YAML to `kube-apiserver` -> AuthN, AuthZ, Admission, validation -> persisted in `etcd`. 2) Deployment/ReplicaSet controllers observe the desired state and create Pod objects (`nodeName` empty). 3) `kube-scheduler` filters & scores nodes, then binds the Pod by setting `spec.nodeName`. 4) `kubelet` on that node sees the assigned Pod, asks `containerd` (via CRI) to pull the image and start containers, attaches CNI networking, and reports status back to `kube-apiserver`.',
        },
      ],
      practicalAssignment: {
        title: 'Inspect Your Local Control Plane',
        objective: 'Create a lightweight `kind` cluster and map every running system Pod to its architectural role.',
        steps: [
          'Install `kind` and `kubectl` in WSL2.',
          'Create cluster `devops-lab` using `kind-config.yaml`.',
          'Run `kubectl get pods -n kube-system` and `kubectl get --raw /readyz?verbose`.',
          'Write a 5-line summary identifying which Pod stores state, schedules Pods, runs controllers, and handles DNS.',
        ],
        deliverable: 'Output of `kubectl get pods -n kube-system` and short component role mapping.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day08-lesson-02',
      dayNumber: 8,
      orderIndex: 2,
      title: 'Worker Nodes, Container Runtime & Pod Lifecycle',
      summary: 'Explore how `kubelet`, `kube-proxy`, and `containerd` execute Pods—the atomic scheduling unit of Kubernetes—including init and sidecar containers.',
      durationMinutes: 60,
      skills: ['Kubernetes', 'Docker', 'Linux', 'Networking'],
      introduction:
        'Kubernetes never schedules bare containers directly; it schedules **Pods**. A Pod wraps one or more tightly coupled containers that share the same Linux network namespace (one IP address, shared `localhost`) and optional shared storage volumes. On every worker node, `kubelet`, `kube-proxy`, and a CRI-compliant container runtime (`containerd` or `CRI-O`) bring those Pods to life.',
      definition:
        'A Pod is the smallest deployable computing unit in Kubernetes, encapsulating one or more containers that share storage volumes, a single Pod IP address, and lifecycle scheduling guarantees on the same node.',
      whyNeeded:
        'Grouping tightly coupled helper processes (like a log shipper, TLS sidecar, or DB migration init container) inside the same Pod lets them communicate over `localhost` and share local files without requiring complex host orchestration.',
      howItWorksInternally:
        'When `kubelet` detects a Pod bound to its node, it first creates a tiny **pause (sandbox) container** that holds the Pod\'s Linux network and IPC namespaces. The CNI plugin assigns a unique cluster-routable IP to that sandbox. Next, `kubelet` invokes `containerd` via the Container Runtime Interface (CRI) gRPC API to pull images and start any `initContainers` sequentially until each exits with code 0. Only then do main app containers launch in parallel. Pods transition through phases: `Pending` -> `Running` -> `Succeeded` / `Failed` (or `Unknown` if node heartbeat fails).',
      architecture:
        'Worker Node -> kubelet (PodSpec watcher + probes + volume mounts) -> CRI gRPC -> containerd -> Pause Container (Pod IP/NetNS) -> Init Containers (sequential) -> App + Sidecar Containers (parallel, shared localhost & volumes).',
      components: [
        { name: 'kubelet', role: 'Node agent registering the node with the API server, managing Pod specs, mounting volumes, invoking container runtime, and executing health probes.' },
        { name: 'kube-proxy', role: 'Maintains node network rules (iptables / IPVS) routing traffic from ClusterIP/NodePort Service virtual IPs to healthy backend Pod IPs.' },
        { name: 'containerd (CRI)', role: 'Industry-standard OCI container runtime pulling images and managing container lifecycles (Kubernetes removed Dockershim in v1.24).' },
        { name: 'Pause Container', role: 'Lightweight sandbox container owning the Pod network namespace so app container restarts do not lose the Pod IP.' },
        { name: 'Init & Sidecar Containers', role: 'Init containers run to completion before app start (e.g., wait-for-DB/migrations); sidecars run alongside (e.g., Envoy proxy, Fluent Bit).' },
      ],
      realWorldUseCases: [
        'Waiting for PostgreSQL readiness with an `initContainer` before launching a legacy microservice.',
        'Injecting mutual TLS (mTLS) transparently using a service mesh sidecar (Istio/Linkerd Envoy proxy) sharing the Pod network namespace.',
        'Running a native sidecar (`initContainer` with `restartPolicy: Always`, GA in K8s 1.29+) for log collection that stays alive for the Pod lifetime.',
        'Debugging distroless containers using ephemeral debug containers attached to a running Pod.',
      ],
      detailedExplanation:
        'Pods are **ephemeral**—when a Pod dies or a node drains, Kubernetes never resurrects the same Pod with the same IP. Instead, a higher-level controller (like a Deployment) creates a brand-new Pod with a new IP and name. That is why you should almost never create naked standalone Pods in production (outside quick debugging or `kubectl run --rm`), and why clients must always connect through a Kubernetes **Service** rather than a Pod IP. Also remember that containers inside one Pod cannot bind the same TCP port because they share one network namespace.',
      practicalImplementation:
        'Use `kubectl run` only for fast throwaway tests (`kubectl run curl-test --rm -it --image=curlimages/curl -- sh`). For real apps, inspect Pod phase, container states, restarts, and events with `kubectl describe pod <name>` and view previous crash logs via `kubectl logs <pod> --previous`.',
      commands: [
        {
          command: 'kubectl run debug-curl --rm -it --image=curlimages/curl:8.11.0 -- sh',
          description: 'Launch an ephemeral interactive debug Pod inside the cluster',
          explanation: 'Spawns a temporary Pod to test DNS resolution and internal Service connectivity, then auto-deletes on exit (`--rm`).',
          expectedOutput: '/ $ curl -s http://taskpulse-api:3000/health\n{"status":"ok"}',
        },
        {
          command: 'kubectl describe pod <pod-name>',
          description: 'Inspect Pod scheduling, events, image pulls, volumes, and container states',
          explanation: 'The single most informative diagnostic command when a Pod is `Pending`, `ContainerCreating`, or `CrashLoopBackOff`.',
          expectedOutput: 'Status: Running ... Events: Scheduled -> Pulling -> Pulled -> Created -> Started',
        },
        {
          command: 'kubectl logs <pod-name> -c <container-name> --previous',
          description: 'View stdout/stderr from a crashed container instance',
          explanation: 'Crucial for reading the stack trace from the *previous* exit before Kubernetes restarted the container.',
          expectedOutput: 'Error: Cannot find module ...',
        },
        {
          command: 'kubectl exec -it <pod-name> -- sh',
          description: 'Open an interactive shell inside a running container',
          explanation: 'Allows checking environment variables, mounted ConfigMaps, and network connectivity (unavailable on distroless).',
          expectedOutput: '/app $ id\nuid=100(appuser)',
        },
      ],
      configurationExamples: [
        {
          title: 'Multi-Container Pod with Init Container & Shared Volume',
          filename: 'pod-init-example.yaml',
          language: 'yaml',
          code: `apiVersion: v1
kind: Pod
metadata:
  name: web-with-init
  labels:
    app: web-demo
spec:
  initContainers:
    - name: generate-banner
      image: busybox:1.36
      command: ["sh", "-c", "echo 'Initialized by initContainer' > /work/index.html"]
      volumeMounts:
        - name: shared-html
          mountPath: /work
  containers:
    - name: nginx
      image: nginxinc/nginx-unprivileged:1.27-alpine
      ports:
        - containerPort: 8080
      volumeMounts:
        - name: shared-html
          mountPath: /usr/share/nginx/html
          readOnly: true
  volumes:
    - name: shared-html
      emptyDir: {}`,
          explanation: 'Init container populates an `emptyDir` volume and exits 0; Nginx then mounts the same volume read-only to serve the content.',
        },
      ],
      commonErrors: [
        {
          error: 'Pod stuck in `Init:0/1` or `Init:CrashLoopBackOff`',
          cause: 'An `initContainer` failed or is looping waiting for a downstream dependency (wrong Service name or port).',
          fix: 'Run `kubectl logs <pod> -c <init-container-name>` to read why the init step has not exited 0.',
        },
        {
          error: 'Two containers in the same Pod crash with `address already in use`',
          cause: 'Containers inside a Pod share one network namespace and cannot listen on the same port.',
          fix: 'Reconfigure one container to listen on a different port or split them into separate Pods/Deployments.',
        },
      ],
      troubleshooting: [
        'Use `kubectl get pod <name> -o jsonpath="{.status.containerStatuses[*].state}"` to inspect exact waiting/terminated reasons.',
        'Check node pressure (`DiskPressure`, `MemoryPressure`) via `kubectl describe node <node>` if Pods get evicted.',
      ],
      securityBestPractices: [
        'Configure `securityContext` on Pods (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`).',
        'Avoid `hostNetwork: true`, `hostPID: true`, and `privileged: true` unless building low-level node agents.',
        'Never store mutable application data inside an `emptyDir`—it vanishes whenever the Pod is deleted.',
      ],
      awsExamples: {
        title: 'EKS Node Groups & containerd',
        description: 'Amazon EKS managed node groups run Amazon Linux 2023 EC2 workers with `kubelet`, `kube-proxy`, `containerd`, and the AWS VPC CNI plugin assigning real VPC IPs to Pods.',
        example: 'kubectl get nodes -L topology.kubernetes.io/zone,node.kubernetes.io/instance-type',
      },
      azureEquivalents: {
        title: 'AKS Node Pools & Azure CNI',
        description: 'Azure AKS node pools run Ubuntu Linux nodes with `containerd` and either Azure CNI Overlay or Kubenet networking.',
        example: 'az aks nodepool list --resource-group rg-aks --cluster-name demo-aks -o table',
      },
      interviewQuestions: [
        {
          question: 'Why did Kubernetes deprecate and remove Dockershim, and can Kubernetes still run Docker-built images?',
          answer: 'Dockershim was an extra translation layer between `kubelet` and Docker Engine, which wasn\'t directly CRI-compliant. Removing it let `kubelet` talk directly to `containerd` or `CRI-O` via gRPC, reducing overhead and attack surface. Yes—Docker builds standard OCI images, which run identically on `containerd`.',
        },
        {
          question: 'How does an init container differ from a regular sidecar container?',
          answer: 'Init containers run sequentially to completion (exit code 0) *before* any main application containers start—ideal for schema migrations or waiting for dependencies. Regular sidecar containers run concurrently alongside the main app for the Pod\'s lifetime (e.g., log forwarders, proxies).',
        },
      ],
      practicalAssignment: {
        title: 'Build and Inspect a Pod with an Init Container',
        objective: 'Deploy `pod-init-example.yaml`, inspect its events, verify the generated page via `port-forward`, and delete the Pod.',
        steps: [
          'Apply `pod-init-example.yaml` with `kubectl apply -f`.',
          'Run `kubectl describe pod web-with-init` and trace the init -> main startup order.',
          'Run `kubectl port-forward pod/web-with-init 8081:8080` and curl `http://localhost:8081`.',
          'Clean up with `kubectl delete pod web-with-init`.',
        ],
        deliverable: 'Curl response showing `Initialized by initContainer` and describe output snippet.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day08-lesson-03',
      dayNumber: 8,
      orderIndex: 3,
      title: 'Workloads: ReplicaSets, Deployments & Declarative YAML',
      summary: 'Run resilient, scalable, self-healing stateless applications using Deployments, ReplicaSets, labels/selectors, and declarative `kubectl apply`.',
      durationMinutes: 60,
      skills: ['Kubernetes', 'CI/CD'],
      introduction:
        'A standalone Pod dies forever if a node crashes or you delete it. To keep N healthy copies running automatically—and to update from `v1.0.0` to `v1.1.0` with zero downtime—Kubernetes layers **Deployments** on top of **ReplicaSets**, which in turn manage **Pods**. Learning how labels and selectors tie these three layers together is essential for writing clean, bug-free YAML manifests.',
      definition:
        'A **ReplicaSet** ensures a specified number of identical Pod replicas are running at all times. A **Deployment** is a higher-level controller that manages ReplicaSets declaratively, enabling controlled rolling updates, rollbacks, and version history.',
      whyNeeded:
        'Directly editing ReplicaSets makes version updates manual and risky. Deployments automate creating a new ReplicaSet, shifting traffic gradually as new Pods pass checks, retaining old ReplicaSets for instant rollbacks, and self-healing dead replicas continuously.',
      howItWorksInternally:
        'A Deployment matches its managed ReplicaSets via `spec.selector.matchLabels` (immutable after creation!). Those labels **must** be a subset of `spec.template.metadata.labels`. When you change `spec.template.spec.containers[0].image` and run `kubectl apply`, the Deployment controller computes a new `pod-template-hash`, creates a **new** ReplicaSet (scaled up according to `maxSurge`), scales down the **old** ReplicaSet (according to `maxUnavailable`), and leaves the old ReplicaSet at `0` replicas (controlled by `revisionHistoryLimit`) so rollbacks are instantaneous.',
      architecture:
        'Deployment (desired state + rollout strategy) -> owns -> ReplicaSet v2 (active, desired=3) + ReplicaSet v1 (history, desired=0) -> ReplicaSet matches & reconciles -> Pods (carrying matching labels).',
      components: [
        { name: 'Deployment', role: 'Primary workload controller for stateless apps supporting declarative updates, scaling, pause/resume, and rollbacks.' },
        { name: 'ReplicaSet', role: 'Ensures exact replica count matching `selector.matchLabels` stays alive; rarely authored directly.' },
        { name: 'Labels & Selectors', role: 'Key-value metadata pairs (`app: taskpulse-api`, `tier: backend`) that loosely couple Deployments, ReplicaSets, and Services.' },
        { name: 'Pod Template (`spec.template`)', role: 'Blueprint embedded inside the Deployment defining container images, ports, env vars, probes, and volumes.' },
        { name: 'Declarative `kubectl apply`', role: 'Three-way merge patch comparing local YAML, `last-applied-configuration`, and live cluster state—safe for GitOps.' },
      ],
      realWorldUseCases: [
        'Running 3 stateless API replicas across multiple worker nodes so a single node failure causes zero user downtime.',
        'Scaling horizontally during a traffic surge with one command: `kubectl scale deploy/taskpulse-api --replicas=6`.',
        'Generating starter YAML rapidly during exams or prototyping with `kubectl create deployment api --image=nginx --dry-run=client -o yaml`.',
        'Storing every Deployment YAML in Git so cluster state can be rebuilt reproducibly from scratch.',
      ],
      detailedExplanation:
        'Every Kubernetes manifest shares four top-level fields: `apiVersion` (e.g., `apps/v1` for Deployment, `v1` for Pod/Service/ConfigMap/Secret), `kind`, `metadata` (`name`, `namespace`, `labels`), and `spec`. Never confuse `metadata.labels` (labels on the Deployment itself) with `spec.template.metadata.labels` (labels applied to every Pod it creates). Imperative commands (`kubectl create ...`) are great for generating scaffolds or quick labs, but production teams ALWAYS commit declarative YAML and apply with `kubectl apply -f`.',
      practicalImplementation:
        'Memorize the `--dry-run=client -o yaml` trick: never hand-type 40 lines of YAML boilerplate from memory when `kubectl` can generate valid schema-accurate YAML in under a second.',
      commands: [
        {
          command: 'kubectl create deployment taskpulse-api --image=nginxinc/nginx-unprivileged:1.27-alpine --replicas=3 --port=8080 --dry-run=client -o yaml > deploy.yaml',
          description: 'Generate a clean Deployment YAML manifest without creating cluster resources',
          explanation: 'Produces valid `apps/v1` YAML you can customize with probes, resource limits, and ConfigMaps.',
          expectedOutput: 'deploy.yaml created locally with zero cluster mutations',
        },
        {
          command: 'kubectl apply -f deploy.yaml && kubectl rollout status deployment/taskpulse-api',
          description: 'Apply Deployment declaratively and watch rollout completion',
          explanation: 'Blocks until all 3 replicas are updated and Available.',
          expectedOutput: 'deployment.apps/taskpulse-api created\ndeployment "taskpulse-api" successfully rolled out',
        },
        {
          command: 'kubectl get deploy,rs,pods -l app=taskpulse-api',
          description: 'View Deployment, ReplicaSet, and Pods together using label selector',
          explanation: 'Illustrates the ownership chain and confirms the `pod-template-hash` suffix linking RS to Pods.',
          expectedOutput: 'deployment.apps/taskpulse-api   3/3\nreplicaset.apps/taskpulse-api-7d9c...   3   3   3\npod/taskpulse-api-7d9c...-abc12   1/1   Running',
        },
        {
          command: 'kubectl scale deployment/taskpulse-api --replicas=5',
          description: 'Scale Deployment replicas imperatively',
          explanation: 'Updates `spec.replicas`; remember to update Git YAML afterward to prevent drift.',
          expectedOutput: 'deployment.apps/taskpulse-api scaled',
        },
      ],
      configurationExamples: [
        {
          title: 'Production-Clean Deployment Manifest',
          filename: 'api-deployment.yaml',
          language: 'yaml',
          code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskpulse-api
  namespace: taskpulse
  labels:
    app: taskpulse-api
    part-of: taskpulse
spec:
  replicas: 2
  revisionHistoryLimit: 5
  selector:
    matchLabels:
      app: taskpulse-api
  template:
    metadata:
      labels:
        app: taskpulse-api
        version: "1.0.0"
    spec:
      containers:
        - name: api
          image: nginxinc/nginx-unprivileged:1.27-alpine
          ports:
            - name: http
              containerPort: 8080
          resources:
            requests:
              cpu: 50m
              memory: 64Mi
            limits:
              cpu: 200m
              memory: 128Mi`,
          explanation: 'Matches `selector.matchLabels` to `template.metadata.labels`, sets polite requests/limits for 16 GB WSL2 nodes, and keeps 5 old ReplicaSets for fast rollbacks.',
        },
      ],
      commonErrors: [
        {
          error: '`selector does not match template labels` on `kubectl apply`',
          cause: 'A key-value pair in `spec.selector.matchLabels` is missing or misspelled in `spec.template.metadata.labels`.',
          fix: 'Ensure every label in `spec.selector.matchLabels` exists identically inside `spec.template.metadata.labels`.',
        },
        {
          error: '`field is immutable` when changing `spec.selector.matchLabels`',
          cause: 'Kubernetes prohibits mutating a Deployment\'s selector after creation to avoid orphaning Pods.',
          fix: 'Revert the selector change, or delete and recreate the Deployment during a planned window.',
        },
      ],
      troubleshooting: [
        'Use `kubectl explain deployment.spec.template.spec` anytime you forget exact YAML field names or nesting.',
        'Check `kubectl diff -f deploy.yaml` before applying changes to preview exact mutations.',
      ],
      securityBestPractices: [
        'Always set explicit container resource `requests` and `limits` so one runaway Pod cannot starve a node.',
        'Keep `apiVersion` and `kind` clean—never run standalone bare Pods for long-lived services.',
        'Always validate manifests offline with `kubeconform` or `trivy config` in CI.',
      ],
      awsExamples: {
        title: 'EKS Deployment Scaling Across Availability Zones',
        description: 'Pair Deployments with `topologySpreadConstraints` on EKS so replicas distribute evenly across AZs.',
        example: 'kubectl get pods -n taskpulse -o wide',
      },
      azureEquivalents: {
        title: 'AKS Workloads Across Availability Zones',
        description: 'Deployments schedule identically across AKS multi-zone node pools with zero YAML changes.',
        example: 'kubectl apply -f api-deployment.yaml',
      },
      interviewQuestions: [
        {
          question: 'Should you ever create a standalone ReplicaSet instead of a Deployment?',
          answer: 'Almost never. A Deployment creates and manages ReplicaSets automatically and adds declarative rolling updates, version history, and instant rollbacks. Creating a bare ReplicaSet gives you no built-in rollout strategy when updating the container image.',
        },
        {
          question: 'What is the difference between imperative (`kubectl create`) and declarative (`kubectl apply`) management?',
          answer: 'Imperative commands tell the cluster *what action to take right now* and do not track prior YAML history (fails if the object already exists). Declarative `kubectl apply` submits the desired end state in version-controlled YAML and performs a three-way merge diff, making it repeatable, idempotent, and GitOps-friendly.',
        },
      ],
      practicalAssignment: {
        title: 'Test Deployment Self-Healing',
        objective: 'Prove that a Deployment + ReplicaSet automatically restores deleted Pods.',
        steps: [
          'Apply `api-deployment.yaml` with `replicas: 2`.',
          'Record the two Pod names via `kubectl get pods -n taskpulse`.',
          'Delete one Pod manually (`kubectl delete pod <pod-name> -n taskpulse`).',
          'Immediately run `kubectl get pods -n taskpulse` and observe the brand-new replacement Pod.',
        ],
        deliverable: 'Before/after `kubectl get pods` output confirming self-healing.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day08-lesson-04',
      dayNumber: 8,
      orderIndex: 4,
      title: 'Services, Networking & Namespaces',
      summary: 'Give ephemeral Pods stable DNS names and load-balanced virtual IPs with ClusterIP, NodePort, and LoadBalancer Services while isolating environments via Namespaces.',
      durationMinutes: 60,
      skills: ['Kubernetes', 'Networking', 'DevSecOps'],
      introduction:
        'Pods die constantly and get brand-new IP addresses every time they restart. If your frontend hardcoded a Pod IP, every deployment or crash would break connectivity. A Kubernetes **Service** solves this by placing a stable virtual IP (ClusterIP) and DNS name in front of any dynamic set of Pods matching a label selector. Meanwhile, **Namespaces** partition a single cluster into logical environments like `dev`, `staging`, and `monitoring`.',
      definition:
        'A **Service** is an abstract networking resource that exposes a dynamic set of Pods via a stable virtual IP, DNS name, and L4 load-balancing rules. A **Namespace** is a virtual cluster partition providing naming scope, RBAC boundaries, and resource quota isolation.',
      whyNeeded:
        'Services decouple callers from ephemeral Pod IPs and automatically distribute requests only to healthy (`Ready`) endpoints. Namespaces prevent naming collisions across teams/environments (`api` in `dev` vs `api` in `prod`) and let you apply ResourceQuotas and NetworkPolicies cleanly.',
      howItWorksInternally:
        'When you create a Service with `selector: { app: taskpulse-api }`, the API server allocates a virtual `ClusterIP` (never directly bound to any NIC). The **EndpointSlice controller** continuously watches Pods matching that selector and writes IP:port entries of **Ready** Pods into `EndpointSlice` objects. On every node, `kube-proxy` watches Services and EndpointSlices and programs Linux `iptables` or `IPVS` rules that DNAT traffic sent to `ClusterIP:port` randomly across backend Pod IPs. CoreDNS registers `<service>.<namespace>.svc.cluster.local` resolving to that `ClusterIP`.',
      architecture:
        'Client Pod -> CoreDNS (`api.taskpulse.svc.cluster.local`) -> Virtual ClusterIP -> kube-proxy (iptables/IPVS) -> EndpointSlice (healthy Pod IPs only) -> Target Pod `targetPort`.',
      components: [
        { name: 'ClusterIP (default)', role: 'Internal-only virtual IP reachable solely from inside the cluster—standard choice for microservices and databases.' },
        { name: 'NodePort', role: 'Opens a static port (`30000–32767`) on every node IP forwarding to the internal ClusterIP—useful for local `kind` testing.' },
        { name: 'LoadBalancer', role: 'Provisions an external cloud load balancer (AWS NLB/ALB or Azure Load Balancer) targeting the Service NodePort (stays `<pending>` locally without MetalLB).' },
        { name: 'CoreDNS', role: 'Cluster DNS server resolving `<svc>` (same namespace) or `<svc>.<ns>.svc.cluster.local` (cross-namespace).' },
        { name: 'Namespaces', role: 'Logical isolation units (`default`, `kube-system`, `dev`, `prod`). Cluster-scoped resources (Nodes, PVs, ClusterRoles) sit outside Namespaces.' },
      ],
      realWorldUseCases: [
        'Exposing `taskpulse-api` privately inside the cluster via `ClusterIP` while only the frontend or Ingress faces users.',
        'Accessing a local `kind` app from your Windows browser via `NodePort: 30080` mapped in `kind-config.yaml`.',
        'Separating `taskpulse-dev` and `taskpulse-staging` in one cluster with per-namespace `ResourceQuota` limits.',
        'Making cross-namespace calls explicitly via `http://taskpulse-api.taskpulse.svc.cluster.local:8080`.',
      ],
      detailedExplanation:
        'Pay close attention to the three port fields on a Service: `port` (the port exposed by the Service ClusterIP itself), `targetPort` (the actual port the container listens on inside the Pod), and `nodePort` (optional static host port `30000–32767` for `NodePort`/`LoadBalancer` types). If a Service returns `Connection refused` or hangs, your very first diagnostic command should ALWAYS be `kubectl get endpoints <service>` (or `kubectl get endpointslices -l kubernetes.io/service-name=<service>`)—if `<none>`, your Service `selector` does not match the Pods\' `metadata.labels`!',
      practicalImplementation:
        'Create dedicated Namespaces (`kubectl create namespace taskpulse`) instead of dumping everything into `default`. Set your active namespace context temporarily (`kubectl config set-context --current --namespace=taskpulse`) so you stop forgetting `-n taskpulse` on every command.',
      commands: [
        {
          command: 'kubectl create namespace taskpulse && kubectl config set-context --current --namespace=taskpulse',
          description: 'Create an isolated Namespace and set it as active default',
          explanation: 'Scopes subsequent `kubectl` commands to `taskpulse` without typing `-n taskpulse` repeatedly.',
          expectedOutput: 'namespace/taskpulse created\nContext "kind-devops-lab" modified.',
        },
        {
          command: 'kubectl get svc,endpointslices -n taskpulse',
          description: 'Verify Service virtual IPs and attached backend Pod endpoints',
          explanation: 'Confirms healthy Pod IPs are populated in the Service\'s EndpointSlice.',
          expectedOutput: 'service/taskpulse-api   ClusterIP   10.96.42.11   <none>   80/TCP\nendpointslice/taskpulse-api-abcde   IPv4   8080   10.244.0.5,10.244.0.6',
        },
        {
          command: 'kubectl port-forward svc/taskpulse-api 8088:80 -n taskpulse',
          description: 'Forward a local WSL2 port securely to an internal ClusterIP Service',
          explanation: 'Great for local debugging without creating NodePorts or LoadBalancers.',
          expectedOutput: 'Forwarding from 127.0.0.1:8088 -> 8080',
        },
      ],
      configurationExamples: [
        {
          title: 'Namespace, ClusterIP & NodePort Services',
          filename: 'services.yaml',
          language: 'yaml',
          code: `apiVersion: v1
kind: Namespace
metadata:
  name: taskpulse
---
apiVersion: v1
kind: Service
metadata:
  name: taskpulse-api
  namespace: taskpulse
spec:
  type: ClusterIP
  selector:
    app: taskpulse-api
  ports:
    - name: http
      port: 80
      targetPort: 8080
---
apiVersion: v1
kind: Service
metadata:
  name: taskpulse-web-nodeport
  namespace: taskpulse
spec:
  type: NodePort
  selector:
    app: taskpulse-web
  ports:
    - name: http
      port: 80
      targetPort: 8080
      nodePort: 30080`,
          explanation: 'Internal API uses `ClusterIP` (port 80 -> Pod 8080); web tier uses `NodePort: 30080` so it is reachable locally on `http://localhost:30080` via `kind-config.yaml`.',
        },
      ],
      commonErrors: [
        {
          error: 'Service returns `Connection refused` and `kubectl get endpoints <svc>` shows `<none>`',
          cause: 'Service `spec.selector` does not match Pod `metadata.labels`, OR Pods are not passing readiness checks.',
          fix: 'Run `kubectl get pods --show-labels` and align the Service selector exactly with the Pod labels.',
        },
        {
          error: '`LoadBalancer` Service stays stuck in `EXTERNAL-IP: <pending>` on `kind`/`minikube`',
          cause: 'Local clusters lack a cloud load balancer controller.',
          fix: 'Use `NodePort`, `kubectl port-forward`, `minikube tunnel`, or install MetalLB—never wait endlessly for a cloud IP locally.',
        },
      ],
      troubleshooting: [
        'Test CoreDNS lookup from inside a temporary Pod: `kubectl run dns --rm -it --image=busybox:1.36 -- nslookup taskpulse-api.taskpulse.svc.cluster.local`.',
        'Verify `targetPort` matches the port your app actually binds to inside the container (`containerPort` is informational only).',
      ],
      securityBestPractices: [
        'Keep internal APIs and databases as `ClusterIP`; never expose them directly via `NodePort` or public `LoadBalancer`.',
        'Isolate workloads by Namespace and enforce default-deny `NetworkPolicy` rules in production clusters.',
        'Apply `ResourceQuota` and `LimitRange` per Namespace so one runaway dev deployment cannot exhaust shared nodes.',
      ],
      awsExamples: {
        title: 'AWS Load Balancer Controller for EKS Services',
        description: 'Creating a `type: LoadBalancer` Service on EKS automatically provisions an AWS Network Load Balancer (NLB) using annotations.',
        example: 'service.beta.kubernetes.io/aws-load-balancer-type: "nlb"',
      },
      azureEquivalents: {
        title: 'Azure Standard Load Balancer on AKS',
        description: 'A `type: LoadBalancer` Service on AKS provisions a public or internal (`azure-load-balancer-internal: "true"`) Azure Load Balancer automatically.',
        example: 'service.beta.kubernetes.io/azure-load-balancer-internal: "true"',
      },
      interviewQuestions: [
        {
          question: 'Compare `ClusterIP`, `NodePort`, and `LoadBalancer` Services.',
          answer: '`ClusterIP` (default) provides an internal-only virtual IP reachable strictly within the cluster. `NodePort` builds on ClusterIP and opens a static port (`30000–32767`) on every node IP. `LoadBalancer` builds on NodePort and triggers the cloud provider to provision an external load balancer routing public or internal VPC/VNet traffic directly into the cluster.',
        },
        {
          question: 'What is the difference between `port`, `targetPort`, and `nodePort`?',
          answer: '`port` is the virtual port other Pods use when calling the Service IP/DNS. `targetPort` is the port the container process listens on inside the Pod. `nodePort` is the static port opened on every worker node IP (range `30000–32767`) for external node-level access.',
        },
      ],
      practicalAssignment: {
        title: 'Diagnose & Fix DNS and Service Connectivity',
        objective: 'Resolve internal Service DNS across Namespaces and inspect EndpointSlices.',
        steps: [
          'Apply `services.yaml` to namespace `taskpulse`.',
          'Run `kubectl get svc,endpointslices -n taskpulse`.',
          'Launch a temporary curl Pod inside the `default` namespace and call `http://taskpulse-api.taskpulse.svc.cluster.local/health`.',
          'Confirm why `http://taskpulse-api/health` fails from `default` (different namespace scope).',
        ],
        deliverable: 'Successful cross-namespace curl output and short DNS format explanation.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day08-lesson-05',
      dayNumber: 8,
      orderIndex: 5,
      title: 'ConfigMaps, Secrets & kubectl Mastery',
      summary: 'Decouple runtime configuration and sensitive credentials from container images using ConfigMaps and Secrets, and navigate clusters rapidly with `kubectl`.',
      durationMinutes: 60,
      skills: ['Kubernetes', 'DevSecOps', 'Linux'],
      introduction:
        'Rebuilding a Docker image just to change a log level, feature flag, or API URL violates the 12-factor methodology. Kubernetes separates immutable images from runtime configuration using **ConfigMaps** (non-sensitive config) and **Secrets** (passwords, tokens, TLS certs). Paired with fluent `kubectl` querying (`jsonpath`, labels, `explain`, contexts), you can manage dozens of clusters effortlessly.',
      definition:
        'A **ConfigMap** stores non-confidential key-value configuration or entire config files. A **Secret** stores small sensitive values (encoded in base64 inside YAML, **not encrypted by default**) that can be injected as environment variables or mounted as read-only tmpfs files.',
      whyNeeded:
        'Externalizing config enables promoting the exact same immutable container image across dev, staging, and prod simply by swapping ConfigMaps and Secrets per environment.',
      howItWorksInternally:
        'ConfigMaps and Secrets are stored in `etcd`. When mounted as **environment variables** (`envFrom` or `valueFrom`), values are fixed at container creation time—updating the ConfigMap/Secret does **not** update running env vars until Pods restart (`kubectl rollout restart`). When mounted as a **volume** (without `subPath`), `kubelet` periodically syncs updated keys onto disk (within ~60 seconds) atomically via symlink swap—though your app still must reload the file if needed. For Secrets, `kubelet` writes them to an in-memory `tmpfs` mount so plaintext never hits node disks.',
      architecture:
        'ConfigMap / Secret (in etcd) -> kubelet -> EITHER Env Vars (static snapshot at start) OR Mounted Volume (read-only files; Secret stored on tmpfs, auto-synced unless subPath used).',
      components: [
        { name: 'ConfigMap', role: 'Stores plain-text environment variables or config files (e.g., `nginx.conf`, `app.properties`). Max size 1 MiB.' },
        { name: 'Secret', role: 'Stores sensitive data (`Opaque`, `kubernetes.io/tls`, `kubernetes.io/dockerconfigjson`). Base64-encoded in manifests—MUST use encryption at rest + RBAC!' },
        { name: 'subPath Caveat', role: 'Mounting a single key with `subPath` prevents `kubelet` from auto-updating that file when the ConfigMap changes.' },
        { name: 'kubeconfig & Contexts', role: '`~/.kube/config` stores clusters, users, and contexts; switch safely with `kubectl config use-context`.' },
        { name: 'jsonpath & Custom Columns', role: 'Extract crisp scriptable fields directly from API objects without piping raw YAML through fragile `grep`/`awk`.' },
      ],
      realWorldUseCases: [
        'Injecting `nginx.conf` via ConfigMap volume mount into an unprivileged Nginx image without rebuilding.',
        'Mounting TLS certificates (`tls.crt`, `tls.key`) using a `kubernetes.io/tls` Secret for Ingress termination.',
        'Syncing production secrets automatically from AWS Secrets Manager or Azure Key Vault via External Secrets Operator (ESO) or Secrets Store CSI Driver.',
        'Querying every container image running in a namespace instantly with `kubectl get pods -o jsonpath`.',
      ],
      detailedExplanation:
        'Critical security reminder: **Base64 is encoding, NOT encryption!** Anyone who runs `kubectl get secret db-creds -o jsonpath="{.data.password}" | base64 -d` reads the plaintext password immediately. Never commit real Kubernetes `Secret` YAML manifests to Git! In production, protect Secrets with four layers: (1) external secret manager sync (AWS Secrets Manager / Azure Key Vault + External Secrets Operator or sealed-secrets), (2) strict RBAC restricting `get`/`list` on `secrets`, (3) `etcd` encryption at rest using KMS, and (4) mounting Secrets as files rather than env vars when possible (files avoid leaking into crash dumps/process logs).',
      practicalImplementation:
        'Add helpful shell aliases in `~/.bashrc`: `alias k=kubectl`, `export do="--dry-run=client -o yaml"`, and install bash completion (`source <(kubectl completion bash)`). Always check which context is active before running destructive commands.',
      commands: [
        {
          command: 'kubectl create configmap api-config --from-literal=LOG_LEVEL=info --from-literal=APP_ENV=dev -n taskpulse',
          description: 'Create a ConfigMap from literal key-value pairs',
          explanation: 'Stores non-sensitive runtime settings in `taskpulse` namespace.',
          expectedOutput: 'configmap/api-config created',
        },
        {
          command: 'kubectl create secret generic api-secret --from-literal=DB_PASSWORD=ChangeMeLocalOnly! -n taskpulse --dry-run=client -o yaml | kubectl apply -f -',
          description: 'Create or update a Secret idempotently without leaving a file on disk',
          explanation: 'Pipes generated Secret YAML straight to `kubectl apply`; remember never to paste production passwords into shell history.',
          expectedOutput: 'secret/api-secret created',
        },
        {
          command: 'kubectl get secret api-secret -n taskpulse -o jsonpath="{.data.DB_PASSWORD}" | base64 -d && echo',
          description: 'Decode a base64 Secret key (demonstrating why RBAC matters)',
          explanation: 'Proves base64 offers zero confidentiality against anyone authorized to read the Secret.',
          expectedOutput: 'ChangeMeLocalOnly!',
        },
        {
          command: 'kubectl rollout restart deployment/taskpulse-api -n taskpulse',
          description: 'Gracefully restart Pods to pick up updated env-var ConfigMaps/Secrets',
          explanation: 'Triggers a rolling update so new Pods start with freshly injected environment values.',
          expectedOutput: 'deployment.apps/taskpulse-api restarted',
        },
      ],
      configurationExamples: [
        {
          title: 'ConfigMap, Secret Reference & Env/Volume Injection',
          filename: 'config-and-deploy.yaml',
          language: 'yaml',
          code: `apiVersion: v1
kind: ConfigMap
metadata:
  name: taskpulse-config
  namespace: taskpulse
data:
  LOG_LEVEL: "info"
  API_PREFIX: "/api/v1"
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskpulse-api
  namespace: taskpulse
spec:
  replicas: 2
  selector:
    matchLabels:
      app: taskpulse-api
  template:
    metadata:
      labels:
        app: taskpulse-api
    spec:
      containers:
        - name: api
          image: nginxinc/nginx-unprivileged:1.27-alpine
          ports:
            - containerPort: 8080
          envFrom:
            - configMapRef:
                name: taskpulse-config
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef:
                  name: api-secret
                  key: DB_PASSWORD
          volumeMounts:
            - name: secret-files
              mountPath: /etc/secrets
              readOnly: true
      volumes:
        - name: secret-files
          secret:
            secretName: api-secret
            defaultMode: 0400`,
          explanation: 'Demonstrates `envFrom` (bulk ConfigMap), `secretKeyRef` (single Secret key), and read-only `0400` file volume mount.',
        },
      ],
      commonErrors: [
        {
          error: 'Pod stuck in `CreateContainerConfigError`',
          cause: 'Referenced ConfigMap or Secret name (or key) does not exist in the Pod\'s namespace.',
          fix: 'Run `kubectl describe pod <name>` to see the exact missing ConfigMap/Secret key, and create it in the same namespace.',
        },
        {
          error: 'Updated ConfigMap value is not reflected inside the running container',
          cause: 'The ConfigMap was injected as an env var (or mounted with `subPath`), which does not auto-refresh.',
          fix: 'Run `kubectl rollout restart deployment/<name>` to recreate Pods with the updated value.',
        },
      ],
      troubleshooting: [
        'Check `kubectl get pods -o custom-columns="NAME:.metadata.name,IMAGE:.spec.containers[*].image,NODE:.spec.nodeName"` for fast fleet audits.',
        'Verify active context before running any delete: `kubectl config current-context`.',
      ],
      securityBestPractices: [
        'Never commit plaintext or base64-encoded production `Secret` YAML files into Git repositories.',
        'Restrict RBAC so developers and CI jobs cannot `list`/`get` Secrets in production namespaces.',
        'Use External Secrets Operator (ESO) or Secrets Store CSI Driver with AWS Secrets Manager / Azure Key Vault in production.',
      ],
      awsExamples: {
        title: 'AWS Secrets Manager + EKS Secrets Store CSI Driver',
        description: 'Fetches secrets directly from AWS Secrets Manager using IRSA and mounts them into Pods without storing static values in Git or plain etcd.',
        example: 'helm repo add secrets-store-csi-driver https://kubernetes-sigs.github.io/secrets-store-csi-driver/charts',
      },
      azureEquivalents: {
        title: 'Azure Key Vault Provider for Secrets Store CSI Driver (AKS)',
        description: 'AKS offers a built-in add-on (`azure-keyvault-secrets-provider`) syncing Key Vault secrets directly into Pods via Managed Identity.',
        example: 'az aks enable-addons --addons azure-keyvault-secrets-provider --name demo-aks --resource-group rg-aks',
      },
      interviewQuestions: [
        {
          question: 'Are Kubernetes Secrets encrypted? How do you secure them properly in production?',
          answer: 'By default in plain YAML and unconfigured `etcd`, Kubernetes Secrets are only **base64-encoded**, NOT encrypted. In production: (1) enable `etcd` encryption at rest with a KMS provider (AWS KMS / Azure Key Vault), (2) lock down RBAC read access to `secrets`, (3) never commit Secrets to Git—sync them dynamically via External Secrets Operator, Sealed Secrets, or the Secrets Store CSI Driver, and (4) prefer tmpfs file mounts over env vars.',
        },
        {
          question: 'When you update a ConfigMap, do running Pods immediately see the change?',
          answer: 'If injected via `env`/`envFrom` or mounted using `subPath`, NO—Pods must be restarted (`kubectl rollout restart`). If mounted as a regular directory volume (without `subPath`), `kubelet` periodically syncs the updated files inside the container (~60s), though the application itself must watch/reload the file.',
        },
      ],
      practicalAssignment: {
        title: 'Externalize Nginx Config via ConfigMap',
        objective: 'Change Nginx\'s served response without rebuilding its container image.',
        steps: [
          'Create a ConfigMap containing a custom `index.html` and `default.conf`.',
          'Mount the ConfigMap into an `nginxinc/nginx-unprivileged` Deployment.',
          'Curl the Service via `port-forward` to verify the custom page.',
          'Edit the ConfigMap message, restart/wait for sync, and verify the updated response.',
        ],
        deliverable: 'ConfigMap YAML, Deployment snippet, and curl output before/after edit.',
        estimatedMinutes: 20,
      },
    },
  ],
  lab: {
    id: 'day08-lab',
    dayNumber: 8,
    title: 'Local Kubernetes Deployment Lab with kind (WSL2, Free)',
    objective:
      'Stand up a lightweight single-node `kind` Kubernetes cluster tuned for 16 GB RAM WSL2, deploy a multi-tier web + API stack with Namespaces, ConfigMaps, Secrets, Deployments, and ClusterIP/NodePort Services, verify self-healing, and clean up.',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu 24.04 WSL2 + VS Code + 16 GB RAM. All steps run 100% locally ($0.00). `kind` consumes roughly 1 GB RAM inside Docker Desktop / Docker Engine. If using `minikube` instead, run `minikube start --driver=docker --cpus=2 --memory=3072`.',
    prerequisites: [
      'Docker running inside Ubuntu WSL2 (`docker ps` succeeds).',
      'Internet access to pull `kindest/node` and `nginxinc/nginx-unprivileged` images once.',
      '`curl` installed inside WSL2.',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Install kubectl and kind in WSL2 (Skip if Installed)',
        instruction: 'Install the latest stable `kubectl` and `kind` binaries into `/usr/local/bin` and verify versions.',
        command: 'mkdir -p ~/devops-labs/day08 && cd ~/devops-labs/day08\ncommand -v kubectl >/dev/null || (curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" && sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl && rm kubectl)\ncommand -v kind >/dev/null || (curl -Lo ./kind https://kind.sigs.k8s.io/dl/v0.26.0/kind-linux-amd64 && chmod +x ./kind && sudo mv ./kind /usr/local/bin/kind)\nkubectl version --client && kind version',
        expectedOutput: 'Client Version: v1.31.x (or newer)\nkind v0.26.0',
        explanation: 'Installs lightweight static binaries directly in WSL2 without bloating Windows PATH.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Create a 16 GB RAM-Friendly kind Cluster',
        instruction: 'Create `kind-config.yaml` forwarding NodePort `30080` to `localhost:30080` and spin up the cluster.',
        command: 'cat <<\'EOF\' > kind-config.yaml\nkind: Cluster\napiVersion: kind.x-k8s.io/v1alpha4\nname: devops-lab\nnodes:\n  - role: control-plane\n    extraPortMappings:\n      - containerPort: 30080\n        hostPort: 30080\n        protocol: TCP\nEOF\nkind create cluster --config kind-config.yaml\nkubectl get nodes -o wide',
        expectedOutput: 'devops-lab-control-plane   Ready   control-plane   ...   containerd://...',
        explanation: 'A single `control-plane` node in `kind` has no taint preventing scheduling, keeping RAM overhead minimal on WSL2.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 3,
        title: 'Inspect Control Plane Components & Create Namespace',
        instruction: 'View system Pods running inside `kube-system`, then create and switch to namespace `taskpulse`.',
        command: 'kubectl get pods -n kube-system && kubectl create namespace taskpulse && kubectl config set-context --current --namespace=taskpulse',
        expectedOutput: 'coredns, etcd, kube-apiserver, kube-controller-manager, kube-proxy, kube-scheduler all Running\nnamespace/taskpulse created',
        explanation: 'Verifies control plane health and sets `taskpulse` as your active namespace.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 4,
        title: 'Create ConfigMap and Secret',
        instruction: 'Create an Nginx ConfigMap serving JSON health + HTML responses and a sample generic Secret.',
        command: 'kubectl create configmap web-conf --from-literal=default.conf=\'server { listen 8080; location /health { default_type application/json; return 200 "{\"status\":\"ok\",\"tier\":\"web\"}"; } location /api/ { proxy_pass http://taskpulse-api:80/; } location / { default_type text/plain; return 200 "Hello from Kubernetes on WSL2!\\n"; } }\'\nkubectl create configmap api-conf --from-literal=default.conf=\'server { listen 8080; location / { default_type application/json; return 200 "{\"service\":\"taskpulse-api\",\"env\":\"local-kind\"}"; } }\'\nkubectl create secret generic api-secret --from-literal=API_KEY=demo-local-key-only',
        expectedOutput: 'configmap/web-conf created\nconfigmap/api-conf created\nsecret/api-secret created',
        explanation: 'Separates runtime config and sensitive values from container images.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 5,
        title: 'Deploy API and Web Tiers with ClusterIP & NodePort Services',
        instruction: 'Apply declarative Deployments and Services for both `taskpulse-api` (2 replicas, ClusterIP) and `taskpulse-web` (2 replicas, NodePort 30080).',
        command: 'cat <<\'EOF\' > app-stack.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: taskpulse-api\n  namespace: taskpulse\nspec:\n  replicas: 2\n  selector:\n    matchLabels: { app: taskpulse-api }\n  template:\n    metadata:\n      labels: { app: taskpulse-api }\n    spec:\n      containers:\n        - name: api\n          image: nginxinc/nginx-unprivileged:1.27-alpine\n          ports: [{ containerPort: 8080 }]\n          env:\n            - name: API_KEY\n              valueFrom:\n                secretKeyRef: { name: api-secret, key: API_KEY }\n          volumeMounts:\n            - name: conf\n              mountPath: /etc/nginx/conf.d\n          resources:\n            requests: { cpu: 25m, memory: 32Mi }\n            limits: { cpu: 100m, memory: 64Mi }\n      volumes:\n        - name: conf\n          configMap: { name: api-conf }\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: taskpulse-api\n  namespace: taskpulse\nspec:\n  type: ClusterIP\n  selector: { app: taskpulse-api }\n  ports: [{ port: 80, targetPort: 8080 }]\n---\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: taskpulse-web\n  namespace: taskpulse\nspec:\n  replicas: 2\n  selector:\n    matchLabels: { app: taskpulse-web }\n  template:\n    metadata:\n      labels: { app: taskpulse-web }\n    spec:\n      containers:\n        - name: web\n          image: nginxinc/nginx-unprivileged:1.27-alpine\n          ports: [{ containerPort: 8080 }]\n          volumeMounts:\n            - name: conf\n              mountPath: /etc/nginx/conf.d\n          resources:\n            requests: { cpu: 25m, memory: 32Mi }\n            limits: { cpu: 100m, memory: 64Mi }\n      volumes:\n        - name: conf\n          configMap: { name: web-conf }\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: taskpulse-web\n  namespace: taskpulse\nspec:\n  type: NodePort\n  selector: { app: taskpulse-web }\n  ports: [{ port: 80, targetPort: 8080, nodePort: 30080 }]\nEOF\nkubectl apply -f app-stack.yaml\nkubectl rollout status deployment/taskpulse-api deployment/taskpulse-web',
        expectedOutput: 'deployment "taskpulse-api" successfully rolled out\ndeployment "taskpulse-web" successfully rolled out',
        explanation: 'Runs 4 tiny non-root Pods (~128 MiB total RAM) using internal DNS (`http://taskpulse-api:80/`) and external NodePort `30080`.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 6,
        title: 'Test Live Traffic & Endpoint Load Balancing',
        instruction: 'Call both the web landing page and proxied API endpoint via `localhost:30080` and inspect EndpointSlices.',
        command: 'curl -s http://localhost:30080/ && curl -s http://localhost:30080/api/ && echo "" && kubectl get svc,endpointslices -n taskpulse',
        expectedOutput: 'Hello from Kubernetes on WSL2!\n{"service":"taskpulse-api","env":"local-kind"}',
        explanation: 'Proves Windows/WSL2 -> NodePort 30080 -> `taskpulse-web` Pod -> CoreDNS `taskpulse-api` ClusterIP -> `taskpulse-api` Pod.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 7,
        title: 'Test Self-Healing and Horizontal Scaling',
        instruction: 'Delete one `taskpulse-api` Pod and scale to 3 replicas; watch Kubernetes reconcile automatically.',
        command: 'kubectl delete pod -l app=taskpulse-api --wait=false && kubectl scale deployment/taskpulse-api --replicas=3 && kubectl rollout status deployment/taskpulse-api && kubectl get pods -l app=taskpulse-api',
        expectedOutput: '3/3 taskpulse-api Pods Running',
        explanation: 'Demonstrates declarative self-healing and ReplicaSet reconciliation.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 8,
        title: 'Clean Up Cluster to Reclaim RAM',
        instruction: 'Delete the `kind` cluster when finished so your 16 GB WSL2 laptop stays snappy.',
        command: 'kind delete cluster --name devops-lab',
        expectedOutput: 'Deleting cluster "devops-lab" ...',
        explanation: 'Removes the kind node container and frees RAM/ports cleanly.',
        environment: 'WSL2_LOCAL',
      },
    ],
    verificationSteps: [
      {
        check: 'Both Deployments reached desired Ready counts',
        command: 'kubectl get deploy -n taskpulse',
        expected: 'taskpulse-api 3/3, taskpulse-web 2/2',
      },
      {
        check: 'Web proxy calls internal ClusterIP API via CoreDNS',
        command: 'curl -fsS http://localhost:30080/api/',
        expected: '{"service":"taskpulse-api","env":"local-kind"}',
      },
      {
        check: 'API Service has populated EndpointSlice IPs',
        command: 'kubectl get endpointslices -n taskpulse -l kubernetes.io/service-name=taskpulse-api',
        expected: 'IPv4 8080 with 2 or 3 Pod IPs listed',
      },
    ],
    commonFailures: [
      {
        error: '`kind create cluster` fails with `port 30080 already in use`',
        cause: 'Another cluster or local app is listening on port `30080`.',
        fix: 'Stop the conflicting process or change `hostPort: 30081` in `kind-config.yaml`.',
      },
      {
        error: 'Proxy returns `502 Bad Gateway` on `/api/`',
        cause: 'Wrong Service name or port, or `taskpulse-api` Service has empty Endpoints.',
        fix: 'Verify `kubectl get endpointslices -n taskpulse` and confirm `proxy_pass http://taskpulse-api:80/;`.',
      },
    ],
    troubleshooting: [
      'Run `kubectl get events -n taskpulse --sort-by=.lastTimestamp` to read exact scheduling or ConfigMap mount warnings.',
      'Check `kubectl logs -l app=taskpulse-web -n taskpulse --tail=20` for Nginx proxy errors.',
    ],
    checklist: [
      { id: 'd8-c1', text: 'Created local kind cluster tuned for 16 GB WSL2' },
      { id: 'd8-c2', text: 'Inspected all control plane Pods in kube-system' },
      { id: 'd8-c3', text: 'Created isolated taskpulse Namespace with ConfigMaps and Secret' },
      { id: 'd8-c4', text: 'Deployed API (ClusterIP) and Web (NodePort 30080) and verified cross-service DNS' },
      { id: 'd8-c5', text: 'Verified Deployment self-healing + scaling and deleted cluster afterward' },
    ],
    downloadableFiles: [
      {
        filename: 'kind-config.yaml',
        language: 'yaml',
        description: 'Lightweight single-node kind cluster configuration for 16 GB WSL2',
        content: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: devops-lab
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 30080
        hostPort: 30080
        protocol: TCP`,
      },
      {
        filename: 'app-stack.yaml',
        language: 'yaml',
        description: 'Complete TaskPulse Web + API Deployments and Services YAML',
        content: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskpulse-api
  namespace: taskpulse
spec:
  replicas: 2
  selector:
    matchLabels: { app: taskpulse-api }
  template:
    metadata:
      labels: { app: taskpulse-api }
    spec:
      containers:
        - name: api
          image: nginxinc/nginx-unprivileged:1.27-alpine
          ports: [{ containerPort: 8080 }]
          env:
            - name: API_KEY
              valueFrom:
                secretKeyRef: { name: api-secret, key: API_KEY }
          volumeMounts:
            - name: conf
              mountPath: /etc/nginx/conf.d
          resources:
            requests: { cpu: 25m, memory: 32Mi }
            limits: { cpu: 100m, memory: 64Mi }
      volumes:
        - name: conf
          configMap: { name: api-conf }
---
apiVersion: v1
kind: Service
metadata:
  name: taskpulse-api
  namespace: taskpulse
spec:
  type: ClusterIP
  selector: { app: taskpulse-api }
  ports: [{ port: 80, targetPort: 8080 }]
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: taskpulse-web
  namespace: taskpulse
spec:
  replicas: 2
  selector:
    matchLabels: { app: taskpulse-web }
  template:
    metadata:
      labels: { app: taskpulse-web }
    spec:
      containers:
        - name: web
          image: nginxinc/nginx-unprivileged:1.27-alpine
          ports: [{ containerPort: 8080 }]
          volumeMounts:
            - name: conf
              mountPath: /etc/nginx/conf.d
          resources:
            requests: { cpu: 25m, memory: 32Mi }
            limits: { cpu: 100m, memory: 64Mi }
      volumes:
        - name: conf
          configMap: { name: web-conf }
---
apiVersion: v1
kind: Service
metadata:
  name: taskpulse-web
  namespace: taskpulse
spec:
  type: NodePort
  selector: { app: taskpulse-web }
  ports: [{ port: 80, targetPort: 8080, nodePort: 30080 }]`,
      },
    ],
  },
  project: {
    title: 'Deploy a Multi-Tier Application to Local Kubernetes',
    summary:
      'Deploy your Day 7 containerized app (or the unprivileged Nginx mock API + Web stack) onto a local `kind` or `minikube` cluster using clean declarative YAML manifests separated by concern: Namespace, ConfigMap, Secret example, Deployments, and ClusterIP/NodePort Services.',
    estimatedMinutes: 90,
    deliverables: [
      'Git folder `k8s-taskpulse/` containing cleanly organized YAML manifests (zero committed real Secrets).',
      'Working local `kind` / `minikube` deployment accessible via `http://localhost:30080`.',
      'Proof of self-healing (Pod delete auto-replacement), scaling (`replicas: 3`), and cross-service CoreDNS resolution.',
      'README.md explaining cluster bootstrap (16 GB RAM WSL2 tuned), apply order, verification commands, and teardown.',
    ],
    repositoryStructure: `k8s-taskpulse/
├── kind-config.yaml
├── README.md
└── manifests/
    ├── 00-namespace.yaml
    ├── 01-configmap.yaml
    ├── 02-secret.example.yaml
    ├── 03-api-deployment.yaml
    ├── 04-api-service.yaml
    ├── 05-web-deployment.yaml
    └── 06-web-service.yaml`,
    instructions: [
      'Create `kind-config.yaml` (or use `minikube start --driver=docker --cpus=2 --memory=3072`) tailored for 16 GB RAM WSL2.',
      'Author separate declarative manifests (`00-namespace.yaml` through `06-web-service.yaml`) in `manifests/`.',
      'Ensure `taskpulse-api` uses `ClusterIP` (internal only) and `taskpulse-web` uses `NodePort: 30080`.',
      'Inject non-sensitive config via ConfigMap and create the real Secret imperatively with `kubectl create secret` (committing only `02-secret.example.yaml`).',
      'Load your custom local Docker image into `kind` if using Day 7\'s image: `kind load docker-image taskpulse-api:1.0.0 --name devops-lab`.',
      'Apply all manifests in one command (`kubectl apply -f manifests/`), verify self-healing + scaling + DNS, capture outputs in `README.md`, and delete the local cluster when done.',
    ],
    starterFiles: [
      {
        filename: 'manifests/00-namespace.yaml',
        language: 'yaml',
        description: 'Dedicated TaskPulse application namespace',
        content: `apiVersion: v1
kind: Namespace
metadata:
  name: taskpulse
  labels:
    environment: local`,
      },
      {
        filename: 'manifests/02-secret.example.yaml',
        language: 'yaml',
        description: 'Placeholder secret template (never commit real secrets)',
        content: `# DO NOT COMMIT REAL SECRETS.
# Create locally via:
# kubectl create secret generic api-secret -n taskpulse --from-literal=API_KEY=local-demo
apiVersion: v1
kind: Secret
metadata:
  name: api-secret
  namespace: taskpulse
type: Opaque
stringData:
  API_KEY: "REPLACE_ME_LOCALLY"`,
      },
      {
        filename: 'manifests/04-api-service.yaml',
        language: 'yaml',
        description: 'Internal ClusterIP service for TaskPulse API',
        content: `apiVersion: v1
kind: Service
metadata:
  name: taskpulse-api
  namespace: taskpulse
spec:
  type: ClusterIP
  selector:
    app: taskpulse-api
  ports:
    - name: http
      port: 80
      targetPort: 8080`,
      },
    ],
    evaluationCriteria: [
      'Every workload lives in `taskpulse` Namespace (nothing in `default`).',
      'Zero real credentials committed to Git.',
      'All Deployments specify matching labels/selectors and explicit CPU/memory requests and limits.',
      'Frontend reaches API solely via CoreDNS `ClusterIP` Service name.',
      'Self-healing and scaling verified cleanly via `kubectl` output.',
    ],
  },
  assessment: {
    dayNumber: 8,
    passingScore: 70,
    mcqs: [
      {
        id: 'd8-mcq-01',
        topic: 'Control Plane',
        question: 'Which control plane component is the ONLY component allowed to talk directly to `etcd`?',
        options: ['kube-scheduler', 'kubelet', 'kube-apiserver', 'kube-proxy'],
        correctIndex: 2,
        explanation: 'All state reads/writes funnel through `kube-apiserver` for auth, RBAC, admission, and validation.',
      },
      {
        id: 'd8-mcq-02',
        topic: 'Control Plane',
        question: 'What is the responsibility of `etcd` in Kubernetes?',
        options: [
          'Pulling container images onto worker nodes',
          'Storing all cluster configuration, objects, and state using Raft consensus',
          'Assigning Pods to nodes based on CPU requests',
          'Forwarding NodePort TCP traffic',
        ],
        correctIndex: 1,
        explanation: '`etcd` is the distributed, strongly consistent key-value database backing Kubernetes state.',
      },
      {
        id: 'd8-mcq-03',
        topic: 'Control Plane',
        question: 'Which component decides which worker node a newly created Pod should run on?',
        options: ['kube-proxy', 'CoreDNS', 'kube-scheduler', 'containerd'],
        correctIndex: 2,
        explanation: '`kube-scheduler` watches unscheduled Pods, filters eligible nodes, scores them, and writes `spec.nodeName`.',
      },
      {
        id: 'd8-mcq-04',
        topic: 'Control Plane',
        question: 'What happens inside the `kube-controller-manager`?',
        options: [
          'Runs infinite reconciliation loops driving actual cluster state toward desired state',
          'Serves static HTML pages for Ingress',
          'Replaces Linux iptables rules on worker nodes',
          'Compiles Dockerfiles into OCI images',
        ],
        correctIndex: 0,
        explanation: 'Controllers (Deployment, ReplicaSet, Node, EndpointSlice) continuously observe, diff, and reconcile.',
      },
      {
        id: 'd8-mcq-05',
        topic: 'Worker Nodes',
        question: 'Which agent runs on every worker node and interacts with `containerd` via CRI to launch containers?',
        options: ['etcd', 'kubelet', 'kube-scheduler', 'helm'],
        correctIndex: 1,
        explanation: '`kubelet` manages Pods assigned to its node, mounts volumes, runs probes, and drives the container runtime.',
      },
      {
        id: 'd8-mcq-06',
        topic: 'Worker Nodes',
        question: 'What is the primary role of `kube-proxy` on a worker node?',
        options: [
          'Encrypting `etcd` backups',
          'Programming iptables/IPVS rules that route Service virtual IPs to backend Pod IPs',
          'Managing TLS certificates for Ingress',
          'Authenticating `kubectl` users',
        ],
        correctIndex: 1,
        explanation: '`kube-proxy` implements Kubernetes Service L4 networking on each node.',
      },
      {
        id: 'd8-mcq-07',
        topic: 'Pods',
        question: 'What do two containers running inside the SAME Pod share?',
        options: [
          'Separate IP addresses and separate loopback interfaces',
          'The same Pod IP address, `localhost` network namespace, and optional shared volumes',
          'Two independent worker nodes automatically',
          'Separate Deployments automatically',
        ],
        correctIndex: 1,
        explanation: 'A Pod\'s pause container owns a shared network namespace so co-located containers talk over `localhost`.',
      },
      {
        id: 'd8-mcq-08',
        topic: 'Pods',
        question: 'How do `initContainers` behave compared to regular application containers in a Pod?',
        options: [
          'They run concurrently with the app forever.',
          'They run sequentially to completion (exit 0) before main containers start.',
          'They only execute when a container crashes.',
          'They bypass scheduling and run on the control plane.',
        ],
        correctIndex: 1,
        explanation: 'Init containers execute in order and must succeed before the main app containers are launched.',
      },
      {
        id: 'd8-mcq-09',
        topic: 'Deployments & ReplicaSets',
        question: 'Which resource should you author for managing stateless replicated apps with rolling updates and rollback history?',
        options: ['Bare Pod', 'ReplicaSet', 'Deployment', 'ConfigMap'],
        correctIndex: 2,
        explanation: 'Deployments manage ReplicaSets automatically and provide versioned rollouts and rollbacks.',
      },
      {
        id: 'd8-mcq-10',
        topic: 'Labels & Selectors',
        question: 'What happens if a Deployment\'s `spec.selector.matchLabels` does not match `spec.template.metadata.labels`?',
        options: [
          'Kubernetes silently fixes the mismatch.',
          'The API server rejects the manifest with a validation error.',
          'The Pods run only on the control plane.',
          'The Pods run without networking.',
        ],
        correctIndex: 1,
        explanation: '`matchLabels` must be a subset of the Pod template labels so the ReplicaSet can own the Pods it creates.',
      },
      {
        id: 'd8-mcq-11',
        topic: 'Services',
        question: 'Which Service type is the default and exposes Pods ONLY inside the cluster?',
        options: ['NodePort', 'LoadBalancer', 'ClusterIP', 'ExternalName'],
        correctIndex: 2,
        explanation: '`ClusterIP` assigns an internal virtual IP reachable only from within cluster Pods/nodes.',
      },
      {
        id: 'd8-mcq-12',
        topic: 'Services',
        question: 'What is the default valid port range for a Kubernetes `NodePort` Service?',
        options: ['80–1023', '8000–9000', '30000–32767', '49152–65535'],
        correctIndex: 2,
        explanation: 'Kubernetes allocates NodePorts from `30000–32767` by default.',
      },
      {
        id: 'd8-mcq-13',
        topic: 'Services',
        question: 'On a Service manifest, which field defines the port your container process is listening on inside the Pod?',
        options: ['port', 'targetPort', 'nodePort', 'clusterPort'],
        correctIndex: 1,
        explanation: '`port` is the Service VIP port; `targetPort` forwards to the actual listening container port.',
      },
      {
        id: 'd8-mcq-14',
        topic: 'CoreDNS',
        question: 'What is the full DNS name to reach Service `api` in Namespace `payments` from a Pod in Namespace `web`?',
        options: [
          'http://api',
          'api.payments.svc.cluster.local',
          'payments.api.node.local',
          'localhost.payments',
        ],
        correctIndex: 1,
        explanation: 'Short name `api` only works within the same namespace; cross-namespace uses `<svc>.<ns>.svc.cluster.local`.',
      },
      {
        id: 'd8-mcq-15',
        topic: 'Namespaces',
        question: 'Which of the following Kubernetes resources is cluster-scoped (NOT inside a Namespace)?',
        options: ['Deployment', 'ConfigMap', 'Node', 'Service'],
        correctIndex: 2,
        explanation: 'Nodes, Namespaces, PersistentVolumes, and ClusterRoles exist at cluster scope.',
      },
      {
        id: 'd8-mcq-16',
        topic: 'Secrets',
        question: 'How are Kubernetes `Secret` values protected in plain YAML manifests by default?',
        options: [
          'AES-256 encrypted automatically by `kubectl`',
          'Base64-encoded only (NOT encrypted)',
          'Hashed irreversibly with bcrypt',
          'Encrypted with TLS 1.3 automatically',
        ],
        correctIndex: 1,
        explanation: 'Base64 is trivial to decode; use RBAC, etcd encryption at rest, and external secret managers.',
      },
      {
        id: 'd8-mcq-17',
        topic: 'ConfigMaps',
        question: 'What happens when a ConfigMap used via `envFrom` is updated?',
        options: [
          'Running container environment variables update instantaneously.',
          'Running Pods keep the old env vars until restarted (`kubectl rollout restart`).',
          'Kubernetes automatically deletes the Namespace.',
          'The API server rejects the ConfigMap edit.',
        ],
        correctIndex: 1,
        explanation: 'Environment variables are read only once at container creation time.',
      },
      {
        id: 'd8-mcq-18',
        topic: 'kubectl',
        question: 'Which flags generate a valid YAML scaffold locally without sending anything to the cluster?',
        options: ['--force --grace-period=0', '--dry-run=client -o yaml', '--watch --all-namespaces', '--record --save-config'],
        correctIndex: 1,
        explanation: '`--dry-run=client -o yaml` renders manifests locally for editing and Git storage.',
      },
      {
        id: 'd8-mcq-19',
        topic: 'Local K8s',
        question: 'Why does a `type: LoadBalancer` Service often remain `<pending>` forever on `kind` or `minikube`?',
        options: [
          'The Pod is out of memory.',
          'Local clusters do not include a cloud load balancer controller by default.',
          '`LoadBalancer` requires Helm.',
          'CoreDNS disables external IPs.',
        ],
        correctIndex: 1,
        explanation: 'Use `NodePort`, `port-forward`, `minikube tunnel`, or MetalLB on local dev clusters.',
      },
      {
        id: 'd8-mcq-20',
        topic: 'Troubleshooting',
        question: 'Which command checks whether a Service actually found healthy backend Pods matching its selector?',
        options: [
          'kubectl get nodes -o wide',
          'kubectl get endpointslices -l kubernetes.io/service-name=<svc>',
          'kubectl version --short',
          'kubectl config view',
        ],
        correctIndex: 1,
        explanation: 'Empty EndpointSlices / Endpoints immediately reveal selector mismatches or unready Pods.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd8-tq-01',
        topic: 'Architecture',
        question: 'Explain the declarative reconciliation loop and why it makes Kubernetes resilient to node and process crashes.',
        modelAnswer: 'Users declare desired state in YAML stored in `etcd`. Controllers continuously run `Observe -> Diff -> Act` loops comparing actual state against desired state. If a Pod dies or a node vanishes, the observed count drops below `spec.replicas`, so the ReplicaSet controller creates a replacement Pod immediately without human intervention.',
        keyPoints: ['Desired vs actual state', 'Continuous control loops', 'No manual SSH/restart scripts'],
      },
      {
        id: 'd8-tq-02',
        topic: 'Scheduling',
        question: 'How does `kube-scheduler` decide which worker node receives a newly created Pod?',
        modelAnswer: 'Scheduling happens in two phases: **Filtering** (eliminates nodes violating hard rules like insufficient CPU/RAM requests, nodeSelector, taints without tolerations, or missing PV zones) and **Scoring** (ranks remaining feasible nodes by soft preferences like least-requested balance, image locality, and topology spread). The highest-scoring node is bound via `kube-apiserver`.',
        keyPoints: ['Filtering phase', 'Scoring phase', 'Binding written back to kube-apiserver'],
      },
      {
        id: 'd8-tq-03',
        topic: 'Pod Internals',
        question: 'What is the pause container inside a Pod and why does Kubernetes create it?',
        modelAnswer: 'The pause container is a tiny idle sandbox process spawned first by `kubelet` to hold the Pod\'s Linux network and IPC namespaces. Because the pause container lives for the entire Pod lifetime, application containers can crash and restart without tearing down the Pod IP or network interface.',
        keyPoints: ['Namespace anchor', 'Preserves Pod IP across app container restarts', 'Shared localhost'],
      },
      {
        id: 'd8-tq-04',
        topic: 'Workloads',
        question: 'Trace the exact relationship between a Deployment, a ReplicaSet, and Pods during an image update.',
        modelAnswer: 'Updating `spec.template.spec.containers[0].image` triggers the Deployment controller to compute a new `pod-template-hash`, create a new ReplicaSet (v2), gradually scale v2 up and the old ReplicaSet (v1) down according to rollout strategy, and retain v1 at 0 replicas for instant rollbacks.',
        keyPoints: ['pod-template-hash', 'Two ReplicaSets during rollout', 'Old RS retained at 0 for rollback'],
      },
      {
        id: 'd8-tq-05',
        topic: 'Services',
        question: 'Explain how a request travels from Pod A to Service `api` backed by Pods B1 and B2.',
        modelAnswer: 'Pod A resolves `api.<ns>.svc.cluster.local` via CoreDNS to the Service\'s virtual `ClusterIP`. The packet leaves Pod A to the node network stack where `kube-proxy` iptables/IPVS rules DNAT the destination IP:port to a healthy backend Pod IP:targetPort populated by the EndpointSlice controller.',
        keyPoints: ['CoreDNS resolution', 'Virtual ClusterIP', 'kube-proxy iptables/IPVS DNAT', 'EndpointSlices'],
      },
      {
        id: 'd8-tq-06',
        topic: 'Namespaces',
        question: 'When should you use multiple Namespaces in one cluster vs separate Kubernetes clusters?',
        modelAnswer: 'Namespaces work well for soft multi-tenancy (dev/staging, app teams within one org, monitoring/ingress tooling) with RBAC, ResourceQuotas, and NetworkPolicies. Separate clusters are recommended for hard isolation boundaries (production vs non-prod, regulatory compliance, independent K8s version upgrades, or untrusted customers) because Namespaces share the same control plane, nodes, and Linux kernel.',
        keyPoints: ['Soft vs hard isolation', 'Shared control plane & kernel', 'Upgrade & compliance blast radius'],
      },
      {
        id: 'd8-tq-07',
        topic: 'Secrets',
        question: 'Explain why committing Kubernetes Secret manifests to Git is risky even though values are base64-encoded.',
        modelAnswer: 'Base64 is reversible encoding with zero secret key—anyone reading the Git repo or `etcd` snapshot can decode plaintext instantly with `base64 -d`. Instead, keep secrets in AWS Secrets Manager / Azure Key Vault and sync them dynamically via External Secrets Operator or the Secrets Store CSI Driver, enable etcd encryption at rest, and lock down RBAC.',
        keyPoints: ['Encoding vs encryption', 'Git history permanence', 'External secret stores + KMS + RBAC'],
      },
      {
        id: 'd8-tq-08',
        topic: 'ConfigMaps',
        question: 'Compare injecting a ConfigMap via `envFrom` vs mounting it as a volume (and mention the `subPath` caveat).',
        modelAnswer: '`envFrom` maps keys to container environment variables—simple, but static for the container lifetime (requires rollout restart to pick up edits). Volume mounts expose keys as files—great for config files like `nginx.conf`—and `kubelet` automatically updates mounted files within ~60 seconds *unless* `subPath` is used, which disables automatic sync.',
        keyPoints: ['Env var static snapshot', 'Volume mount auto-sync', '`subPath` disables updates'],
      },
      {
        id: 'd8-tq-09',
        topic: 'kubectl',
        question: 'Why does `kubectl logs <pod>` sometimes miss the error that caused a Pod to crash?',
        modelAnswer: 'Because Kubernetes restarts crashed containers inside the same Pod; plain `kubectl logs` only prints logs from the *current* newly spawned attempt (which might be empty or still starting). Adding `--previous` (`-p`) fetches logs from the last terminated container instance containing the crash stack trace.',
        keyPoints: ['Container restart resets current log stream', '`--previous` flag reveals crash reason'],
      },
      {
        id: 'd8-tq-10',
        topic: 'Local Dev Tuning',
        question: 'How would you compare `kind`, `minikube`, and Docker Desktop Kubernetes on a 16 GB RAM Windows WSL2 machine?',
        modelAnswer: '`kind` runs nodes as fast Docker containers (~1 GB RAM, multi-node capable, matches CI testing well). `minikube` supports nice add-ons (`metrics-server`, `ingress`, `dashboard`) and explicit caps (`--memory=3072`). Docker Desktop K8s offers one-click setup with minimal tuning flags and slightly higher idle memory. On 16 GB WSL2, `kind` or capped `minikube` gives the best control and headroom.',
        keyPoints: ['RAM footprint', 'Multi-node CI parity (`kind`)', 'Add-on convenience (`minikube`)'],
      },
    ],
    commandTasks: [
      {
        id: 'd8-cmd-01',
        topic: 'YAML Generation',
        prompt: 'Generate a Deployment YAML file named `api-deploy.yaml` for image `nginxinc/nginx-unprivileged:1.27-alpine` named `api` with 3 replicas without creating it in the cluster.',
        expectedCommand: 'kubectl create deployment api --image=nginxinc/nginx-unprivileged:1.27-alpine --replicas=3 --dry-run=client -o yaml > api-deploy.yaml',
        acceptedPatterns: ['kubectl create deployment api --image=nginxinc/nginx-unprivileged:1.27-alpine --replicas=3 --dry-run=client -o yaml > api-deploy.yaml', 'kubectl create deploy api --image=nginxinc/nginx-unprivileged:1.27-alpine --replicas=3 --dry-run=client -o yaml > api-deploy.yaml'],
        explanation: 'Uses imperative scaffolding with `--dry-run=client -o yaml` redirected to a local file.',
        hint: 'Use `kubectl create deployment ... --dry-run=client -o yaml`.',
      },
      {
        id: 'd8-cmd-02',
        topic: 'Namespaces & Context',
        prompt: 'Set your current `kubectl` context default namespace to `taskpulse`.',
        expectedCommand: 'kubectl config set-context --current --namespace=taskpulse',
        acceptedPatterns: ['kubectl config set-context --current --namespace=taskpulse', 'kubectl config set-context --current -n taskpulse'],
        explanation: 'Avoids repeating `-n taskpulse` on every command.',
        hint: 'Use `kubectl config set-context --current --namespace=...`.',
      },
      {
        id: 'd8-cmd-03',
        topic: 'Secrets',
        prompt: 'Decode the base64 value of key `DB_PASSWORD` from Secret `api-secret` in namespace `taskpulse`.',
        expectedCommand: 'kubectl get secret api-secret -n taskpulse -o jsonpath="{.data.DB_PASSWORD}" | base64 -d',
        acceptedPatterns: ['kubectl get secret api-secret -n taskpulse -o jsonpath="{.data.DB_PASSWORD}" | base64 -d', "kubectl get secret api-secret -n taskpulse -o jsonpath='{.data.DB_PASSWORD}' | base64 -d"],
        explanation: 'Extracts the key with `jsonpath` and pipes through `base64 -d`.',
        hint: 'Use `-o jsonpath="{.data.DB_PASSWORD}"` piped to `base64 -d`.',
      },
      {
        id: 'd8-cmd-04',
        topic: 'Scaling & Restart',
        prompt: 'Trigger a graceful rolling restart of Deployment `taskpulse-api` in namespace `taskpulse` after editing a ConfigMap.',
        expectedCommand: 'kubectl rollout restart deployment/taskpulse-api -n taskpulse',
        acceptedPatterns: ['kubectl rollout restart deployment/taskpulse-api -n taskpulse', 'kubectl rollout restart deploy/taskpulse-api -n taskpulse', 'kubectl rollout restart deployment taskpulse-api -n taskpulse'],
        explanation: 'Updates a restart annotation inside the Pod template, causing a zero-downtime rolling replacement.',
        hint: 'Use `kubectl rollout restart`.',
      },
      {
        id: 'd8-cmd-05',
        topic: 'Debugging',
        prompt: 'Retrieve the logs from the PREVIOUS crashed run of container `api` inside Pod `taskpulse-api-abcde` in namespace `taskpulse`.',
        expectedCommand: 'kubectl logs taskpulse-api-abcde -c api -n taskpulse --previous',
        acceptedPatterns: ['kubectl logs taskpulse-api-abcde -c api -n taskpulse --previous', 'kubectl logs taskpulse-api-abcde -n taskpulse -c api --previous', 'kubectl logs -n taskpulse taskpulse-api-abcde -c api -p'],
        explanation: 'The `--previous` (`-p`) flag fetches logs from the terminated instance prior to restart.',
        hint: 'Pass `-c api` and `--previous`.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd8-ts-01',
        topic: 'Services',
        symptom: 'Frontend Pods get `Connection refused` calling `http://taskpulse-api`, even though `taskpulse-api` Pods are Running and Healthy.',
        question: 'What is the most likely cause and how do you diagnose/fix it in 30 seconds?',
        rootCause: 'Service `spec.selector` does not match Pod `metadata.labels` (or `targetPort` differs from container listening port), leaving empty Endpoints.',
        resolutionSteps: [
          'Run `kubectl get endpointslices -n taskpulse -l kubernetes.io/service-name=taskpulse-api`.',
          'If endpoints are `<none>`, run `kubectl get pods -n taskpulse --show-labels` and compare with `kubectl get svc taskpulse-api -o yaml`.',
          'Fix the typo in `spec.selector` and re-apply; verify Pod IPs appear immediately.',
        ],
      },
      {
        id: 'd8-ts-02',
        topic: 'ConfigMaps & Secrets',
        symptom: 'Newly deployed Pods sit permanently in `CreateContainerConfigError`.',
        question: 'What causes this state and how do you fix it?',
        rootCause: 'A ConfigMap or Secret referenced via `envFrom`, `valueFrom`, or `volume` does not exist in the same Namespace (or the referenced key name is misspelled).',
        resolutionSteps: [
          'Run `kubectl describe pod <pod-name>` and read the `Events` message stating the exact missing object or key.',
          'Create or fix the ConfigMap/Secret in the Pod\'s exact Namespace.',
          'Kubernetes retries automatically once the missing resource exists.',
        ],
      },
      {
        id: 'd8-ts-03',
        topic: 'Cross-Namespace DNS',
        symptom: 'A Pod in namespace `frontend` fails to resolve `http://orders-api` (`Could not resolve host`), whereas Pods in `backend` succeed.',
        question: 'Why does short DNS work in one namespace and fail in the other?',
        rootCause: 'CoreDNS search domains only resolve bare service names inside the caller\'s own namespace.',
        resolutionSteps: [
          'Update the caller URL to the FQDN: `http://orders-api.backend.svc.cluster.local`.',
          'Confirm resolution using a temporary curl/nslookup Pod in `frontend`.',
        ],
      },
      {
        id: 'd8-ts-04',
        topic: 'Local Images in kind',
        symptom: 'You built `myapi:1.0.0` locally with Docker, deployed it to `kind`, and the Pod fails with `ErrImagePull` / `ImagePullBackOff`.',
        question: 'Why can\'t `kind` find an image that appears in `docker image ls`?',
        rootCause: '`kind` nodes run their own isolated `containerd` inside the Docker node container and do not share your host Docker daemon image cache.',
        resolutionSteps: [
          'Load the local image into the cluster: `kind load docker-image myapi:1.0.0 --name devops-lab`.',
          'Set `imagePullPolicy: IfNotPresent` in the Deployment YAML.',
          'Re-apply and watch the Pod transition to `Running`.',
        ],
      },
      {
        id: 'd8-ts-05',
        topic: 'kubectl Context',
        symptom: 'After creating a new cluster, `kubectl get pods` returns `The connection to the server localhost:8080 was refused`.',
        question: 'What is wrong and how do you restore connectivity?',
        rootCause: 'No active kubeconfig context is set (`KUBECONFIG` missing/wrong), so `kubectl` falls back to default insecure `http://localhost:8080`.',
        resolutionSteps: [
          'Check `echo $KUBECONFIG` and `kubectl config get-contexts`.',
          'Select the right context (`kubectl config use-context kind-devops-lab`) or export kubeconfig (`kind export kubeconfig --name devops-lab`).',
          'Verify the Docker node container itself is running (`docker ps`).',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd8-sc-01',
        topic: 'Multi-Tier Architecture',
        title: 'Migrating a Docker Compose Stack to Kubernetes',
        scenario: 'Your team has a 3-service Docker Compose app (`web`, `api`, `worker`) that must move to Kubernetes with zero downtime deployments and clean isolation between staging and production teams.',
        question: 'How do you translate each Compose concept into core Kubernetes manifests?',
        modelSolution: 'Create separate Namespaces (`app-staging`, `app-prod`). Map each long-running Compose service (`web`, `api`, `worker`) to a Kubernetes `Deployment` with `replicas >= 2` and resource requests/limits. Replace Compose service DNS links with `ClusterIP` Services (`api` internal only), and expose `web` via `NodePort` locally (or `LoadBalancer`/Ingress in cloud). Move `.env` non-sensitive keys into `ConfigMap`s and passwords into `Secret`s backed by a cloud secret store.',
        tradeoffs: ['More YAML boilerplate than Compose', 'Gains self-healing, rolling updates, and horizontal multi-node scaling'],
      },
      {
        id: 'd8-sc-02',
        topic: 'Secret Governance',
        title: 'Audit Finds Base64 Secrets Committed in GitHub',
        scenario: 'During a security review, an auditor discovers `db-secret.yaml` containing base64-encoded production RDS passwords committed in a team repository.',
        question: 'What immediate and long-term remediation plan do you execute?',
        modelSolution: 'Treat all committed values as compromised: rotate the RDS password immediately, rewrite Git history only if required (rotation is mandatory regardless), and restrict repository access. Remove static `Secret` YAML files from Git and implement External Secrets Operator (or Secrets Store CSI Driver) pulling from AWS Secrets Manager / Azure Key Vault. Enable `etcd` KMS encryption at rest and add Gitleaks/Trivy secret scanning as a mandatory PR check.',
        tradeoffs: ['External secret operators add a small controller dependency to the cluster', 'Eliminates plaintext/base64 credentials in Git completely'],
      },
      {
        id: 'd8-sc-03',
        topic: 'Local Dev Standardization',
        title: '16 GB RAM Developer Laptops Struggling with Local K8s',
        scenario: 'Half of your engineering team runs Windows 11 + WSL2 on 16 GB RAM laptops and complains that Docker Desktop + Kubernetes + VS Code freezes their machines.',
        question: 'How do you standardize local Kubernetes development safely within 16 GB RAM?',
        modelSolution: 'Provide a shared `%UserProfile%\\.wslconfig` template capping `memory=8GB`, `swap=2GB`, and `processors=4`. Standardize on a lightweight single-node `kind` cluster (~1 GB RAM) with a `make dev-up` / `make dev-down` Makefile so devs spin up clusters on demand rather than keeping K8s running all day. Set modest Pod resource requests (`25–50m CPU`, `32–64Mi RAM`) in local overlays so dozens of services fit comfortably.',
        tradeoffs: ['Single-node kind cannot test multi-node node-affinity failure locally', 'Saves 3–5 GB RAM compared to heavyweight VM setups'],
      },
    ],
    miniProject: {
      title: 'Namespace-Isolated Multi-Service DNS Lab',
      prompt: 'Deploy a `backend` Namespace running an internal-only `ClusterIP` API and a `frontend` Namespace running a `NodePort` Nginx proxy calling the API strictly via its full cross-namespace FQDN.',
      requirements: [
        'Two separate Namespaces: `frontend` and `backend`.',
        'Zero Services in `default` namespace.',
        'Cross-namespace call uses `http://api.backend.svc.cluster.local:80/`.',
        'Secret key mounted as a read-only file (`0400`) inside the API Pod.',
      ],
      acceptanceCriteria: [
        'Curl to `http://localhost:30080/api/` succeeds end-to-end.',
        'Deleting one API Pod automatically triggers ReplicaSet replacement with zero manual action.',
        'Clean teardown script removes both namespaces cleanly.',
      ],
      estimatedMinutes: 35,
    },
  },
  interviews: [
    {
      id: 'd8-int-01',
      dayNumber: 8,
      category: 'Beginner',
      topic: 'Pods vs Containers',
      question: 'Why does Kubernetes wrap containers inside Pods instead of scheduling containers directly?',
      modelAnswer: 'A Pod is the atomic unit of scheduling that lets tightly coupled helper processes (like a sidecar proxy or init container) share one IP address (`localhost` network namespace), IPC namespace, and local storage volumes on the same node, while still letting each container keep its own filesystem image and resource limits.',
      keyTerms: ['atomic unit', 'shared network namespace', 'pause container', 'sidecar', 'init container'],
      followUpQuestion: 'Can two containers in the same Pod both listen on port 8080?',
      followUpAnswer: 'No—because they share one network namespace, binding the same port causes an `address already in use` crash.',
    },
    {
      id: 'd8-int-02',
      dayNumber: 8,
      category: 'Intermediate',
      topic: 'Services & EndpointSlices',
      question: 'How does Kubernetes Service discovery work internally when Pod A calls `http://orders-api`?',
      modelAnswer: 'CoreDNS resolves `orders-api` to the Service\'s virtual `ClusterIP`. The packet hits `kube-proxy` iptables/IPVS rules on Pod A\'s node, which DNAT the destination to one of the healthy backend Pod IPs stored in the Service\'s `EndpointSlice` (kept updated by the EndpointSlice controller).',
      keyTerms: ['CoreDNS', 'ClusterIP', 'kube-proxy', 'iptables/IPVS', 'EndpointSlice'],
      followUpQuestion: 'What happens to a Service\'s EndpointSlice if a Pod is running but fails its readiness check?',
      followUpAnswer: 'The Pod\'s IP is removed from the ready endpoints automatically so `kube-proxy` stops sending new traffic to it until it becomes ready again.',
    },
    {
      id: 'd8-int-03',
      dayNumber: 8,
      category: 'Advanced',
      topic: 'Control Plane Architecture',
      question: 'Walk through what happens inside the control plane and worker node if `etcd` temporarily goes down, vs if `kube-apiserver` goes down.',
      modelAnswer: 'Existing running Pods on worker nodes generally continue serving traffic via already-programmed `kube-proxy` rules and `containerd` processes! However, no new scheduling, scaling, Deployments, config updates, or self-healing can happen while the API server or `etcd` is unavailable. If `etcd` loses quorum, writes fail completely (read-only/unavailable) until quorum or a snapshot restore completes.',
      keyTerms: ['data plane vs control plane', 'etcd quorum', 'Raft', 'kube-proxy continuity'],
      followUpQuestion: 'Why is `etcd` typically deployed with 3 or 5 nodes instead of 2 or 4?',
      followUpAnswer: 'Raft requires a strict majority (`N/2 + 1`) for quorum. An odd count tolerates the same failures as the next even number (3 and 4 both tolerate only 1 failure) while avoiding wasted cost and split-brain ties.',
    },
    {
      id: 'd8-int-04',
      dayNumber: 8,
      category: 'Scenario',
      topic: 'ConfigMaps & Secrets at Scale',
      question: 'How would you structure configuration and secrets for a single Docker image deployed across `dev`, `staging`, and `prod` namespaces?',
      modelAnswer: 'Build the image once and keep environment-specific settings entirely outside the image. Store non-sensitive values (`LOG_LEVEL`, upstream URLs) in per-namespace `ConfigMap`s. Never store real Secrets in Git—use External Secrets Operator (or Secrets Store CSI Driver) referencing environment-scoped paths in AWS Secrets Manager or Azure Key Vault, backed by RBAC and `etcd` KMS encryption at rest.',
      keyTerms: ['build once', 'ConfigMap', 'External Secrets Operator', 'KMS encryption', 'RBAC'],
      followUpQuestion: 'How do you roll out a changed env-var ConfigMap safely?',
      followUpAnswer: 'Trigger `kubectl rollout restart deployment/<name>` (or better, append a config checksum annotation via Helm/Kustomize so Kubernetes rolls Pods automatically whenever the ConfigMap changes).',
    },
    {
      id: 'd8-int-05',
      dayNumber: 8,
      category: 'Troubleshooting',
      topic: 'Service Selector Mismatch',
      question: 'Users report 100% timeouts calling a new Service even though `kubectl get pods` shows 3/3 Pods Running. Walk through your exact troubleshooting steps.',
      modelAnswer: '1) Run `kubectl get endpointslices -l kubernetes.io/service-name=<svc>` to see if backend IPs exist. 2) If empty, compare `kubectl get svc <svc> -o yaml` (`spec.selector`) against `kubectl get pods --show-labels`. 3) If populated, compare Service `targetPort` against the actual listening port inside the container (`kubectl exec` / logs). 4) Test DNS and direct Pod IP reachability from a temporary curl Pod.',
      keyTerms: ['EndpointSlice', 'selector mismatch', 'targetPort', 'Pod labels', 'curl debug Pod'],
      followUpQuestion: 'What if the selector matches perfectly but Endpoints are still empty?',
      followUpAnswer: 'Check if Pods are failing their readiness probe (`READY 0/1`), or if the Service was accidentally created in a different Namespace than the Pods.',
    },
    {
      id: 'd8-int-06',
      dayNumber: 8,
      category: 'Command',
      topic: 'Everyday kubectl Fluency',
      question: 'How do you quickly (a) print all Pod IPs and node names, (b) generate a ClusterIP Service YAML locally, and (c) switch namespaces permanently in your current context?',
      modelAnswer: '(a) `kubectl get pods -o wide` (or `-o custom-columns`); (b) `kubectl create service clusterip api --tcp=80:8080 --dry-run=client -o yaml > svc.yaml`; (c) `kubectl config set-context --current --namespace=taskpulse`.',
      keyTerms: ['-o wide', '--dry-run=client -o yaml', 'set-context --current'],
      followUpQuestion: 'How do you look up valid YAML fields offline without opening a browser?',
      followUpAnswer: 'Use `kubectl explain <resource>.<field>` (e.g., `kubectl explain service.spec.ports`).',
    },
    {
      id: 'd8-int-07',
      dayNumber: 8,
      category: 'Incident',
      topic: 'Deleted Production Deployment via Wrong Context',
      question: 'Incident: An engineer meant to wipe `dev`, ran `kubectl delete -f .` while pointed at the `prod` context, and took down the API. What happens right now, how do you recover fastest, and how do you prevent it forever?',
      modelAnswer: 'Immediately stop further commands, check `kubectl config current-context`, verify if GitOps (Argo CD/Flux) is auto-healing or re-apply the exact prod manifests from Git (`kubectl apply -f prod/`). Once Pods come back, verify Services/EndpointSlices and run smoke checks. Prevention: separate prod clusters/RBAC (no human `delete` rights in prod; changes go strictly via GitOps PRs), use distinct kubeconfig files or `kubectx` prompts showing prod in red, and enable admission controls/audit logs.',
      keyTerms: ['context safety', 'GitOps recovery', 'RBAC least privilege', 'blast radius', 'postmortem'],
      followUpQuestion: 'Why didn\'t a ReplicaSet save the Pods when the Deployment was deleted?',
      followUpAnswer: 'By default, deleting a Deployment cascades deletion to its owned ReplicaSet and Pods unless `--cascade=orphan` was explicitly specified.',
    },
  ],
  resources: [
    {
      title: 'Kubernetes Cluster Architecture',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/architecture/',
      description: 'Official overview of control plane components, worker nodes, CRI, and cluster communication paths.',
      technology: 'Kubernetes',
    },
    {
      title: 'Pods, Deployments & ReplicaSets',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/workloads/controllers/deployment/',
      description: 'Complete guide to declarative Deployment manifests, selectors, ReplicaSets, scaling, and rollouts.',
      technology: 'Kubernetes',
    },
    {
      title: 'Kubernetes Services & Networking',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/services-networking/service/',
      description: 'Reference for ClusterIP, NodePort, LoadBalancer, EndpointSlices, and CoreDNS service discovery.',
      technology: 'Kubernetes',
    },
    {
      title: 'ConfigMaps & Secrets',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/configuration/secret/',
      description: 'Official documentation covering Secret types, base64 encoding caveat, volume mounts, and encryption at rest.',
      technology: 'Kubernetes',
    },
    {
      title: 'Namespaces Overview',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/overview/working-with-objects/namespaces/',
      description: 'How Namespaces isolate cluster objects, naming scopes, and ResourceQuotas.',
      technology: 'Kubernetes',
    },
    {
      title: 'kubectl Quick Reference',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/reference/kubectl/quick-reference/',
      description: 'Official cheat sheet for imperative scaffolding, contexts, jsonpath, logs, and rollout commands.',
      technology: 'Kubernetes',
    },
  ],
};
