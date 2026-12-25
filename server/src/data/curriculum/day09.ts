import type { DayCurriculum } from '../../../../shared/types.js';

export const day09: DayCurriculum = {
  dayNumber: 9,
  slug: 'advanced-kubernetes',
  title: 'Advanced Kubernetes, Helm & Managed Clusters (EKS/AKS)',
  subtitle: 'Ingress (NGINX/ALB/AppGW), PV/PVC/StorageClasses, probes, requests/limits, HPA/VPA/CA, Helm, rollbacks & troubleshooting',
  phase: 'Phase 3: Containerization & Orchestration',
  estimatedHours: 6,
  difficulty: 'Advanced',
  skills: ['Kubernetes', 'AWS', 'Azure', 'Networking', 'DevSecOps', 'Monitoring', 'CI/CD'],
  overview:
    'Running Pods in a local cluster is only the beginning—production Kubernetes demands L7 Ingress routing with TLS, durable dynamic storage, accurate startup/readiness/liveness probes, right-sized CPU/memory requests and limits, automated scaling (HPA/VPA/Cluster Autoscaler), repeatable packaging with Helm, zero-downtime rolling updates and instant rollbacks, cloud-managed EKS/AKS fluency, and rapid diagnosis of `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, `OOMKilled`, and Service selector mismatches.',
  objectives: [
    'Route HTTP/HTTPS traffic cleanly via Ingress resources backed by NGINX, AWS ALB (Load Balancer Controller), or Azure Application Gateway (AGIC).',
    'Provision durable dynamic storage using PersistentVolumes (PV), PersistentVolumeClaims (PVC), and StorageClasses.',
    'Configure startup, readiness, and liveness probes alongside CPU/memory requests and limits to prevent cascading failures and OOMKills.',
    'Design multi-layer autoscaling combining HPA (Pod count), VPA (Pod sizing), and Cluster Autoscaler (node count).',
    'Package, parameterize, upgrade, and roll back production apps with Helm, manage EKS vs AKS cost safely, and triage the top 5 Kubernetes Pod failures.',
  ],
  costWarning: {
    level: 'LOW_COST',
    summary:
      'Complete ALL labs, Ingress, PVC, probes, HPA, Helm, and troubleshooting drills locally on `kind`/`minikube` for $0.00. Only spin up AWS EKS or Azure AKS if you explicitly want to test managed cloud clusters—both incur hourly charges!',
    estimatedCost: '$0.00 locally on kind/minikube. Managed cloud warning: AWS EKS control plane costs $0.10/hr (~$73/month) PLUS EC2 worker nodes (e.g., 2× t3.medium ≈ $0.083/hr) + NAT/ALB charges. Azure AKS Free tier has $0 control plane, BUT VM worker nodes (e.g., 2× Standard_B2s ≈ $0.083/hr) + Load Balancer + Managed Disks cost money.',
    cleanupReminder:
      'CRITICAL: Delete EKS (`eksctl delete cluster --name demo-eks` or Terraform destroy) or AKS (`az group delete --name rg-aks-demo --yes --no-wait`) IMMEDIATELY after your demo—never leave cloud clusters idling overnight!',
    tips: [
      'Default to local `kind` on 16 GB RAM WSL2 for 100% of hands-on practice.',
      'Before running `eksctl` or `az aks create`, set a 1-hour reminder and verify billing alerts are active.',
      'After deleting EKS/AKS, double-check orphaned EBS volumes, Managed Disks, Load Balancers (ALBs/NLBs), and NAT Gateways in the console.',
      'Avoid enabling AKS Standard tier SLA ($0.10/hr) during learning—use the Free control plane tier if testing AKS.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: Ingress & Storage', duration: '65 min', focus: 'NGINX/ALB/AppGW Ingress, TLS, PV/PVC/StorageClasses, CSI drivers' },
    { block: 'Block 2: Probes & Autoscaling', duration: '65 min', focus: 'Startup/Readiness/Liveness probes, requests/limits, QoS, HPA/VPA/CA' },
    { block: 'Block 3: Helm & Rollouts', duration: '60 min', focus: 'Helm charts, values, templates, upgrades, rolling updates, rollbacks' },
    { block: 'Block 4: EKS, AKS & Troubleshooting', duration: '65 min', focus: 'EKS vs AKS costs/IAM, CrashLoopBackOff, ImagePullBackOff, Pending, OOMKilled' },
    { block: 'Block 5: Production Lab & Project', duration: '85 min', focus: 'Deploy Helm-packaged app with Ingress, PVC, probes, HPA & rollback drill' },
    { block: 'Block 6: Assessment & Prep', duration: '20 min', focus: '20 MCQs, command tasks, troubleshooting drills, and interview Q&A' },
  ],
  architectureDiagram: `
+---------------------------------------------------------------------------------+
|                   PRODUCTION-STYLE KUBERNETES ARCHITECTURE                      |
+---------------------------------------------------------------------------------+
|                                                                                 |
|   [HTTPS Client] ---> TLS ---> [Ingress Controller: NGINX | AWS ALB | AppGW]    |
|                                       |                                         |
|                         +-------------+-------------+                           |
|                         | host/path: /              | host/path: /api           |
|                         v                           v                           |
|                 [Service: web]              [Service: api]                      |
|                         |                           |                           |
|                         v                           v                           |
|            [Deployment: web]           [Deployment: api] <-- [HPA (CPU 60%)]    |
|            (probes + limits)           (startup/ready/live + req/lim)           |
|                                               |                                 |
|                                               v                                 |
|                                      [PVC: data-claim]                          |
|                                               |                                 |
|                                               v                                 |
|                               [StorageClass: gp3 | managed-csi | standard]      |
|                                               |                                 |
|                                               v                                 |
|                               [Dynamically Provisioned PV: EBS | Azure Disk]    |
|                                                                                 |
|   Packaged & Versioned via: [Helm Chart v1.0.0 -> Upgrade v1.1.0 -> Rollback]   |
+---------------------------------------------------------------------------------+`,
  lessons: [
    {
      id: 'day09-lesson-01',
      dayNumber: 9,
      orderIndex: 1,
      title: 'Ingress Routing & L7 Traffic Management (NGINX, ALB & AppGW)',
      summary: 'Replace dozens of expensive cloud LoadBalancers with centralized HTTP/HTTPS host, path, and TLS routing using Ingress and Ingress Controllers.',
      durationMinutes: 45,
      skills: ['Kubernetes', 'Networking', 'AWS', 'Azure'],
      introduction:
        'Exposing every microservice as its own `type: LoadBalancer` Service works poorly in production: each Service provisions a separate cloud load balancer (multiplying monthly bills), offers zero URL path routing, and forces each app to manage its own TLS certificates. Kubernetes **Ingress** solves this at Layer 7 (HTTP/HTTPS) by centralizing routing rules and TLS termination behind a single entry point.',
      definition:
        'An **Ingress** is an API object defining HTTP/HTTPS host- and path-based routing rules and TLS settings targeting internal `ClusterIP` Services. An **Ingress Controller** is the actual reverse proxy (e.g., NGINX, AWS ALB, Azure AppGW) that watches Ingress objects and programs those rules.',
      whyNeeded:
        'One Ingress Controller can route `api.example.com`, `app.example.com`, and `example.com/admin` over a single load balancer IP with centralized HTTPS certificates (cert-manager / ACM / Key Vault), saving cloud costs and simplifying security policies.',
      howItWorksInternally:
        'Creating an `Ingress` YAML object by itself does **nothing**—just like writing a route rule with no web server listening. An **Ingress Controller** Deployment watches `kube-apiserver` for `networking.k8s.io/v1` Ingress objects matching its `spec.ingressClassName` (e.g., `nginx`, `alb`, `azure/application-gateway`). When a match changes, the controller dynamically reloads its routing table (NGINX config / Envoy xDS) or calls cloud APIs (AWS Load Balancer Controller updates ALB Target Groups; AGIC updates Azure Application Gateway backend pools).',
      architecture:
        'Internet Client -> DNS -> Cloud LoadBalancer / Local Port 80/443 -> Ingress Controller (NGINX | ALB | AppGW) [TLS Termination + Host/Path Rules] -> Internal ClusterIP Service -> Ready Pods.',
      components: [
        { name: 'Ingress Resource (`networking.k8s.io/v1`)', role: 'Declarative YAML mapping hostnames, URL paths (`Prefix` / `Exact`), and TLS Secrets to backend Services.' },
        { name: 'NGINX Ingress Controller', role: 'Most popular portable open-source controller running inside cluster Pods (`ingress-nginx`); ideal for `kind`, EKS, and AKS.' },
        { name: 'AWS Load Balancer Controller (ALB)', role: 'Provisions native AWS Application Load Balancers targeting EKS Pods directly (`ip` mode) with ACM TLS certificates and WAF.' },
        { name: 'Azure Application Gateway (AGIC)', role: 'Connects AKS directly to Azure Application Gateway (L7 WAF + TLS + autoscaling) for native Azure routing.' },
        { name: 'IngressClass', role: 'Declares which controller owns an Ingress object when multiple controllers coexist in one cluster.' },
      ],
      realWorldUseCases: [
        'Routing `taskpulse.example.com/` to `taskpulse-web` and `taskpulse.example.com/api` to `taskpulse-api` behind one HTTPS endpoint.',
        'Automating Let\'s Encrypt TLS certificate issuance and renewal via `cert-manager` annotations on Ingress.',
        'Attaching AWS WAF or Azure WAF policies once at the Ingress edge rather than duplicating rate-limiting in every service.',
        'Migrating cleanly from legacy Ingress toward the newer Kubernetes **Gateway API** for role-separated platform teams.',
      ],
      detailedExplanation:
        'Always specify `spec.ingressClassName` explicitly (`nginx`, `alb`, `azure-application-gateway`). Notice two common gotchas: (1) backend Services referenced by Ingress stay `type: ClusterIP`—you do not need NodePort for NGINX or ALB `ip` mode; (2) Ingress `pathType: Prefix` with `/api` sends `/api/health` directly to the backend unless you explicitly configure a rewrite annotation (like `nginx.ingress.kubernetes.io/rewrite-target: /$2`). Note that **Kubernetes Gateway API** is the modern successor to Ingress for advanced traffic splitting, though Ingress remains ubiquitous across EKS/AKS.',
      practicalImplementation:
        'On local `kind`, install `ingress-nginx` using the official kind provider manifest and forward ports `80->8080` and `443->8443` in `kind-config.yaml`. Send test requests with `curl -H "Host: taskpulse.local" http://localhost:8080/api/` or add `127.0.0.1 taskpulse.local` to your hosts file.',
      commands: [
        {
          command: 'kubectl get ingressclass && kubectl get ingress -A',
          description: 'List available IngressClasses and active Ingress routes',
          explanation: 'Verifies an Ingress Controller is installed and whether an address/IP has been assigned to your Ingress.',
          expectedOutput: 'NAME    CONTROLLER             PARAMETERS   AGE\nnginx   k8s.io/ingress-nginx   <none>       5m',
        },
        {
          command: 'curl -i -H "Host: taskpulse.local" http://localhost:8080/api/health',
          description: 'Test virtual-host routing locally without editing `/etc/hosts`',
          explanation: 'Passes the HTTP `Host` header directly to local `ingress-nginx` mapped to port `8080`.',
          expectedOutput: 'HTTP/1.1 200 OK\n{"status":"ok"}',
        },
      ],
      configurationExamples: [
        {
          title: 'Multi-Path Ingress Manifest (NGINX)',
          filename: 'ingress.yaml',
          language: 'yaml',
          code: `apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: taskpulse-ingress
  namespace: taskpulse
  annotations:
    nginx.ingress.kubernetes.io/ssl-redirect: "false"
spec:
  ingressClassName: nginx
  rules:
    - host: taskpulse.local
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend:
              service:
                name: taskpulse-api
                port:
                  number: 80
          - path: /
            pathType: Prefix
            backend:
              service:
                name: taskpulse-web
                port:
                  number: 80`,
          explanation: 'Routes `/api` traffic to `taskpulse-api:80` and all other paths on `taskpulse.local` to `taskpulse-web:80` through one controller.',
        },
      ],
      commonErrors: [
        {
          error: 'Ingress returns `404 Not Found` from NGINX even though rules exist',
          cause: 'HTTP request `Host` header did not match `spec.rules[0].host`, or `ingressClassName` was omitted.',
          fix: 'Verify `ingressClassName: nginx` matches `kubectl get ingressclass` and pass `-H "Host: taskpulse.local"` (or omit `host:` for wildcard local testing).',
        },
        {
          error: 'Ingress returns `502 Bad Gateway` or `503 Service Temporarily Unavailable`',
          cause: 'Backend Service name/port mismatch or zero healthy Endpoints behind the Service.',
          fix: 'Check `kubectl get endpointslices -n taskpulse` and confirm backend Pods pass readiness probes.',
        },
      ],
      troubleshooting: [
        'Inspect controller logs live with `kubectl logs -n ingress-nginx -l app.kubernetes.io/name=ingress-nginx --tail=50`.',
        'Run `kubectl describe ingress taskpulse-ingress -n taskpulse` to view AWS ALB controller reconciliation events or syntax warnings.',
      ],
      securityBestPractices: [
        'Terminate TLS 1.2/1.3 at the Ingress edge using `cert-manager` (or AWS ACM / Azure Key Vault certs) and force HTTPS redirect in production.',
        'Enable rate-limiting, request size caps, and WAF integration on public-facing Ingress rules.',
        'Keep backend Services internal (`ClusterIP`).',
      ],
      awsExamples: {
        title: 'AWS Load Balancer Controller Annotations (EKS ALB)',
        description: 'Switches the exact same Ingress spec to provision an AWS Application Load Balancer with ACM TLS and direct Pod IP routing.',
        example: 'alb.ingress.kubernetes.io/scheme: internet-facing\nalb.ingress.kubernetes.io/target-type: ip\nalb.ingress.kubernetes.io/certificate-arn: arn:aws:acm:us-east-1:123456789012:certificate/abc...',
      },
      azureEquivalents: {
        title: 'Azure Application Gateway Ingress Controller (AKS)',
        description: 'Provisions or updates an Azure Application Gateway L7 WAF fronting AKS Services.',
        example: 'kubernetes.io/ingress.class: azure/application-gateway\nappgw.ingress.kubernetes.io/ssl-redirect: "true"',
      },
      interviewQuestions: [
        {
          question: 'Why does applying an `Ingress` YAML do nothing if no Ingress Controller is installed?',
          answer: 'An `Ingress` is strictly a declarative routing configuration object stored in `etcd`. Without an Ingress Controller watching those objects (such as `ingress-nginx`, AWS Load Balancer Controller, or AGIC), nothing listens on ports 80/443 or programs proxy/load-balancer rules.',
        },
        {
          question: 'When would you choose NGINX Ingress vs AWS ALB Ingress on EKS?',
          answer: 'Choose NGINX Ingress for cloud-portable manifests, lower cost (one NLB serving many hosts/namespaces), and rich Lua/rewrite middleware. Choose AWS ALB Ingress when you want deep native AWS integration (ACM auto-renewed certs, AWS WAF, Cognito OIDC auth, direct Pod IP targeting without an extra NGINX hop).',
        },
      ],
      practicalAssignment: {
        title: 'Test Host & Path Routing Locally',
        objective: 'Route `/` and `/api` via `ingress-nginx` inside `kind`.',
        steps: [
          'Install `ingress-nginx` in `kind` and wait for controller readiness.',
          'Apply `ingress.yaml` pointing to `taskpulse-web` and `taskpulse-api`.',
          'Test both routes using `curl -H "Host: taskpulse.local" http://localhost:8080/...`.',
        ],
        deliverable: 'Outputs showing HTTP 200 responses from both services through a single Ingress.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day09-lesson-02',
      dayNumber: 9,
      orderIndex: 2,
      title: 'Persistent Storage: PVs, PVCs & StorageClasses',
      summary: 'Store durable state safely beyond Pod lifetimes using dynamic provisioning, PersistentVolumeClaims, StorageClasses, access modes, and cloud CSI drivers.',
      durationMinutes: 50,
      skills: ['Kubernetes', 'AWS', 'Azure', 'Linux'],
      introduction:
        'Container filesystems and `emptyDir` volumes disappear the instant a Pod is deleted or rescheduled onto another node. Databases, uploads, Prometheus metrics, and message queues require storage whose lifecycle is decoupled from Pods. Kubernetes abstracts underlying block/file storage (AWS EBS/EFS, Azure Disk/Files, local host disks) behind **PersistentVolumes (PV)**, **PersistentVolumeClaims (PVC)**, and **StorageClasses**.',
      definition:
        'A **PersistentVolume (PV)** is a cluster-scoped piece of durable storage. A **PersistentVolumeClaim (PVC)** is a namespaced request for storage size and access mode by an application. A **StorageClass** defines a storage "profile" (SSD type, IOPS, reclaim policy, CSI driver) enabling **dynamic provisioning** of PVs on demand.',
      whyNeeded:
        'Decoupling storage requests (PVCs written by app developers) from infrastructure provisioning (StorageClasses defined by platform engineers) keeps application YAML portable across local `kind`, AWS EKS, and Azure AKS without embedding disk IDs.',
      howItWorksInternally:
        'When a Pod references a PVC bound to a StorageClass with `volumeBindingMode: WaitForFirstConsumer`, Kubernetes delays creating the cloud disk until `kube-scheduler` picks the Pod\'s node (and Availability Zone!). Then the CSI provisioner calls AWS EBS (`ebs.csi.aws.com`) or Azure Disk (`disk.csi.azure.com`) APIs to create the disk in that exact AZ, creates a matching PV, binds `PVC <-> PV`, and `kubelet` attaches and mounts it into the container.',
      architecture:
        'Pod (volumeMounts -> persistentVolumeClaim) -> PVC (namespaced request: 1Gi RWO) -> StorageClass (gp3 | managed-csi | standard) -> CSI Driver -> Auto-Created PV -> Cloud Disk (EBS / Azure Disk) or Local Volume.',
      components: [
        { name: 'PersistentVolume (PV)', role: 'Cluster-scoped representation of a real backing disk or NFS share.' },
        { name: 'PersistentVolumeClaim (PVC)', role: 'Namespaced request claiming storage capacity, `accessModes`, and `storageClassName`.' },
        { name: 'StorageClass', role: 'Template enabling automatic dynamic PV creation with cloud-specific CSI parameters and reclaim policies.' },
        { name: 'Access Modes', role: '`ReadWriteOnce` (RWO — single node, EBS/Azure Disk), `ReadOnlyMany` (ROX), `ReadWriteMany` (RWX — multi-node shared, EFS/Azure Files).' },
        { name: 'Reclaim Policy', role: '`Delete` (destroys backing disk when PVC deleted—default in cloud) vs `Retain` (keeps disk safe for recovery/backups—safer for production DBs!).' },
      ],
      realWorldUseCases: [
        'Running Prometheus or Grafana state on a `gp3` (EBS) or `managed-csi` (Azure Disk) PVC with `reclaimPolicy: Retain`.',
        'Sharing uploaded media across 5 web Pods simultaneously using `ReadWriteMany` backed by AWS EFS or Azure Files.',
        'Pairing StatefulSets with `volumeClaimTemplates` so every PostgreSQL/Kafka replica gets its own dedicated durable disk.',
        'Preventing multi-AZ scheduling deadlocks by setting `volumeBindingMode: WaitForFirstConsumer`.',
      ],
      detailedExplanation:
        'Two classic production traps to avoid: (1) Trying to mount an `RWO` disk (AWS EBS / Azure Disk) simultaneously into two replicas on *different* worker nodes—the second Pod gets stuck in `Multi-Attach error for volume`! Use `RWO` with single-replica Deployments (`strategy: Recreate`) or StatefulSets, and use `RWX` (EFS/Azure Files) for multi-Pod shared writes. (2) Leaving `reclaimPolicy: Delete` on production databases—one accidental `kubectl delete pvc` permanently wipes the EBS volume or Azure Disk.',
      practicalImplementation:
        'Local `kind` ships with Rancher\'s `local-path-provisioner` (`standard` StorageClass, `WaitForFirstConsumer`), so dynamic PVCs work right out of the box with zero cloud bills! Always verify binding with `kubectl get pv,pvc`.',
      commands: [
        {
          command: 'kubectl get storageclass && kubectl get pv,pvc -A',
          description: 'Inspect available StorageClasses and PVC binding status',
          explanation: 'Confirms which StorageClass is `(default)` and whether PVCs show `Bound` vs `Pending`.',
          expectedOutput: 'NAME                 PROVISIONER             VOLUMEBINDINGMODE\nstandard (default)   rancher.io/local-path   WaitForFirstConsumer',
        },
        {
          command: 'kubectl describe pvc data-claim -n taskpulse',
          description: 'Troubleshoot a Pending PVC',
          explanation: 'Reveals missing StorageClass, unsupported access mode, or waiting-for-first-consumer state.',
          expectedOutput: 'Status: Bound   Volume: pvc-9a8b...',
        },
      ],
      configurationExamples: [
        {
          title: 'Dynamic PersistentVolumeClaim (Portable Across kind/EKS/AKS)',
          filename: 'pvc.yaml',
          language: 'yaml',
          code: `apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: taskpulse-data
  namespace: taskpulse
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
  # Omit storageClassName to use the cluster default
  # (standard on kind, gp3 on EKS, managed-csi on AKS)`,
          explanation: 'Requests 1 GiB RWO storage using the cluster\'s default dynamic StorageClass.',
        },
        {
          title: 'Production StorageClass Example (Retain + WaitForFirstConsumer)',
          filename: 'storageclass-prod.yaml',
          language: 'yaml',
          code: `apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-retain-ebs
provisioner: ebs.csi.aws.com
volumeBindingMode: WaitForFirstConsumer
reclaimPolicy: Retain
allowVolumeExpansion: true
parameters:
  type: gp3
  encrypted: "true"`,
          explanation: 'Creates encrypted AWS `gp3` volumes only after Pod placement chooses the AZ, allows live resizing, and retains disks on PVC deletion.',
        },
      ],
      commonErrors: [
        {
          error: 'PVC stays `Pending` with `waiting for first consumer to be created`',
          cause: 'Not actually an error! StorageClass uses `WaitForFirstConsumer`.',
          fix: 'Deploy a Pod referencing the PVC; once scheduled, the PV provisions and binds automatically.',
        },
        {
          error: 'New Pod hangs in `ContainerCreating` with `Multi-Attach error for volume`',
          cause: 'An `RWO` volume (EBS / Azure Disk) is still attached to a Pod on another node during a RollingUpdate.',
          fix: 'Use `strategy: { type: Recreate }` for single-replica stateful apps, switch to `RWX` (EFS/Azure Files), or use a StatefulSet.',
        },
      ],
      troubleshooting: [
        'Run `kubectl get events -n <ns> --field-selector involvedObject.kind=PersistentVolumeClaim` to inspect CSI errors.',
        'Note: AWS EKS and Azure AKS require their CSI drivers (EBS CSI add-on on EKS must be installed explicitly!).',
      ],
      securityBestPractices: [
        'Always enable disk encryption (`encrypted: "true"` with KMS) inside cloud StorageClasses.',
        'Set `reclaimPolicy: Retain` on production database StorageClasses and run automated backups (Velero / AWS Backup / Azure Backup).',
        'Set `fsGroup` in Pod `securityContext` so non-root containers have write permissions on mounted volumes.',
      ],
      awsExamples: {
        title: 'Amazon EKS EBS CSI & EFS CSI Drivers',
        description: 'Use `gp3` via `ebs.csi.aws.com` for RWO block storage and Amazon EFS CSI for RWX shared file storage across multiple EKS nodes.',
        example: 'aws eks create-addon --cluster-name demo-eks --addon-name aws-ebs-csi-driver',
      },
      azureEquivalents: {
        title: 'Azure Disk CSI & Azure Files CSI on AKS',
        description: 'AKS pre-installs `managed-csi` (Azure Disk, RWO) and `azurefile-csi` (Azure Files, RWX) StorageClasses.',
        example: 'kubectl get storageclass managed-csi azurefile-csi',
      },
      interviewQuestions: [
        {
          question: 'Why is `volumeBindingMode: WaitForFirstConsumer` strongly recommended for cloud clusters spanning multiple Availability Zones?',
          answer: 'Cloud block disks (AWS EBS, Azure Disk) are zonal. With `Immediate` binding, Kubernetes might create the disk in AZ-a before the scheduler places the Pod in AZ-b—resulting in an unschedulable deadlock. `WaitForFirstConsumer` delays provisioning until the Pod is scheduled, ensuring disk and Pod land in the exact same AZ.',
        },
        {
          question: 'What is the difference between `reclaimPolicy: Delete` and `Retain`?',
          answer: 'With `Delete` (often the cloud default), deleting a PVC automatically deletes the PV and permanently destroys the underlying EBS volume/Azure Disk. With `Retain`, deleting the PVC leaves the PV and cloud disk intact (marked `Released`) so operators can recover data safely.',
        },
      ],
      practicalAssignment: {
        title: 'Verify PVC Durability Across Pod Restarts',
        objective: 'Write a file onto a dynamically provisioned PVC in `kind`, delete the Pod, recreate it, and confirm the file survived.',
        steps: [
          'Apply `pvc.yaml` in namespace `taskpulse`.',
          'Mount it inside a temporary Pod at `/data` and write `persisted-on-day09` to `/data/check.txt`.',
          'Delete the Pod (`kubectl delete pod ...`), verify PVC stays `Bound`.',
          'Create a new Pod mounting `taskpulse-data` and read `/data/check.txt`.',
        ],
        deliverable: 'Output showing `persisted-on-day09` survived Pod replacement.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day09-lesson-03',
      dayNumber: 9,
      orderIndex: 3,
      title: 'Health Probes, Resource Requests/Limits & Autoscaling',
      summary: 'Keep Pods self-healing and traffic-safe with startup/readiness/liveness probes, prevent OOMKills and throttling with proper requests/limits, and scale automatically with HPA/VPA/CA.',
      durationMinutes: 65,
      skills: ['Kubernetes', 'Monitoring', 'AWS', 'Azure'],
      introduction:
        'A container process simply staying alive (PID 1 running) does not mean your app is ready to serve requests—it could be warming up caches, deadlocked, or disconnected from the database. Without probes, Kubernetes routes live users to broken Pods. Without CPU/memory requests and limits, a single leaky Pod can starve an entire worker node. And without autoscaling, traffic spikes cause outages while off-peak hours waste cloud budgets.',
      definition:
        '**Probes** are periodic health checks executed by `kubelet`: **startupProbe** (has slow boot finished?), **readinessProbe** (should Services send traffic?), and **livenessProbe** (should the container be restarted?). **Requests** guarantee scheduler resources; **limits** cap maximum usage. **Autoscalers** (HPA, VPA, Cluster Autoscaler) adjust Pod counts, Pod sizing, and node counts dynamically.',
      whyNeeded:
        'Probes eliminate dropped requests during rolling updates and automatically cure deadlocks. Requests/limits protect node stability and power HPA calculations. Autoscaling absorbs unpredictable load spikes automatically without over-provisioning 24/7.',
      howItWorksInternally:
        '1) `kubelet` runs `startupProbe` first; while it runs, liveness/readiness are paused. 2) Once ready, `readinessProbe` gates inclusion inside Service `EndpointSlices` (failure removes Pod IP from traffic WITHOUT killing the container). 3) `livenessProbe` failure kills and restarts the container. For resources: `kube-scheduler` looks ONLY at `requests` when placing Pods; Linux cgroups enforce `limits`—exceeding **CPU limit** throttles CPU time (slowness), while exceeding **memory limit** triggers the Linux kernel OOM killer (**OOMKilled, exit code 137**). `HPA` reads CPU/memory metrics from `metrics-server` and computes `desiredReplicas = ceil(currentReplicas * (currentMetric / targetMetric))`.',
      architecture:
        'metrics-server (collects cgroup stats from kubelet) -> HPA (scales Deployment replicas) | VPA (recommends/updates CPU & RAM requests) | Cluster Autoscaler / Karpenter (adds/removes cloud EC2/VM nodes when Pods go Pending).',
      components: [
        { name: 'startupProbe', role: 'Protects slow-starting apps (JVM, Spring Boot, legacy monoliths) from being prematurely killed by livenessProbe.' },
        { name: 'readinessProbe', role: 'Controls whether the Pod IP appears in Service EndpointSlices. Failing removes traffic cleanly without restarting.' },
        { name: 'livenessProbe', role: 'Detects unrecoverable deadlocks and triggers container restart. Never point liveness at an external DB!' },
        { name: 'Requests & Limits + QoS', role: 'Determine Kubernetes Quality of Service: `Guaranteed` (req==lim), `Burstable` (req<lim), `BestEffort` (none—evicted first!).' },
        { name: 'HPA / VPA / Cluster Autoscaler', role: 'HPA scales replicas horizontally; VPA right-sizes container requests vertically; CA/Karpenter scales worker nodes up/down.' },
      ],
      realWorldUseCases: [
        'Preventing a restart storm when PostgreSQL hiccups: `/health/live` checks process health only, while `/health/ready` checks DB pool.',
        'Scaling `taskpulse-api` automatically from 2 to 10 Pods when average CPU exceeds 60% during peak business hours.',
        'Running Karpenter or Cluster Autoscaler on EKS/AKS to add spot/on-demand nodes when Pods sit `Pending` for insufficient CPU.',
        'Assigning `Guaranteed` QoS (requests = limits) to latency-sensitive databases or payment gateways.',
      ],
      detailedExplanation:
        'Golden probe rule: **Never couple `livenessProbe` to external dependencies** (like Postgres or an upstream SaaS API)! If Postgres blips for 15 seconds, a bad liveness probe restarts ALL API Pods simultaneously—turning a brief blip into a full cascading outage. Use `livenessProbe` strictly for in-process deadlock checks, and check downstream readiness cautiously via `readinessProbe`. On CPU limits: many modern platform teams set CPU `requests` accurately and either set generous CPU `limits` or omit CPU limits on latency-critical services to avoid CFS quota throttling, while **ALWAYS** setting memory `limits` (ideally matching `requests` for predictable eviction).',
      practicalImplementation:
        'HPA requires `metrics-server` (in `kind`, install it with `--kubelet-insecure-tls`) AND explicit `resources.requests.cpu` on every container—otherwise HPA reports `<unknown>/60%` and refuses to scale!',
      commands: [
        {
          command: 'kubectl top pods -n taskpulse && kubectl top nodes',
          description: 'View live CPU and memory usage via metrics-server',
          explanation: 'Essential for right-sizing resource requests/limits based on real telemetry.',
          expectedOutput: 'NAME                           CPU(cores)   MEMORY(bytes)\ntaskpulse-api-7d9c...-abc12    4m           18Mi',
        },
        {
          command: 'kubectl get hpa -n taskpulse',
          description: 'Check HPA target utilization and current/desired replicas',
          explanation: 'Shows whether metrics are flowing properly or stuck at `<unknown>`.',
          expectedOutput: 'NAME                REFERENCE                  TARGETS   MINPODS   MAXPODS   REPLICAS\ntaskpulse-api-hpa   Deployment/taskpulse-api   8%/60%    2         6         2',
        },
      ],
      configurationExamples: [
        {
          title: 'Probes, Requests/Limits & HorizontalPodAutoscaler',
          filename: 'probes-and-hpa.yaml',
          language: 'yaml',
          code: `# Container snippet inside Deployment spec.template.spec.containers[0]
resources:
  requests:
    cpu: 100m
    memory: 128Mi
  limits:
    cpu: 500m
    memory: 256Mi
startupProbe:
  httpGet: { path: /health/live, port: 8080 }
  failureThreshold: 12
  periodSeconds: 5
readinessProbe:
  httpGet: { path: /health/ready, port: 8080 }
  periodSeconds: 5
  timeoutSeconds: 2
livenessProbe:
  httpGet: { path: /health/live, port: 8080 }
  periodSeconds: 15
  failureThreshold: 3
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: taskpulse-api-hpa
  namespace: taskpulse
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: taskpulse-api
  minReplicas: 2
  maxReplicas: 6
  metrics:
    - type: Resource
      resource:
        name: cpu
        target:
          type: Utilization
          averageUtilization: 60`,
          explanation: 'Protects up to 60s startup window, separates readiness from liveness, caps memory safely, and autoscales between 2 and 6 Pods at 60% CPU.',
        },
      ],
      commonErrors: [
        {
          error: 'HPA shows `TARGETS: <unknown>/60%`',
          cause: '`metrics-server` is missing/unhealthy OR the Deployment lacks `resources.requests.cpu`.',
          fix: 'Verify `kubectl top pods` works and add explicit `requests.cpu` inside the Deployment container spec.',
        },
        {
          error: 'Pod restarts repeatedly with `OOMKilled` (Exit Code `137`)',
          cause: 'Container memory usage exceeded `resources.limits.memory` (or node ran out of RAM).',
          fix: 'Profile app heap/memory usage, fix memory leaks, or raise `limits.memory` (e.g., set JVM `-Xmx` to ~75% of container memory limit).',
        },
      ],
      troubleshooting: [
        'Inspect exact exit code & termination reason via `kubectl describe pod <pod> | grep -A 5 "Last State"`.',
        'Avoid running HPA and VPA both mutating CPU/memory simultaneously in `Auto` mode—use VPA in `Off`/recommendation mode alongside HPA.',
      ],
      securityBestPractices: [
        'Always define resource requests and limits (enforce via Namespace `LimitRange` / Kyverno) to defend against noisy-neighbor / DoS exhaustion.',
        'Avoid exposing sensitive diagnostics on unauthenticated `/health` endpoints; keep probes minimal (`{"status":"ok"}`).',
      ],
      awsExamples: {
        title: 'EKS Autoscaling Stack: HPA + Karpenter / Cluster Autoscaler',
        description: 'Pair HPA with EKS Cluster Autoscaler or Karpenter to launch right-sized EC2 instances in under 60 seconds when Pods hit `Pending`.',
        example: 'helm install karpenter oci://public.ecr.aws/karpenter/karpenter --namespace kube-system',
      },
      azureEquivalents: {
        title: 'AKS Built-in Cluster Autoscaler',
        description: 'Enable AKS node pool autoscaling directly via `az aks nodepool update` with min/max node bounds.',
        example: 'az aks nodepool update --resource-group rg-aks --cluster-name demo-aks --name nodepool1 --enable-cluster-autoscaler --min-count 1 --max-count 4',
      },
      interviewQuestions: [
        {
          question: 'What happens differently when a container hits its CPU limit vs its memory limit?',
          answer: 'CPU is compressible: hitting the CPU limit causes Linux CFS **throttling** (higher latency, slower responses), but the container keeps running. Memory is incompressible: hitting the memory limit triggers the Linux kernel **OOM killer**, terminating the container immediately with exit code **137 (`OOMKilled`)**.',
        },
        {
          question: 'Why should a `livenessProbe` never query your primary database?',
          answer: 'If the database experiences a short outage or failover, every API Pod\'s liveness probe fails simultaneously, causing Kubernetes to kill and restart all Pods in a thundering-herd loop—making recovery much slower. Use `readinessProbe` if you want to pull traffic, and keep `livenessProbe` focused on in-process deadlock detection.',
        },
      ],
      practicalAssignment: {
        title: 'Trigger and Observe Rolling Probe Behavior & OOMKilled',
        objective: 'Configure probes + memory limits, inspect QoS class, and intentionally trigger/diagnose `OOMKilled` (Exit Code 137) on a test Pod.',
        steps: [
          'Apply `probes-and-hpa.yaml` snippet and inspect `kubectl describe pod <name>` for `QoS Class: Burstable`.',
          'Run a throwaway Pod with `limits.memory: 32Mi` allocating 64 MB of RAM.',
          'Observe `OOMKilled` and `Exit Code: 137` via `kubectl describe pod`.',
        ],
        deliverable: 'Describe snippet showing `Reason: OOMKilled` and `Exit Code: 137`, then delete test Pod.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day09-lesson-04',
      dayNumber: 9,
      orderIndex: 4,
      title: 'Helm Package Manager, Rolling Updates & Rollbacks',
      summary: 'Template, version, install, upgrade, and roll back multi-manifest Kubernetes applications cleanly using Helm charts and safe Deployment rollout strategies.',
      durationMinutes: 55,
      skills: ['Kubernetes', 'CI/CD'],
      introduction:
        'Managing 15 separate YAML files per microservice across `dev`, `staging`, and `prod` quickly turns into copy-paste drift. **Helm** acts as the package manager for Kubernetes ("apt/npm for clusters"), bundling manifests into reusable versioned **Charts** parameterized by `values.yaml`. Combined with properly tuned Deployment rolling updates (`maxSurge`, `maxUnavailable`), teams release confidently and roll back in seconds.',
      definition:
        '**Helm** packages parameterized Kubernetes YAML templates into versioned **Charts** deployed as tracked **Releases**. A **Rolling Update** replaces old Pods incrementally with new ones while maintaining availability; a **Rollback** reverts to a prior revision instantly.',
      whyNeeded:
        'Without Helm (or Kustomize), updating an image tag, replica count, or annotation across 3 environments requires fragile search-and-replace. Helm provides atomic upgrades (`--atomic`), server-side dry-run diffs, release history, and one-command rollbacks.',
      howItWorksInternally:
        'When you run `helm upgrade --install taskpulse ./chart -f values-prod.yaml`, Helm merges `values.yaml` with `values-prod.yaml` and `--set` overrides, renders Go templates (`templates/*.yaml`), runs schema validation, submits the rendered YAML to `kube-apiserver`, and stores release history metadata as a compressed `Secret` inside the release Namespace (`sh.helm.release.v1.<name>.v<rev>`). With `--atomic`, if any Pod fails readiness within `--timeout`, Helm automatically rolls back to the previous revision!',
      architecture:
        'Chart (Chart.yaml + values.yaml + templates/*.yaml) + Env Overrides (values-prod.yaml) -> Helm CLI Template Engine -> Rendered K8s YAML -> kube-apiserver -> Deployment RollingUpdate (maxSurge / maxUnavailable) + Release Secret History.',
      components: [
        { name: 'Chart', role: 'Directory or OCI artifact containing `Chart.yaml`, default `values.yaml`, `_helpers.tpl`, and `templates/`.' },
        { name: 'Release', role: 'A specific running instance of a Chart installed inside a Namespace (e.g., `taskpulse-prod`).' },
        { name: 'Values (`values.yaml`)', role: 'Environment-specific inputs (image tag, replicas, ingress host, CPU/RAM requests) injected into templates.' },
        { name: 'maxSurge / maxUnavailable', role: 'Control rolling update velocity: e.g., `maxSurge: 1, maxUnavailable: 0` guarantees zero capacity drop during deploys.' },
        { name: 'Helm Rollback / kubectl rollout undo', role: 'Instantly reverts a broken release or Deployment revision back to the previous healthy state.' },
      ],
      realWorldUseCases: [
        'Installing battle-tested community addons in 1 command: `ingress-nginx`, `cert-manager`, `kube-prometheus-stack`, `argo-cd`.',
        'Promoting the exact same internal microservice Helm chart across `dev`, `staging`, and `prod` using `values-dev.yaml` vs `values-prod.yaml`.',
        'Adding `checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}` annotation to automatically roll Pods whenever a ConfigMap changes!',
        'Recovering from a bad v1.2.0 deploy in under 15 seconds with `helm rollback` or `kubectl rollout undo`.',
      ],
      detailedExplanation:
        'Always validate Helm changes *before* deploying using `helm lint` and `helm template` (renders YAML purely offline). In CI/CD, pass `--atomic --timeout 3m` to `helm upgrade --install` so a broken image or failing readiness probe automatically rolls back instead of leaving production half-broken. Keep release history tidy (`--history-max 5`) so old Helm release Secrets don\'t bloat `etcd`.',
      practicalImplementation:
        'Use `helm create taskpulse-chart` to scaffold idiomatic layout or keep a clean custom minimal chart (`Chart.yaml`, `values.yaml`, `templates/deployment.yaml`, `templates/service.yaml`, `templates/ingress.yaml`, `templates/hpa.yaml`). For rollbacks, compare `kubectl rollout history deployment/<name>` (Deployment level) with `helm history <release>` (entire multi-resource release level).',
      commands: [
        {
          command: 'helm lint ./taskpulse-chart && helm template taskpulse ./taskpulse-chart -f ./taskpulse-chart/values-local.yaml',
          description: 'Validate chart syntax and inspect rendered YAML offline',
          explanation: 'Catches missing values, YAML indentation bugs, and template errors without touching the cluster.',
          expectedOutput: '1 chart(s) linted, 0 chart(s) failed\n--- # Source: taskpulse/templates/deployment.yaml',
        },
        {
          command: 'helm upgrade --install taskpulse ./taskpulse-chart -n taskpulse --create-namespace --atomic --timeout 2m --set image.tag=1.27-alpine',
          description: 'Install or atomically upgrade a Helm release',
          explanation: 'Auto-rolls back if Pods fail to become ready within 2 minutes.',
          expectedOutput: 'Release "taskpulse" has been upgraded. Happy Helming!',
        },
        {
          command: 'helm history taskpulse -n taskpulse && helm rollback taskpulse 1 -n taskpulse',
          description: 'Inspect Helm revision history and roll back to revision 1',
          explanation: 'Reverts Deployment, ConfigMap, Service, and Ingress together atomically.',
          expectedOutput: 'REVISION 1 ... deployed\nRollback was a success! Happy Helming!',
        },
        {
          command: 'kubectl rollout undo deployment/taskpulse-api -n taskpulse',
          description: 'Roll back a Deployment directly using kubectl',
          explanation: 'Restores the previous ReplicaSet immediately (remember to sync Git/Helm afterward to avoid drift).',
          expectedOutput: 'deployment.apps/taskpulse-api rolled back',
        },
      ],
      configurationExamples: [
        {
          title: 'Zero-Downtime Rolling Update Strategy',
          filename: 'rollout-strategy.yaml',
          language: 'yaml',
          code: `spec:
  replicas: 3
  revisionHistoryLimit: 5
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0`,
          explanation: 'Always creates 1 extra new Pod and waits for its `readinessProbe` to pass before terminating any old Pod—zero capacity drop!',
        },
        {
          title: 'Minimal Helm Chart.yaml',
          filename: 'taskpulse-chart/Chart.yaml',
          language: 'yaml',
          code: `apiVersion: v2
name: taskpulse
description: Production-style TaskPulse Helm chart
type: application
version: 1.0.0
appVersion: "1.0.0"`,
          explanation: 'Separates chart template version (`version`) from deployed application version (`appVersion`).',
        },
      ],
      commonErrors: [
        {
          error: '`Error: UPGRADE FAILED: another operation (install/upgrade/rollback) is in progress`',
          cause: 'A prior Helm command was killed (Ctrl+C / CI timeout) leaving the release Secret stuck in `pending-upgrade`.',
          fix: 'Inspect with `helm history <release>` and recover cleanly via `helm rollback <release> <last-good-rev>`.',
        },
        {
          error: 'YAML indentation error (`error converting YAML to JSON`) during `helm template`',
          cause: 'Missing `nindent` or wrong indentation spacing inside a Go template block.',
          fix: 'Run `helm template --debug` to inspect the exact failing rendered line.',
        },
      ],
      troubleshooting: [
        'Run `helm get values taskpulse -n taskpulse` to see active overrides applied to a live release.',
        'Check `kubectl rollout status deployment/<name> --timeout=90s` in CI scripts to detect stuck rollouts fast.',
      ],
      securityBestPractices: [
        'Never store plaintext secrets inside `values.yaml` committed to Git; reference external Secret names created via ESO/CSI.',
        'Pin third-party Helm chart versions (`--version 4.11.3`) and inspect templates before installing into production.',
      ],
      awsExamples: {
        title: 'Publishing Helm Charts as OCI Artifacts in AWS ECR',
        description: 'Amazon ECR natively stores versioned Helm charts alongside container images.',
        example: 'helm push taskpulse-1.0.0.tgz oci://123456789012.dkr.ecr.us-east-1.amazonaws.com/charts',
      },
      azureEquivalents: {
        title: 'Storing Helm Charts in Azure Container Registry (OCI)',
        description: 'Azure ACR supports OCI Helm chart storage with the same Entra ID RBAC policies as images.',
        example: 'helm push taskpulse-1.0.0.tgz oci://mytaskpulseacr.azurecr.io/helm',
      },
      interviewQuestions: [
        {
          question: 'How does `maxSurge: 1, maxUnavailable: 0` achieve zero-downtime rolling updates?',
          answer: 'Kubernetes spins up 1 new Pod beyond the desired replica count first, waits for it to pass its `readinessProbe` and join the Service EndpointSlice, and only THEN terminates 1 old Pod. Full desired serving capacity stays available throughout the entire rollout.',
        },
        {
          question: 'Why does `helm upgrade --atomic` matter in CI/CD pipelines?',
          answer: 'If a bad image tag, typoed ConfigMap, or broken probe prevents new Pods from becoming ready within `--timeout`, `--atomic` automatically rolls the entire release (not just one Deployment) back to the previous healthy revision and returns a non-zero exit code to CI.',
        },
      ],
      practicalAssignment: {
        title: 'Execute a Bad Upgrade & Atomic Rollback Drill',
        objective: 'Deploy v1 via Helm, trigger a broken v2 image update, watch rollback recover automatically (or roll back manually).',
        steps: [
          'Install `taskpulse` chart v1 with `nginxinc/nginx-unprivileged:1.27-alpine`.',
          'Run `helm upgrade taskpulse ./taskpulse-chart --set image.tag=nonexistent-999 --atomic --timeout 60s`.',
          'Verify Helm rolled back automatically and `curl` still serves HTTP 200.',
        ],
        deliverable: '`helm history` output showing failed revision rolled back cleanly.',
        estimatedMinutes: 20,
      },
    },
    {
      id: 'day09-lesson-05',
      dayNumber: 9,
      orderIndex: 5,
      title: 'Managed Kubernetes (EKS vs AKS) & Production Troubleshooting',
      summary: 'Compare AWS EKS and Azure AKS architecture, IAM, and hourly costs—and master rapid diagnosis of CrashLoopBackOff, ImagePullBackOff, Pending, OOMKilled, and Service selector mismatches.',
      durationMinutes: 65,
      skills: ['Kubernetes', 'AWS', 'Azure', 'Monitoring', 'DevSecOps'],
      introduction:
        'Operating self-managed Kubernetes (`etcd` backups, control plane HA, cert rotation, upgrades) is heavy undifferentiated work. In real enterprise environments, teams run **AWS EKS** or **Azure AKS**—and spend a large portion of their day diagnosing the top five Pod failure modes quickly under pressure. This lesson pairs side-by-side EKS/AKS mastery (including strict cost warnings!) with a battle-tested troubleshooting playbook.',
      definition:
        '**EKS** (Amazon Elastic Kubernetes Service) and **AKS** (Azure Kubernetes Service) are cloud-managed Kubernetes services where AWS/Azure operate the control plane while you configure worker nodes, networking, IAM/RBAC, add-ons, and workloads.',
      whyNeeded:
        'Knowing both EKS and AKS lets you work comfortably in multi-cloud shops without overpaying for idle clusters—and knowing the exact triage sequence for `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, `OOMKilled`, and selector mismatches cuts incident MTTR from hours to minutes.',
      howItWorksInternally:
        'Both EKS and AKS run upstream-conformant Kubernetes control planes managed by the cloud provider. **EKS** charges **$0.10/hour per cluster** (~$73/month) for the control plane **plus** EC2/Fargate node costs, uses IAM Roles for Service Accounts (IRSA) or EKS Pod Identity, AWS VPC CNI, and requires explicit add-ons (EBS CSI, Load Balancer Controller). **AKS** offers a **Free control plane tier** ($0 control plane, no SLA) and a Standard tier ($0.10/hr with uptime SLA), charges for VM worker nodes + disks/load balancer, uses Microsoft Entra ID Workload Identity, and ships pre-installed CSI storage classes (`managed-csi`).',
      architecture:
        'Managed Control Plane (AWS EKS | Azure AKS) -> Worker Nodes (EKS Managed Node Groups / Fargate / Karpenter | AKS Node Pools) -> Cloud Identity (IRSA/Pod Identity | Entra Workload Identity) -> Storage (EBS/EFS | Azure Disk/Files) -> Registry (ECR | ACR).',
      components: [
        { name: 'CrashLoopBackOff', role: 'Container keeps starting and exiting non-zero (app crash, missing env var, failed liveness probe). Kubelet backs off exponentially (10s -> 5m).' },
        { name: 'ImagePullBackOff / ErrImagePull', role: 'Node cannot pull container image (typoed tag, deleted image, expired/missing ECR/ACR pull permission, rate limit).' },
        { name: 'Pending', role: 'Scheduler cannot place Pod (insufficient CPU/RAM requests, node taints, PVC unbound/wrong AZ, nodeSelector mismatch).' },
        { name: 'OOMKilled (Exit Code 137)', role: 'Container exceeded its cgroup memory limit (or node suffered memory exhaustion) and was terminated by Linux OOM killer.' },
        { name: 'Service Selector Mismatch', role: 'Pods are Running & Ready, yet Service times out because `EndpointSlice` is empty due to mismatched label keys/values or wrong `targetPort`.' },
      ],
      realWorldUseCases: [
        'Choosing AKS Free tier + 1 small B2s node (~$0.04/hr, deleted after demo) for a quick weekend Azure demo instead of forgetting a $73/mo EKS control plane.',
        'Cutting P1 incident MTTR by recognizing `Exit Code: 137` + `Reason: OOMKilled` within 15 seconds of running `kubectl describe pod`.',
        'Fixing `ImagePullBackOff` on EKS by attaching `AmazonEC2ContainerRegistryReadOnly` (or checking cross-account ECR repo policy) and on AKS with `az aks update --attach-acr`.',
      ],
      detailedExplanation:
        'Memorize this **5-command Pod triage order**: (1) `kubectl get pods -o wide` (read STATUS & RESTARTS); (2) `kubectl describe pod <pod>` (scroll straight to `Last State`, `Exit Code`, and bottom `Events`!); (3) `kubectl logs <pod> --previous` (for `CrashLoopBackOff`); (4) `kubectl get events --sort-by=.lastTimestamp` (for `Pending` / quota / scheduling issues); (5) `kubectl get endpointslices -l kubernetes.io/service-name=<svc>` (for Running Pods with failing traffic).',
      practicalImplementation:
        'ALWAYS treat EKS and AKS creation commands in this guide as **optional paid demos**—review the cost warning first! If you run one, immediately verify deletion afterward in the AWS/Azure console so zero orphaned Load Balancers, NAT Gateways, or disks continue billing.',
      commands: [
        {
          command: 'kubectl describe pod <pod-name> | grep -A 15 -E "State:|Last State:|Events:"',
          description: 'Pinpoint Pod failure state, Exit Code, and Events fast',
          explanation: 'Slices out the highest-signal diagnostics: `OOMKilled` (137), `ImagePullBackOff` auth error, or `Insufficient cpu`.',
          expectedOutput: 'Last State: Terminated   Reason: OOMKilled   Exit Code: 137',
        },
        {
          command: 'eksctl create cluster --name demo-eks --region us-east-1 --nodes 2 --node-type t3.small --managed  # WARNING: COSTS ~$0.15/hr! Delete immediately after.',
          description: 'Reference command to spin up a small AWS EKS cluster (PAID)',
          explanation: 'Control plane $0.10/hr + 2× t3.small EC2 ≈ $0.04/hr. Delete immediately with `eksctl delete cluster --name demo-eks --region us-east-1`.',
          expectedOutput: 'EKS cluster "demo-eks" in "us-east-1" region is ready',
        },
        {
          command: 'az aks create --resource-group rg-aks-demo --name demo-aks --tier free --node-count 1 --node-vm-size Standard_B2s --generate-ssh-keys  # WARNING: Node costs ~$0.04/hr! Delete RG immediately after.',
          description: 'Reference command for AKS Free control plane tier (PAID node)',
          explanation: 'Control plane is Free (no SLA), but VM node + disk cost money. Delete entire RG immediately via `az group delete --name rg-aks-demo --yes --no-wait`.',
          expectedOutput: 'provisioningState: Succeeded',
        },
        {
          command: 'kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded',
          description: 'List every unhealthy/stuck Pod across the entire cluster',
          explanation: 'Instant fleet triage command during cluster incidents.',
          expectedOutput: 'NAMESPACE   NAME               READY   STATUS             RESTARTS\ntaskpulse   broken-img-abcde   0/1     ImagePullBackOff   0',
        },
      ],
      configurationExamples: [
        {
          title: 'Quick Troubleshooting Decision Matrix',
          filename: 'troubleshooting-cheatsheet.txt',
          language: 'text',
          code: `STATUS               FIRST COMMAND                                     COMMON FIX
-------------------  ------------------------------------------------  ---------------------------------------
CrashLoopBackOff     kubectl logs <pod> --previous                     Fix app crash / missing env / liveness
ImagePullBackOff     kubectl describe pod <pod> (Events)               Fix image tag / ECR/ACR auth / kind load
Pending              kubectl describe pod <pod> (FailedScheduling)     Lower requests / add node / check PVC
OOMKilled (137)      kubectl describe pod <pod> (Last State)           Raise limits.memory / fix leak
Service Timeout      kubectl get endpointslices -l ...=<svc>           Match svc selector to Pod labels & port`,
          explanation: 'Keep this 5-row matrix handy during interviews, labs, and live incidents.',
        },
      ],
      commonErrors: [
        {
          error: 'Forgotten EKS cluster bills ~$100+/month',
          cause: 'EKS control plane ($0.10/hr = ~$73/mo) plus EC2 nodes, NAT gateway, and ALB continue billing while idle.',
          fix: 'Run `eksctl delete cluster --name demo-eks` immediately after finishing demos, and verify in EC2/EKS/ELB consoles.',
        },
        {
          error: 'AKS pods fail to pull images from ACR with `ImagePullBackOff`',
          cause: 'AKS kubelet identity lacks `AcrPull` permission on the ACR registry.',
          fix: 'Run `az aks update -n demo-aks -g rg-aks-demo --attach-acr <acr-name>`.',
        },
      ],
      troubleshooting: [
        'For `Pending` Pods, check node allocatable vs requested capacity via `kubectl describe nodes | grep -A 5 "Allocated resources"`.',
        'For `ImagePullBackOff` on private Docker Hub/ECR, verify `imagePullSecrets` exists in the exact Pod namespace.',
      ],
      securityBestPractices: [
        'Use IRSA / EKS Pod Identity (AWS) and Entra Workload Identity (Azure) instead of long-lived cloud access keys inside Secrets.',
        'Restrict EKS/AKS API server endpoints to private/authorized CIDR blocks in production.',
        'Enable control plane audit logging (CloudWatch on EKS, Azure Monitor / Log Analytics on AKS).',
      ],
      awsExamples: {
        title: 'AWS EKS Tear-Down Checklist',
        description: 'Deleting Kubernetes Ingress/LoadBalancer Services BEFORE deleting the cluster prevents orphaned AWS ALBs/NLBs from blocking VPC deletion or billing forever.',
        example: 'kubectl delete ingress --all -A && eksctl delete cluster --name demo-eks --region us-east-1',
      },
      azureEquivalents: {
        title: 'Azure AKS Tear-Down Checklist',
        description: 'Putting AKS, disks, and demo ACR inside one dedicated resource group lets you delete every billable resource atomically.',
        example: 'az group delete --name rg-aks-demo --yes --no-wait',
      },
      interviewQuestions: [
        {
          question: 'Compare AWS EKS and Azure AKS pricing and identity models.',
          answer: 'EKS charges **$0.10/hr** per cluster control plane plus EC2/Fargate compute and uses **IAM Roles for Service Accounts (IRSA) / Pod Identity**. AKS offers a **Free tier** control plane (no SLA) plus a paid Standard tier ($0.10/hr with SLA), charges for VM nodes/disks/LB, and uses **Microsoft Entra ID Workload Identity**. AKS also ships managed-csi storage drivers out of the box, whereas EKS requires installing the EBS CSI add-on.',
        },
        {
          question: 'A Pod is in `CrashLoopBackOff`, another is `ImagePullBackOff`, and a third is `Pending`. How do you diagnose each?',
          answer: '`CrashLoopBackOff`: check `kubectl logs <pod> --previous` and `Last State` exit code (missing env, runtime crash, exit 137 OOMKilled, bad liveness probe). `ImagePullBackOff`: check `kubectl describe pod` Events for 404 bad tag, registry auth/pull secret failure, or missing `kind load`. `Pending`: check `FailedScheduling` events in `describe pod` (insufficient CPU/RAM requests, node taints, unbound PVC, or AZ mismatch).',
        },
      ],
      practicalAssignment: {
        title: 'Break-and-Fix Troubleshooting Gauntlet (Local kind)',
        objective: 'Intentionally induce and resolve all 4 classic Pod failures safely on local `kind`.',
        steps: [
          'Induce `ImagePullBackOff` (wrong tag), capture exact Event, fix it.',
          'Induce `Pending` (request `cpu: 99`), capture `FailedScheduling`, fix it.',
          'Induce `OOMKilled` (`limits.memory: 16Mi` on busy memory script), capture Exit Code 137, fix it.',
          'Induce Service selector mismatch (`app: wrong`), prove empty EndpointSlice, fix it.',
        ],
        deliverable: 'Short diagnostic log recording symptom -> root cause -> exact fix command for all 4 failures.',
        estimatedMinutes: 30,
      },
    },
  ],
  lab: {
    id: 'day09-lab',
    dayNumber: 9,
    title: 'Production-Style Kubernetes Lab: Ingress, PVC, Probes, HPA & Helm (Local WSL2)',
    objective:
      'Deploy a complete production-style stack onto local `kind` (zero cloud cost!) with `ingress-nginx`, `metrics-server`, a dynamic PVC, startup/readiness/liveness probes, requests/limits, HPA, a local Helm chart, an atomic rollback drill, and troubleshooting verification.',
    environmentNote:
      'Tailored for Windows 10/11 + Ubuntu 24.04 WSL2 + VS Code + 16 GB RAM. Runs 100% locally ($0.00). Do NOT create EKS/AKS for this lab unless you consciously accept hourly charges and plan to delete immediately afterward.',
    prerequisites: [
      'Docker running in WSL2, `kubectl`, and `kind` installed (from Day 8).',
      'Helm v3 CLI installed (`curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash`).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Create Ingress-Ready kind Cluster (WSL2 16 GB RAM Tuned)',
        instruction: 'Boot a single-node `kind` cluster exposing host ports `8080 -> 80` and `8443 -> 443` with the `ingress-ready=true` label.',
        command: 'mkdir -p ~/devops-labs/day09 && cd ~/devops-labs/day09\ncat <<\'EOF\' > kind-adv.yaml\nkind: Cluster\napiVersion: kind.x-k8s.io/v1alpha4\nname: devops-adv\nnodes:\n  - role: control-plane\n    kubeadmConfigPatches:\n      - |\n        kind: InitConfiguration\n        nodeRegistration:\n          kubeletExtraArgs:\n            node-labels: "ingress-ready=true"\n    extraPortMappings:\n      - containerPort: 80\n        hostPort: 8080\n        protocol: TCP\n      - containerPort: 443\n        hostPort: 8443\n        protocol: TCP\nEOF\nkind create cluster --config kind-adv.yaml',
        expectedOutput: 'Cluster "devops-adv" created successfully',
        explanation: 'Using `hostPort: 8080` avoids needing root privileges on WSL2 ports 80/443 while matching real Ingress routing.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 2,
        title: 'Install ingress-nginx & metrics-server',
        instruction: 'Deploy the official `kind` `ingress-nginx` controller and `metrics-server` (patched for self-signed kind kubelet certs).',
        command: 'kubectl apply -f https://raw.githubusercontent.com/kubernetes/ingress-nginx/main/deploy/static/provider/kind/deploy.yaml\nhelm repo add metrics-server https://kubernetes-sigs.github.io/metrics-server/ && helm repo update\nhelm upgrade --install metrics-server metrics-server/metrics-server -n kube-system --set args={--kubelet-insecure-tls}\nkubectl wait --namespace ingress-nginx --for=condition=ready pod --selector=app.kubernetes.io/component=controller --timeout=120s',
        expectedOutput: 'pod/ingress-nginx-controller-... condition met',
        explanation: 'Enables L7 Ingress routing and live CPU/memory metrics powering `kubectl top` and HPA.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 3,
        title: 'Scaffold a Production-Style Helm Chart',
        instruction: 'Create `taskpulse-chart` with `Chart.yaml`, `values.yaml`, and templates for ConfigMap, PVC, Deployment (with probes & limits), Service, Ingress, and HPA.',
        command: 'mkdir -p taskpulse-chart/templates\ncat <<\'EOF\' > taskpulse-chart/Chart.yaml\napiVersion: v2\nname: taskpulse\ndescription: Production-style TaskPulse chart\ntype: application\nversion: 1.0.0\nappVersion: "1.27-alpine"\nEOF\ncat <<\'EOF\' > taskpulse-chart/values.yaml\nreplicaCount: 2\nimage:\n  repository: nginxinc/nginx-unprivileged\n  tag: 1.27-alpine\nhost: taskpulse.local\nstorage:\n  size: 256Mi\nhpa:\n  minReplicas: 2\n  maxReplicas: 5\n  targetCPU: 60\nEOF\ncat <<\'EOF\' > taskpulse-chart/templates/resources.yaml\napiVersion: v1\nkind: ConfigMap\nmetadata:\n  name: {{ .Release.Name }}-conf\ndata:\n  default.conf: |\n    server {\n      listen 8080;\n      location /health { default_type application/json; return 200 \'{"status":"ok"}\'; }\n      location / { default_type text/plain; return 200 "TaskPulse Helm v{{ .Chart.Version }} (tag {{ .Values.image.tag }})\\n"; }\n    }\n---\napiVersion: v1\nkind: PersistentVolumeClaim\nmetadata:\n  name: {{ .Release.Name }}-data\nspec:\n  accessModes: [ReadWriteOnce]\n  resources:\n    requests:\n      storage: {{ .Values.storage.size }}\n---\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: {{ .Release.Name }}-app\nspec:\n  replicas: {{ .Values.replicaCount }}\n  strategy:\n    type: RollingUpdate\n    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }\n  selector:\n    matchLabels: { app: {{ .Release.Name }} }\n  template:\n    metadata:\n      labels: { app: {{ .Release.Name }} }\n    spec:\n      containers:\n        - name: web\n          image: "{{ .Values.image.repository }}:{{ .Values.image.tag }}"\n          ports: [{ containerPort: 8080 }]\n          resources:\n            requests: { cpu: 50m, memory: 64Mi }\n            limits: { cpu: 200m, memory: 128Mi }\n          startupProbe:\n            httpGet: { path: /health, port: 8080 }\n            failureThreshold: 6\n            periodSeconds: 5\n          readinessProbe:\n            httpGet: { path: /health, port: 8080 }\n            periodSeconds: 5\n          livenessProbe:\n            httpGet: { path: /health, port: 8080 }\n            periodSeconds: 15\n          volumeMounts:\n            - name: conf\n              mountPath: /etc/nginx/conf.d\n      volumes:\n        - name: conf\n          configMap: { name: {{ .Release.Name }}-conf }\n---\napiVersion: v1\nkind: Service\nmetadata:\n  name: {{ .Release.Name }}-svc\nspec:\n  type: ClusterIP\n  selector: { app: {{ .Release.Name }} }\n  ports: [{ port: 80, targetPort: 8080 }]\n---\napiVersion: networking.k8s.io/v1\nkind: Ingress\nmetadata:\n  name: {{ .Release.Name }}-ing\nspec:\n  ingressClassName: nginx\n  rules:\n    - host: {{ .Values.host }}\n      http:\n        paths:\n          - path: /\n            pathType: Prefix\n            backend:\n              service:\n                name: {{ .Release.Name }}-svc\n                port: { number: 80 }\n---\napiVersion: autoscaling/v2\nkind: HorizontalPodAutoscaler\nmetadata:\n  name: {{ .Release.Name }}-hpa\nspec:\n  scaleTargetRef:\n    apiVersion: apps/v1\n    kind: Deployment\n    name: {{ .Release.Name }}-app\n  minReplicas: {{ .Values.hpa.minReplicas }}\n  maxReplicas: {{ .Values.hpa.maxReplicas }}\n  metrics:\n    - type: Resource\n      resource:\n        name: cpu\n        target: { type: Utilization, averageUtilization: {{ .Values.hpa.targetCPU }} }\nEOF',
        expectedOutput: 'Helm chart scaffolded in taskpulse-chart/',
        explanation: 'Combines zero-downtime rollout, all 3 probes, CPU/RAM requests & limits, Ingress, PVC, and HPA into one reusable Helm chart.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 4,
        title: 'Lint, Install & Verify via Ingress',
        instruction: 'Lint the chart, install atomically into namespace `taskpulse`, and curl via `Host: taskpulse.local`.',
        command: 'helm lint ./taskpulse-chart && helm upgrade --install taskpulse ./taskpulse-chart -n taskpulse --create-namespace --atomic --timeout 2m && curl -s -H "Host: taskpulse.local" http://localhost:8080/',
        expectedOutput: 'TaskPulse Helm v1.0.0 (tag 1.27-alpine)',
        explanation: 'Proves end-to-end Ingress -> ClusterIP Service -> probed Pods deployed cleanly via Helm.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 5,
        title: 'Verify HPA Metrics & Probes Status',
        instruction: 'Wait ~30 seconds for `metrics-server` to scrape kubelet, then inspect HPA targets, Pods, and PVC.',
        command: 'kubectl get hpa,deploy,svc,ingress,pvc -n taskpulse && kubectl top pods -n taskpulse',
        expectedOutput: 'HPA shows CPU %/60%; Ingress shows taskpulse.local; Deploy 2/2 ready',
        explanation: 'Note: PVC stays `Pending` (`WaitForFirstConsumer`) until mounted by a Pod, which you can verify by mounting it in a debug Pod or StatefulSet.',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 6,
        title: 'Run a Failed Upgrade & Atomic Rollback Drill',
        instruction: 'Attempt an upgrade with a nonexistent image tag using `--atomic --timeout 45s`, then inspect `helm history`.',
        command: 'helm upgrade taskpulse ./taskpulse-chart -n taskpulse --set image.tag=broken-tag-999 --atomic --timeout 45s || true\nhelm history taskpulse -n taskpulse && curl -s -H "Host: taskpulse.local" http://localhost:8080/',
        expectedOutput: 'Revision 2 failed & rolled back; curl still returns TaskPulse Helm v1.0.0 (tag 1.27-alpine)',
        explanation: 'Demonstrates automatic zero-intervention rollback keeping production healthy!',
        environment: 'KUBERNETES',
      },
      {
        stepNumber: 7,
        title: 'Tear Down Local Cluster (and Verify Zero Cloud Clusters Running)',
        instruction: 'Delete the local `kind` cluster to reclaim RAM on your 16 GB WSL2 host.',
        command: 'kind delete cluster --name devops-adv',
        expectedOutput: 'Deleting cluster "devops-adv" ...',
        explanation: 'Keeps workstation memory free and clean.',
        environment: 'WSL2_LOCAL',
      },
    ],
    verificationSteps: [
      {
        check: 'Ingress routes Host header cleanly to Service',
        command: 'curl -fsS -H "Host: taskpulse.local" http://localhost:8080/health',
        expected: '{"status":"ok"}',
      },
      {
        check: 'HPA reports real CPU percentage (not <unknown>)',
        command: 'kubectl get hpa taskpulse-hpa -n taskpulse',
        expected: 'Numeric percentage such as 2%/60%',
      },
      {
        check: 'Atomic rollback preserved healthy v1 response',
        command: 'helm history taskpulse -n taskpulse',
        expected: 'Latest healthy revision deployed with v1.0.0',
      },
    ],
    commonFailures: [
      {
        error: '`metrics-server` pod fails readiness in `kind`',
        cause: '`kind` uses self-signed kubelet serving certs rejected by default `metrics-server` TLS checks.',
        fix: 'Pass `--set args={--kubelet-insecure-tls}` when installing `metrics-server` on local `kind`.',
      },
      {
        error: '`curl -H "Host: taskpulse.local" http://localhost:8080/` returns connection refused',
        cause: '`ingress-nginx` controller is still starting or `extraPortMappings` missed containerPort 80 -> hostPort 8080.',
        fix: 'Wait for `ingress-nginx-controller` Pod to become `1/1 Ready` and verify `docker ps` port mappings.',
      },
    ],
    troubleshooting: [
      'Use `kubectl logs -n ingress-nginx -l app.kubernetes.io/component=controller --tail=30` to inspect HTTP 404/502 errors.',
      'Use `kubectl describe hpa taskpulse-hpa -n taskpulse` if CPU metrics stay `<unknown>`.',
    ],
    checklist: [
      { id: 'd9-c1', text: 'Installed ingress-nginx and metrics-server cleanly on local kind' },
      { id: 'd9-c2', text: 'Linted and deployed production-style Helm chart with probes, limits, PVC, Ingress, and HPA' },
      { id: 'd9-c3', text: 'Verified HPA receives real CPU metrics from metrics-server' },
      { id: 'd9-c4', text: 'Verified atomic Helm rollback after a broken image tag upgrade' },
      { id: 'd9-c5', text: 'Deleted local kind cluster (and confirmed zero idle EKS/AKS cloud clusters exist)' },
    ],
    downloadableFiles: [
      {
        filename: 'kind-adv.yaml',
        language: 'yaml',
        description: 'kind cluster configuration with Ingress port mappings for WSL2',
        content: `kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: devops-adv
nodes:
  - role: control-plane
    kubeadmConfigPatches:
      - |
        kind: InitConfiguration
        nodeRegistration:
          kubeletExtraArgs:
            node-labels: "ingress-ready=true"
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        protocol: TCP`,
      },
      {
        filename: 'values-prod.example.yaml',
        language: 'yaml',
        description: 'Production values override sample for EKS/AKS Helm deployments',
        content: `replicaCount: 3
image:
  repository: 123456789012.dkr.ecr.us-east-1.amazonaws.com/taskpulse-api
  tag: 1.0.0
host: taskpulse.example.com
storage:
  size: 10Gi
hpa:
  minReplicas: 3
  maxReplicas: 12
  targetCPU: 60`,
      },
    ],
  },
  project: {
    title: 'Production-Style Kubernetes Deployment (Helm + Ingress + Probes + HPA + PVC)',
    summary:
      'Deliver a production-ready Helm chart for TaskPulse with environment-specific overrides (`values-local.yaml`, `values-eks.yaml`, `values-aks.yaml`), zero-downtime rolling updates, startup/readiness/liveness probes, CPU/memory requests & limits, Ingress routing, dynamic PVC storage, HPA autoscaling, and a documented troubleshooting + rollback runbook.',
    estimatedMinutes: 120,
    deliverables: [
      'Versioned Helm chart (`taskpulse-chart/`) passing `helm lint` and `helm template` cleanly.',
      'Environment override files (`values-local.yaml`, `values-eks.example.yaml`, `values-aks.example.yaml`).',
      'Live verification evidence on local `kind`: Ingress HTTP 200, HPA live CPU metrics, PVC bound, and atomic rollback tested.',
      'RUNBOOK.md covering EKS/AKS cost warnings, immediate teardown commands, and the 5-failure troubleshooting playbook.',
    ],
    repositoryStructure: `taskpulse-k8s-prod/
├── kind-adv.yaml
├── RUNBOOK.md
└── taskpulse-chart/
    ├── Chart.yaml
    ├── values.yaml
    ├── values-local.yaml
    ├── values-eks.example.yaml
    ├── values-aks.example.yaml
    └── templates/
        ├── _helpers.tpl
        ├── configmap.yaml
        ├── pvc.yaml
        ├── deployment.yaml
        ├── service.yaml
        ├── ingress.yaml
        └── hpa.yaml`,
    instructions: [
      'Scaffold `taskpulse-chart/` with separate template files per Kubernetes kind and shared `_helpers.tpl` labels.',
      'Include `securityContext` (`runAsNonRoot: true`, `allowPrivilegeEscalation: false`, `capabilities: { drop: ["ALL"] }`), all 3 probes, and `maxSurge: 1, maxUnavailable: 0`.',
      'Add `checksum/config` annotation to the Deployment Pod template so ConfigMap updates automatically trigger rolling restarts.',
      'Provide `values-eks.example.yaml` (ALB Ingress annotations + `gp3` StorageClass) and `values-aks.example.yaml` (AppGW/NGINX + `managed-csi`).',
      'Deploy locally onto `kind` with `--atomic`, test live Ingress routing, verify HPA metrics, test a rollback, and document troubleshooting commands for `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, `OOMKilled`, and selector mismatch.',
      'Document EKS/AKS hourly costs and teardown commands prominently in `RUNBOOK.md` and delete the local cluster when finished.',
    ],
    starterFiles: [
      {
        filename: 'taskpulse-chart/templates/_helpers.tpl',
        language: 'gotemplate',
        description: 'Reusable Helm labels helper',
        content: `{{- define "taskpulse.labels" -}}
app.kubernetes.io/name: {{ .Chart.Name }}
app.kubernetes.io/instance: {{ .Release.Name }}
app.kubernetes.io/version: {{ .Chart.AppVersion | quote }}
app.kubernetes.io/managed-by: {{ .Release.Service }}
{{- end -}}`,
      },
      {
        filename: 'RUNBOOK.md',
        language: 'markdown',
        description: 'Cost warnings, teardown commands, and incident triage starter',
        content: `# TaskPulse Production Runbook

## Cost Warnings
- Local kind: **$0.00**
- AWS EKS: **$0.10/hr control plane + EC2 nodes** — delete immediately via \`eksctl delete cluster --name demo-eks\`.
- Azure AKS: **Free tier control plane + VM nodes** — delete immediately via \`az group delete --name rg-aks-demo --yes --no-wait\`.

## Triage Order
1. \`kubectl get pods -o wide -n taskpulse\`
2. \`kubectl describe pod <pod> -n taskpulse\`
3. \`kubectl logs <pod> -n taskpulse --previous\`
4. \`kubectl get endpointslices -n taskpulse\``,
      },
    ],
    evaluationCriteria: [
      '`helm lint` passes with 0 errors/warnings and templates render cleanly for all 3 value files.',
      'Zero-downtime rollout strategy, all 3 probes, non-root `securityContext`, and explicit requests/limits are present.',
      'Atomic Helm rollback demonstrated and documented.',
      'HPA displays live CPU percentages (no `<unknown>`).',
      'Cost warnings and teardown commands are clearly documented.',
    ],
  },
  assessment: {
    dayNumber: 9,
    passingScore: 70,
    mcqs: [
      {
        id: 'd9-mcq-01',
        topic: 'Ingress',
        question: 'What is required for an `Ingress` YAML manifest to actually route HTTP/HTTPS traffic?',
        options: [
          'A `NodePort` on every database Pod',
          'A running Ingress Controller (such as NGINX, AWS ALB, or Azure AGIC) matching `ingressClassName`',
          'A Helm `ConfigMap` in `default` namespace',
          'Disabling CoreDNS',
        ],
        correctIndex: 1,
        explanation: 'Ingress is only declarative routing config; the Ingress Controller executes it.',
      },
      {
        id: 'd9-mcq-02',
        topic: 'Ingress',
        question: 'Which cloud-native Ingress Controller provisions an AWS Application Load Balancer on EKS?',
        options: ['kube-proxy', 'AWS Load Balancer Controller', 'Azure AGIC', 'CoreDNS'],
        correctIndex: 1,
        explanation: 'AWS Load Balancer Controller reconciles Ingress objects with `ingressClassName: alb` into native ALBs.',
      },
      {
        id: 'd9-mcq-03',
        topic: 'Ingress',
        question: 'Which benefit does Ingress provide over creating a `type: LoadBalancer` Service for every microservice?',
        options: [
          'Bypasses Kubernetes RBAC',
          'Consolidates multiple hosts/paths and TLS termination behind one load balancer to cut costs and centralize security',
          'Replaces persistent volumes',
          'Eliminates the need for `ClusterIP` Services',
        ],
        correctIndex: 1,
        explanation: 'Central L7 routing avoids paying for one cloud L4 load balancer per service.',
      },
      {
        id: 'd9-mcq-04',
        topic: 'Storage',
        question: 'Which PVC access mode allows multiple Pods on DIFFERENT worker nodes to write simultaneously (e.g., EFS / Azure Files)?',
        options: ['ReadWriteOnce (RWO)', 'ReadOnlyMany (ROX)', 'ReadWriteMany (RWX)', 'WriteOnceOnly'],
        correctIndex: 2,
        explanation: 'RWO binds to a single node; RWX supports multi-node concurrent read/write via network file systems.',
      },
      {
        id: 'd9-mcq-05',
        topic: 'Storage',
        question: 'Why should production cloud StorageClasses set `volumeBindingMode: WaitForFirstConsumer`?',
        options: [
          'To encrypt disks automatically',
          'To ensure the zonal EBS/Azure Disk is created in the same Availability Zone where the Pod gets scheduled',
          'To disable dynamic provisioning',
          'To keep disks after PVC deletion',
        ],
        correctIndex: 1,
        explanation: 'Prevents scheduling deadlocks caused by disk-AZ and node-AZ mismatches.',
      },
      {
        id: 'd9-mcq-06',
        topic: 'Storage',
        question: 'What happens to a cloud disk when its PVC is deleted if the StorageClass uses `reclaimPolicy: Retain`?',
        options: [
          'The disk is permanently formatted and deleted immediately.',
          'The underlying disk and data remain preserved (PV becomes `Released`).',
          'The disk converts into an `emptyDir`.',
          'The worker node shuts down.',
        ],
        correctIndex: 1,
        explanation: '`Retain` protects production data from accidental `kubectl delete pvc` commands.',
      },
      {
        id: 'd9-mcq-07',
        topic: 'Probes',
        question: 'What does Kubernetes do when a Pod\'s `readinessProbe` fails (while `livenessProbe` passes)?',
        options: [
          'Deletes the Deployment',
          'Removes the Pod IP from Service EndpointSlices so no new traffic routes to it, without restarting the container',
          'Restarts the worker node',
          'Increases memory limit automatically',
        ],
        correctIndex: 1,
        explanation: 'Readiness gates traffic only; liveness triggers container restarts.',
      },
      {
        id: 'd9-mcq-08',
        topic: 'Probes',
        question: 'Which probe prevents a slow-booting JVM app from being killed prematurely during startup?',
        options: ['readinessProbe', 'livenessProbe', 'startupProbe', 'execProbe'],
        correctIndex: 2,
        explanation: '`startupProbe` holds off liveness and readiness checks until initialization completes.',
      },
      {
        id: 'd9-mcq-09',
        topic: 'Resources',
        question: 'What happens when a container attempts to allocate MORE memory than its `resources.limits.memory`?',
        options: [
          'The container is gently CPU-throttled.',
          'The Linux kernel OOM killer terminates the container (`OOMKilled`, Exit Code 137).',
          'Kubernetes automatically doubles the limit.',
          'The Pod moves into `Pending`.',
        ],
        correctIndex: 1,
        explanation: 'Memory is incompressible; exceeding memory limits triggers `OOMKilled` (137).',
      },
      {
        id: 'd9-mcq-10',
        topic: 'Resources',
        question: 'Which field does `kube-scheduler` evaluate when deciding whether a node has room for a Pod?',
        options: ['limits only', 'requests', 'annotations', 'image tag size'],
        correctIndex: 1,
        explanation: 'Scheduling uses `requests`; cgroups enforce `limits` at runtime.',
      },
      {
        id: 'd9-mcq-11',
        topic: 'Autoscaling',
        question: 'Which prerequisite MUST be satisfied for a CPU-based `HorizontalPodAutoscaler` to compute percentages?',
        options: [
          '`ingress-nginx` must be installed.',
          '`metrics-server` must be running AND the container must define `resources.requests.cpu`.',
          'Every Pod must use `hostNetwork: true`.',
          'A PVC must be bound.',
        ],
        correctIndex: 1,
        explanation: 'Without `metrics-server` and CPU requests, HPA displays `<unknown>`.',
      },
      {
        id: 'd9-mcq-12',
        topic: 'Autoscaling',
        question: 'What is the role of Cluster Autoscaler (or Karpenter) compared to HPA?',
        options: [
          'Replaces Ingress TLS certificates',
          'Adds or removes worker nodes when Pods are `Pending` due to insufficient cluster capacity or nodes sit underutilized',
          'Edits Helm `values.yaml` in Git',
          'Scans container images for CVEs',
        ],
        correctIndex: 1,
        explanation: 'HPA scales Pod counts; Cluster Autoscaler/Karpenter scales the underlying worker node pool.',
      },
      {
        id: 'd9-mcq-13',
        topic: 'Helm',
        question: 'Where does Helm v3 store release history metadata inside a Kubernetes cluster?',
        options: [
          'Inside the Tiller Pod',
          'As Secrets inside the release\'s Namespace (`sh.helm.release.v1.*`)',
          'Inside `/etc/hosts` on every node',
          'Inside AWS S3 automatically',
        ],
        correctIndex: 1,
        explanation: 'Helm v3 removed Tiller and stores versioned release state directly in Secrets.',
      },
      {
        id: 'd9-mcq-14',
        topic: 'Helm',
        question: 'What does adding `--atomic` to `helm upgrade --install` do?',
        options: [
          'Deletes the Namespace before upgrading',
          'Automatically rolls back to the previous healthy revision if the upgrade fails or times out',
          'Forces `imagePullPolicy: Always`',
          'Disables Ingress routing during upgrade',
        ],
        correctIndex: 1,
        explanation: '`--atomic` ensures failed deployments leave the cluster on the last known good release.',
      },
      {
        id: 'd9-mcq-15',
        topic: 'Rolling Updates',
        question: 'Which rolling update configuration guarantees ZERO reduction in serving capacity during a Deployment update?',
        options: [
          'strategy: Recreate',
          'maxSurge: 1, maxUnavailable: 0',
          'maxSurge: 0, maxUnavailable: 100%',
          'replicas: 1',
        ],
        correctIndex: 1,
        explanation: 'Kubernetes starts 1 new ready Pod before stopping any old Pod.',
      },
      {
        id: 'd9-mcq-16',
        topic: 'EKS & AKS Costs',
        question: 'Which statement accurately compares AWS EKS and Azure AKS control plane pricing?',
        options: [
          'Both EKS and AKS charge $500/month flat for the control plane.',
          'AWS EKS charges $0.10/hr for the control plane (+ EC2 nodes); AKS offers a Free control plane tier (+ paid VM nodes).',
          'Both EKS and AKS are completely free including worker nodes.',
          'AKS bills per Pod created; EKS bills per Secret.',
        ],
        correctIndex: 1,
        explanation: 'Always delete idle EKS (~$73/mo control plane + nodes) and AKS (paid VM nodes) demos immediately.',
      },
      {
        id: 'd9-mcq-17',
        topic: 'Troubleshooting',
        question: 'A Pod displays `ImagePullBackOff`. Which is the MOST likely cause?',
        options: [
          'Application threw a NullPointerException',
          'Incorrect image tag, missing/expired ECR/ACR pull auth, or local image not loaded into `kind`',
          'Node CPU is at 95%',
          'Ingress host mismatch',
        ],
        correctIndex: 1,
        explanation: 'Inspect `kubectl describe pod` Events for the exact HTTP 401/403/404 registry message.',
      },
      {
        id: 'd9-mcq-18',
        topic: 'Troubleshooting',
        question: 'Which Exit Code inside `Last State` unmistakably signals a Linux `OOMKilled` termination?',
        options: ['0', '1', '127', '137'],
        correctIndex: 3,
        explanation: '128 + 9 (SIGKILL) = 137.',
      },
      {
        id: 'd9-mcq-19',
        topic: 'Troubleshooting',
        question: 'Why does a newly created Pod sit in `Pending` with `0/3 nodes are available: 3 Insufficient memory`?',
        options: [
          'Container exceeded memory limit at runtime',
          'No single node has enough unallocated RAM left to satisfy `resources.requests.memory`',
          'Service selector mismatch',
          'ConfigMap key missing',
        ],
        correctIndex: 1,
        explanation: 'Scheduler cannot place the Pod; lower requests, free resources, or scale out worker nodes.',
      },
      {
        id: 'd9-mcq-20',
        topic: 'Troubleshooting',
        question: 'A Pod runs fine (`1/1 Running`) yet its ClusterIP Service returns timeouts. What should you inspect FIRST?',
        options: [
          'CoreDNS ConfigMap edits',
          '`kubectl get endpointslices -l kubernetes.io/service-name=<svc>` to check for selector or targetPort mismatches',
          'Docker Hub login token',
          'Helm chart license',
        ],
        correctIndex: 1,
        explanation: 'Empty EndpointSlices immediately pinpoint selector mismatches or failing readiness probes.',
      },
    ],
    technicalQuestions: [
      {
        id: 'd9-tq-01',
        topic: 'Ingress',
        question: 'Compare NGINX Ingress Controller, AWS ALB (Load Balancer Controller), and Azure Application Gateway Ingress Controller (AGIC).',
        modelAnswer: 'NGINX Ingress runs inside the cluster as Pods behind one NLB/LB—highly portable, cheap for many apps, rich annotations. AWS ALB provisions native ALBs targeting Pod IPs directly (`ip` mode) with ACM certs, WAF, and Cognito integration. Azure AGIC links AKS to Azure Application Gateway offering managed WAF, TLS, and autoscaling.',
        keyPoints: ['Portability vs cloud-native integration', 'Cost per host/app', 'TLS/WAF capabilities'],
      },
      {
        id: 'd9-tq-02',
        topic: 'Persistent Storage',
        question: 'Walk through the dynamic storage provisioning flow involving StorageClass, PVC, PV, CSI driver, and `WaitForFirstConsumer`.',
        modelAnswer: 'The app deploys a PVC requesting size/mode and a StorageClass. With `WaitForFirstConsumer`, provisioning waits until `kube-scheduler` picks a node and AZ for the Pod. Then the CSI driver creates the disk (EBS / Azure Disk) in that AZ, creates a matching PV object, binds PVC <-> PV, and `kubelet` attaches/mounts it into the Pod.',
        keyPoints: ['PVC request vs PV resource', 'CSI driver automation', 'AZ alignment via WaitForFirstConsumer'],
      },
      {
        id: 'd9-tq-03',
        topic: 'Probes',
        question: 'Contrast startupProbe, readinessProbe, and livenessProbe—and explain what happens when each fails.',
        modelAnswer: '`startupProbe` guards slow initialization (pauses the other two); failure past threshold restarts the container. `readinessProbe` controls traffic eligibility; failure removes the Pod IP from Service EndpointSlices without restarting. `livenessProbe` detects deadlocks; failure kills and restarts the container.',
        keyPoints: ['Startup pauses others', 'Readiness removes traffic only', 'Liveness restarts container'],
      },
      {
        id: 'd9-tq-04',
        topic: 'Resources & QoS',
        question: 'Explain Kubernetes\' three QoS classes (`Guaranteed`, `Burstable`, `BestEffort`) and how kubelet prioritizes eviction under memory pressure.',
        modelAnswer: '`Guaranteed`: every container has CPU & RAM `requests == limits` (evicted LAST). `Burstable`: at least one container specifies requests or limits not equal (evicted second if exceeding requests). `BestEffort`: zero requests or limits defined (evicted FIRST during node memory pressure).',
        keyPoints: ['Exact definition of each class', 'Eviction order under node pressure'],
      },
      {
        id: 'd9-tq-05',
        topic: 'Autoscaling',
        question: 'How do HPA, VPA, and Cluster Autoscaler work together safely in a production EKS or AKS cluster?',
        modelAnswer: 'HPA scales Pod replica count horizontally on CPU/memory/custom metrics. VPA analyzes historical usage to right-size Pod requests (usually kept in `Off`/recommendation mode alongside HPA to avoid conflicts!). Cluster Autoscaler / Karpenter adds cloud worker nodes whenever HPA creates Pods that go `Pending`, and removes idle nodes afterward.',
        keyPoints: ['Horizontal vs vertical vs node layer', 'Avoid HPA+VPA fighting in Auto mode'],
      },
      {
        id: 'd9-tq-06',
        topic: 'Helm',
        question: 'How do you trigger automatic Pod restarts in Helm whenever a ConfigMap template changes?',
        modelAnswer: 'Add a pod template annotation hashing the rendered ConfigMap: `checksum/config: {{ include (print $.Template.BasePath "/configmap.yaml") . | sha256sum }}`. Whenever ConfigMap data changes, the hash changes, causing the Deployment controller to execute a zero-downtime rolling update automatically.',
        keyPoints: ['`sha256sum` annotation', 'Pod template hash change triggers rolling update'],
      },
      {
        id: 'd9-tq-07',
        topic: 'Rollouts & Rollbacks',
        question: 'Compare `RollingUpdate`, `Recreate`, `Blue-Green`, and `Canary` deployment strategies in Kubernetes.',
        modelAnswer: '`RollingUpdate` gradually replaces Pods (default, zero downtime with `maxUnavailable: 0`). `Recreate` terminates all old Pods before starting new ones (brief downtime, needed for `RWO` single-writer DBs). `Blue-Green` runs two full environments and flips Service/Ingress selector instantaneously. `Canary` shifts small % of traffic to v2 (via Argo Rollouts / Gateway API / service mesh) before promoting 100%.',
        keyPoints: ['Downtime profile', 'Storage compatibility', 'Instant rollback vs gradual traffic shift'],
      },
      {
        id: 'd9-tq-08',
        topic: 'EKS vs AKS',
        question: 'List four key architectural or operational differences between AWS EKS and Azure AKS.',
        modelAnswer: '1) Control plane pricing: EKS $0.10/hr vs AKS Free tier (no SLA) + paid Standard tier. 2) Pod Identity: IRSA/EKS Pod Identity vs Entra ID Workload Identity. 3) Default storage: EKS requires installing EBS CSI add-on explicitly vs AKS pre-installs `managed-csi`. 4) Ingress: AWS Load Balancer Controller (ALB) vs Azure AGIC/NGINX.',
        keyPoints: ['Pricing', 'Identity', 'CSI add-ons', 'Ingress controllers'],
      },
      {
        id: 'd9-tq-09',
        topic: 'Troubleshooting',
        question: 'Walk through the exact diagnosis path for `CrashLoopBackOff` vs `Pending` vs `ImagePullBackOff`.',
        modelAnswer: '`CrashLoopBackOff`: check `kubectl logs <pod> --previous` and `Last State` exit code (137 = OOMKilled, 1 = app crash/env missing). `Pending`: check `kubectl describe pod` `FailedScheduling` events (CPU/RAM requests, taints, unbound PVC, AZ mismatch). `ImagePullBackOff`: check `describe pod` Events for wrong tag, expired ECR/ACR token, missing `imagePullSecrets`, or network block.',
        keyPoints: ['Logs `--previous`', '`describe pod` Events', 'Exit Code 137', 'Specific root causes per state'],
      },
      {
        id: 'd9-tq-10',
        topic: 'Cost Governance',
        question: 'What hidden cloud resources can continue billing even after you think you deleted an EKS or AKS demo?',
        modelAnswer: 'On AWS: orphaned Application/Network Load Balancers created by Ingress/Service controllers, detached EBS volumes (`Retain` policy), Elastic IPs, NAT Gateways, and CloudWatch log groups. On Azure: orphaned Public IPs, Managed Disks, and Load Balancers outside the main resource group—always verify in billing/console views.',
        keyPoints: ['Delete Ingress/LB Services first', 'Orphaned disks & NAT gateways', 'Resource Group atomic cleanup on Azure'],
      },
    ],
    commandTasks: [
      {
        id: 'd9-cmd-01',
        topic: 'Helm Deployment',
        prompt: 'Install or upgrade Helm release `taskpulse` from `./taskpulse-chart` in namespace `taskpulse` (creating the namespace if missing) with automatic rollback on failure and a 2-minute timeout.',
        expectedCommand: 'helm upgrade --install taskpulse ./taskpulse-chart -n taskpulse --create-namespace --atomic --timeout 2m',
        acceptedPatterns: ['helm upgrade --install taskpulse ./taskpulse-chart -n taskpulse --create-namespace --atomic --timeout 2m', 'helm upgrade --install taskpulse ./taskpulse-chart --namespace taskpulse --create-namespace --atomic --timeout 2m'],
        explanation: 'Combines idempotent install/upgrade with `--atomic` rollback safety.',
        hint: 'Use `helm upgrade --install ... --create-namespace --atomic --timeout 2m`.',
      },
      {
        id: 'd9-cmd-02',
        topic: 'Helm Rollback',
        prompt: 'Roll back Helm release `taskpulse` in namespace `taskpulse` to revision `1`.',
        expectedCommand: 'helm rollback taskpulse 1 -n taskpulse',
        acceptedPatterns: ['helm rollback taskpulse 1 -n taskpulse', 'helm rollback -n taskpulse taskpulse 1'],
        explanation: 'Reverts every resource in the release atomically to revision 1.',
        hint: 'Use `helm rollback <release> <revision> -n <namespace>`.',
      },
      {
        id: 'd9-cmd-03',
        topic: 'Rollout Undo',
        prompt: 'Roll back Deployment `taskpulse-api` in namespace `taskpulse` directly with `kubectl`.',
        expectedCommand: 'kubectl rollout undo deployment/taskpulse-api -n taskpulse',
        acceptedPatterns: ['kubectl rollout undo deployment/taskpulse-api -n taskpulse', 'kubectl rollout undo deploy/taskpulse-api -n taskpulse', 'kubectl rollout undo deployment taskpulse-api -n taskpulse'],
        explanation: 'Reverts the Deployment to its prior ReplicaSet immediately.',
        hint: 'Use `kubectl rollout undo`.',
      },
      {
        id: 'd9-cmd-04',
        topic: 'Cluster-Wide Triage',
        prompt: 'List all Pods across all namespaces whose phase is neither `Running` nor `Succeeded`.',
        expectedCommand: 'kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded',
        acceptedPatterns: ['kubectl get pods -A --field-selector=status.phase!=Running,status.phase!=Succeeded', 'kubectl get pods --all-namespaces --field-selector=status.phase!=Running,status.phase!=Succeeded'],
        explanation: 'Quickly surfaces every stuck `Pending`, `Failed`, or `Unknown` Pod across the entire cluster.',
        hint: 'Use `-A` and `--field-selector=status.phase!=Running,status.phase!=Succeeded`.',
      },
      {
        id: 'd9-cmd-05',
        topic: 'Ingress Check',
        prompt: 'Send a curl request to `http://localhost:8080/health` passing the HTTP Host header `taskpulse.local`.',
        expectedCommand: 'curl -H "Host: taskpulse.local" http://localhost:8080/health',
        acceptedPatterns: ['curl -H "Host: taskpulse.local" http://localhost:8080/health', "curl -H 'Host: taskpulse.local' http://localhost:8080/health"],
        explanation: 'Tests local `ingress-nginx` host-based routing without modifying `/etc/hosts`.',
        hint: 'Use `curl -H "Host: ..."`.',
      },
    ],
    troubleshootingQuestions: [
      {
        id: 'd9-ts-01',
        topic: 'OOMKilled',
        symptom: 'A Java API Pod restarts every 4 minutes. `kubectl describe pod` shows `Last State: Terminated, Reason: OOMKilled, Exit Code: 137`.',
        question: 'What caused the crash and what are the two proper fixes?',
        rootCause: 'The process exceeded its container `resources.limits.memory` cgroup cap, causing the Linux kernel OOM killer to send SIGKILL (137).',
        resolutionSteps: [
          'Check actual usage via `kubectl top pod <pod>` and JVM heap settings.',
          'Set JVM memory proportionally (`-XX:MaxRAMPercentage=75.0`) so heap + overhead stays inside the container limit.',
          'Increase `resources.limits.memory` if the workload genuinely needs more RAM (or fix the memory leak).',
        ],
      },
      {
        id: 'd9-ts-02',
        topic: 'ImagePullBackOff',
        symptom: 'An EKS Pod stays in `ImagePullBackOff` pulling from a private AWS ECR repository in another AWS account.',
        question: 'Why is the pull failing and how do you fix it cleanly?',
        rootCause: 'The EKS worker node IAM role lacks `ecr:GetDownloadUrlForLayer`/`ecr:BatchGetImage`, OR the target ECR repository policy does not allow the EKS account ID.',
        resolutionSteps: [
          'Run `kubectl describe pod <pod>` to verify the exact HTTP 403/401 error message and URI/tag.',
          'Add an ECR repository policy granting pull actions to the EKS account/node role.',
          'Confirm the node IAM role includes `AmazonEC2ContainerRegistryReadOnly`.',
        ],
      },
      {
        id: 'd9-ts-03',
        topic: 'Multi-Attach PVC',
        symptom: 'During a rolling update of a single-replica PostgreSQL Deployment backed by an AWS EBS (`RWO`) PVC, the new Pod hangs in `ContainerCreating` with `Multi-Attach error for volume`.',
        question: 'Why did the rolling update deadlock and how do you fix it?',
        rootCause: '`RollingUpdate` tries to start the new Pod on Node B before terminating the old Pod on Node A, but `RWO` EBS disks can only attach to ONE node at a time.',
        resolutionSteps: [
          'Switch the Deployment strategy from `RollingUpdate` to `Recreate` (so old Pod releases disk before new Pod starts).',
          'Long-term for databases, migrate to a `StatefulSet` with `volumeClaimTemplates` (or managed RDS/Azure Database for PostgreSQL).',
        ],
      },
      {
        id: 'd9-ts-04',
        topic: 'HPA Stuck',
        symptom: 'An `HorizontalPodAutoscaler` shows `TARGETS: <unknown>/60%` and never scales despite heavy load.',
        question: 'What are the two most common causes and how do you verify each?',
        rootCause: 'Either `metrics-server` is missing/broken, or the target Deployment lacks `resources.requests.cpu`.',
        resolutionSteps: [
          'Run `kubectl top pods` — if it fails, install/fix `metrics-server`.',
          'Inspect `kubectl describe hpa <name>` for `failed to get cpu utilization: missing request for cpu`.',
          'Add explicit `resources.requests.cpu` inside the Deployment container spec and re-apply.',
        ],
      },
      {
        id: 'd9-ts-05',
        topic: 'Ingress 404/502',
        symptom: 'Requests to `https://api.example.com/v1/tasks` return `502 Bad Gateway` from `ingress-nginx` right after a Deployment rollout.',
        question: 'How do you quickly diagnose whether it is Ingress config, Service mismatch, or Pod readiness?',
        rootCause: 'Either the Service `targetPort` does not match the new image port, Pod readiness failed leaving empty EndpointSlices, or the app crashed on startup.',
        resolutionSteps: [
          'Run `kubectl get endpointslices -n <ns> -l kubernetes.io/service-name=<svc>` to confirm healthy Pod IPs.',
          'Check `kubectl logs -n ingress-nginx -l app.kubernetes.io/component=controller --tail=30` for upstream errors.',
          'Rollback immediately if the rollout broke startup (`kubectl rollout undo` or `helm rollback`), then investigate logs.',
        ],
      },
    ],
    realWorldScenarios: [
      {
        id: 'd9-sc-01',
        topic: 'Zero-Downtime Production Release',
        title: 'Cascading Restart Outage During a Database Failover',
        scenario: 'When your primary PostgreSQL instance did a 20-second failover, ALL 18 API Pods simultaneously went into `CrashLoopBackOff`, extending a 20-second DB blip into a 12-minute site outage.',
        question: 'What misconfiguration caused this and how do you redesign probes and rollouts?',
        modelSolution: 'The API\'s `livenessProbe` was calling `/health` which queried PostgreSQL! When the DB blipped, all 18 Pods failed liveness at once and kubelet killed them simultaneously—causing a cold-start thundering herd. Split endpoints: `/health/live` checks ONLY in-process event-loop/thread health (no DB calls) for `livenessProbe`; `/health/ready` checks critical readiness dependencies carefully for `readinessProbe` (removing traffic cleanly without killing Pods). Add `startupProbe` for slow warm-ups and configure `PodDisruptionBudget` (`minAvailable: 80%`).',
        tradeoffs: ['Removing DB from liveness means a truly wedged DB pool must self-reconnect with backoff instead of relying on Pod kills', 'Eliminates cascading restart storms completely'],
      },
      {
        id: 'd9-sc-02',
        topic: 'Managed Cloud Cost & Architecture',
        title: 'Startup Picking Between Local kind, AKS Free Tier, and AWS EKS',
        scenario: 'Your team is running a 2-week proof of concept on a tight budget before committing to AWS or Azure for production.',
        question: 'Recommend a phased environment plan highlighting exact cost controls and migration readiness.',
        modelSolution: 'Week 1: build and validate Helm charts, Ingress, probes, PVC, and HPA locally on `kind` ($0.00). Week 2 cloud validation: deploy the exact same Helm chart using `values-aks.yaml` (AKS Free tier control plane + 1× `Standard_B2s` node in a single Resource Group, ~$0.04/hr) OR `values-eks.yaml` (EKS $0.10/hr + 2× `t3.small` nodes, ~$0.15/hr) strictly during working hours, tearing down each evening via Terraform/CLI scripts. Keep manifests portable (standard `Deployment`, `Ingress`, `PVC` omitting hardcoded StorageClass names where possible).',
        tradeoffs: ['Evening teardown adds ~15 minutes bootstrap time next morning', 'Saves 70–90% of PoC cloud bills and verifies IaC reproducibility'],
      },
      {
        id: 'd9-sc-03',
        topic: 'Autoscaling Strategy',
        title: 'Flash-Sale Traffic Spike Overwhelming EKS Cluster',
        scenario: 'During a marketing flash sale, traffic jumps 10× in 3 minutes. HPA tries to scale from 4 to 30 Pods, but 22 Pods get stuck in `Pending` for 6 minutes.',
        question: 'Why did scaling stall and how do you architect rapid elastic scaling?',
        modelSolution: 'HPA scaled Pod count quickly, but worker nodes ran out of allocatable CPU/RAM—waiting on slow or missing node autoscaling. Deploy **Karpenter** (faster than Cluster Autoscaler on EKS; launches right-sized EC2 nodes in ~45–60s) or pre-warm Cluster Autoscaler headroom (overprovisioned low-priority pause Pods). Trim Docker image sizes (Day 7 multi-stage builds!) so new nodes pull images in seconds instead of minutes, and tune HPA `behavior.scaleUp` stabilization window.',
        tradeoffs: ['Headroom buffer Pods cost minor idle compute', 'Cuts flash-sale scale-out latency from ~6 minutes to under 60 seconds'],
      },
    ],
    miniProject: {
      title: 'Break-Fix-Rollback Production Readiness Drill',
      prompt: 'Package a Helm chart with probes, Ingress, requests/limits, and HPA, deploy cleanly on `kind`, run an intentionally broken release + `--atomic` rollback, and verify live triage across 3 simulated failure modes.',
      requirements: [
        '`helm lint` passes with zero errors.',
        'All 3 probes (`startup`, `readiness`, `liveness`) configured appropriately.',
        'Zero-downtime rolling update strategy (`maxSurge: 1, maxUnavailable: 0`).',
        'Documented rollback evidence and 3 break-fix logs (`ImagePullBackOff`, `OOMKilled`, selector mismatch).',
      ],
      acceptanceCriteria: [
        'Curl via `Host: taskpulse.local` stays HTTP 200 before and after failed upgrade rollback.',
        'HPA displays numeric CPU utilization.',
        'Local cluster is cleanly deleted at the end.',
      ],
      estimatedMinutes: 45,
    },
  },
  interviews: [
    {
      id: 'd9-int-01',
      dayNumber: 9,
      category: 'Beginner',
      topic: 'Probes',
      question: 'What is the difference between a liveness probe and a readiness probe in Kubernetes?',
      modelAnswer: 'A `readinessProbe` checks whether a Pod is ready to receive user traffic; if it fails, Kubernetes removes the Pod IP from the Service `EndpointSlice` without killing the container. A `livenessProbe` checks whether the container is healthy and not deadlocked; if it fails repeatedly, `kubelet` kills and restarts the container.',
      keyTerms: ['readinessProbe', 'livenessProbe', 'EndpointSlice', 'container restart', 'startupProbe'],
      followUpQuestion: 'When do you add a `startupProbe`?',
      followUpAnswer: 'For slow-initializing apps (like JVM/Spring Boot) so `livenessProbe` doesn\'t kill them before startup finishes.',
    },
    {
      id: 'd9-int-02',
      dayNumber: 9,
      category: 'Intermediate',
      topic: 'Ingress & Storage',
      question: 'Why do production apps combine an Ingress Controller with `ClusterIP` Services, and how does dynamic PVC provisioning avoid hardcoded disk IDs?',
      modelAnswer: 'One Ingress Controller (NGINX/ALB/AppGW) handles TLS termination, WAF, and host/path routing across dozens of internal `ClusterIP` Services—avoiding one expensive cloud LoadBalancer per microservice. For storage, apps declare portable PVCs referencing a `StorageClass` (`gp3` on EKS, `managed-csi` on AKS); the CSI driver dynamically creates the backing cloud disk matching the Pod\'s AZ (`WaitForFirstConsumer`) with zero manual disk IDs.',
      keyTerms: ['Ingress Controller', 'ClusterIP', 'StorageClass', 'CSI driver', 'WaitForFirstConsumer'],
      followUpQuestion: 'Why might two Pods on different nodes fail to share an EBS-backed PVC?',
      followUpAnswer: 'Because EBS and Azure Disk are `ReadWriteOnce` (RWO)—they mount to one node at a time. Multi-node shared writes require `ReadWriteMany` (AWS EFS or Azure Files).',
    },
    {
      id: 'd9-int-03',
      dayNumber: 9,
      category: 'Advanced',
      topic: 'Autoscaling & QoS',
      question: 'Explain how HPA, VPA, and Cluster Autoscaler interact—and why running HPA and VPA both in `Auto` mode on CPU causes instability.',
      modelAnswer: 'HPA scales Pod replica count horizontally based on target CPU/memory/custom metrics (`requests` is the denominator!). VPA adjusts Pod CPU/memory `requests` vertically based on actual usage. If both modify CPU simultaneously in `Auto` mode, they fight in a feedback loop (VPA raises request -> HPA sees lower % -> scales down -> VPA shrinks -> HPA scales up). Pair HPA with VPA in `Off` (recommendation) mode, and let Cluster Autoscaler/Karpenter add/remove cloud nodes when Pods go `Pending`.',
      keyTerms: ['HPA', 'VPA recommendation mode', 'Cluster Autoscaler', 'Karpenter', 'requests denominator'],
      followUpQuestion: 'What QoS class ensures a Pod is evicted LAST during node memory pressure?',
      followUpAnswer: '`Guaranteed` — every container in the Pod sets CPU and memory `requests` equal to `limits`.',
    },
    {
      id: 'd9-int-04',
      dayNumber: 9,
      category: 'Scenario',
      topic: 'EKS vs AKS Architecture & Cost',
      question: 'An enterprise asks you to recommend EKS vs AKS and highlight the biggest hidden cost traps in both.',
      modelAnswer: 'If already heavily invested in AWS IAM/VPC/RDS/ECR, choose **EKS** (IRSA/Pod Identity, ALB Controller, Karpenter, EBS/EFS CSI add-ons). If invested in Microsoft Entra ID/Azure DevOps/ACR, choose **AKS** (Entra Workload Identity, pre-installed CSI drivers, Free tier control plane for dev/labs). Biggest cost traps: EKS charges **$0.10/hr per cluster** (~$73/mo) even with zero Pods, plus NAT Gateways, ALBs, and EBS volumes; AKS charges for VM nodes, Managed Disks, and Load Balancers. Always automate teardown of ephemeral dev/demo clusters.',
      keyTerms: ['EKS $0.10/hr', 'AKS Free tier', 'IRSA', 'Entra Workload Identity', 'orphaned LB/NAT'],
      followUpQuestion: 'What command safely removes an entire AKS lab including disks and public IPs?',
      followUpAnswer: 'Delete the dedicated resource group (`az group delete --name rg-aks-demo --yes --no-wait`) after confirming it holds only demo resources.',
    },
    {
      id: 'd9-int-05',
      dayNumber: 9,
      category: 'Troubleshooting',
      topic: 'Pod Failure Playbook',
      question: 'Walk through how you quickly diagnose `CrashLoopBackOff`, `ImagePullBackOff`, `Pending`, `OOMKilled`, and Service selector mismatch.',
      modelAnswer: '`CrashLoopBackOff`: `kubectl logs <pod> --previous` + `describe pod` exit code. `ImagePullBackOff`: `describe pod` Events for tag 404, expired ECR/ACR creds, or missing `imagePullSecrets`. `Pending`: `describe pod` `FailedScheduling` for insufficient CPU/RAM requests, taints, or unbound PVC. `OOMKilled` (Exit Code 137): check memory limit vs app usage. Selector mismatch: `kubectl get endpointslices` is empty—align Service `spec.selector` with Pod labels.',
      keyTerms: ['CrashLoopBackOff', 'ImagePullBackOff', 'Pending', 'OOMKilled 137', 'EndpointSlice'],
      followUpQuestion: 'What if a Pod exits with Exit Code 0 in a Deployment?',
      followUpAnswer: 'The container process finished cleanly instead of staying in the foreground (e.g., running a daemon command backgrounded with `&`). Deployments expect long-lived foreground processes (`restartPolicy: Always`), so it enters `CrashLoopBackOff`.',
    },
    {
      id: 'd9-int-06',
      dayNumber: 9,
      category: 'Command',
      topic: 'Helm & Rollout Commands',
      question: 'Give the exact commands to (a) preview rendered Helm YAML offline, (b) atomically upgrade a release, and (c) roll back to the previous healthy state.',
      modelAnswer: '(a) `helm template taskpulse ./taskpulse-chart -f values-prod.yaml`; (b) `helm upgrade --install taskpulse ./taskpulse-chart -n taskpulse --atomic --timeout 2m`; (c) `helm rollback taskpulse -n taskpulse` (or `kubectl rollout undo deployment/<name> -n taskpulse` for non-Helm Deployments).',
      keyTerms: ['helm template', 'helm upgrade --atomic', 'helm rollback', 'kubectl rollout undo'],
      followUpQuestion: 'How do you inspect the exact values currently running in a live Helm release?',
      followUpAnswer: 'Run `helm get values <release> -n <namespace>` (add `--all` to include chart defaults).',
    },
    {
      id: 'd9-int-07',
      dayNumber: 9,
      category: 'Incident',
      topic: 'Bad Release & Rollback Incident',
      question: 'Incident: Right after a Helm v2.4.0 deployment to production, 5xx errors jump from 0.1% to 45% and half the Pods show `OOMKilled`. Walk through your immediate mitigation and post-incident actions.',
      modelAnswer: 'Mitigation first (don\'t debug in prod!): execute `helm rollback <release> -n prod` (or `kubectl rollout undo`) immediately to restore v2.3.0 and watch 5xx drop back to baseline. Verify EndpointSlices and Ingress health. Preserve logs/metrics from the failed v2.4.0 Pods before cleanup. Post-incident: reproduce memory regression in staging with load testing, enable `--atomic` + canary/progressive delivery checks (Argo Rollouts), add memory alerts before 85% limit, and ensure `readinessProbe` + `maxUnavailable: 0` halt bad rollouts automatically.',
      keyTerms: ['mitigate first', 'helm rollback', 'Exit Code 137', 'canary', 'postmortem'],
      followUpQuestion: 'If you rolled back via `kubectl rollout undo` while using Argo CD / GitOps, what happens next?',
      followUpAnswer: 'GitOps will detect drift against Git and immediately re-apply the broken v2.4.0! Always revert the image tag/commit in Git (or pause auto-sync temporarily during active emergency rollback).',
    },
  ],
  resources: [
    {
      title: 'Kubernetes Ingress Documentation',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/services-networking/ingress/',
      description: 'Official reference for Ingress rules, IngressClass, TLS termination, and controllers.',
      technology: 'Kubernetes',
    },
    {
      title: 'Persistent Volumes & StorageClasses',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/concepts/storage/persistent-volumes/',
      description: 'Complete guide to PVs, PVCs, dynamic provisioning, access modes, and reclaim policies.',
      technology: 'Kubernetes',
    },
    {
      title: 'Configure Liveness, Readiness & Startup Probes',
      type: 'Official Docs',
      url: 'https://kubernetes.io/docs/tasks/configure-pod-container/configure-liveness-readiness-startup-probes/',
      description: 'Official task guide covering HTTP, TCP, gRPC, and exec probes with tuning thresholds.',
      technology: 'Kubernetes',
    },
    {
      title: 'Helm Official Documentation',
      type: 'Official Docs',
      url: 'https://helm.sh/docs/',
      description: 'Charts, values, template helpers, OCI registries, atomic upgrades, and rollback workflows.',
      technology: 'Kubernetes',
    },
    {
      title: 'Amazon EKS User Guide',
      type: 'Official Docs',
      url: 'https://docs.aws.amazon.com/eks/latest/userguide/what-is-eks.html',
      description: 'Official AWS documentation for EKS control plane, managed node groups, IRSA/Pod Identity, EBS CSI, and ALB controller.',
      technology: 'AWS',
    },
    {
      title: 'Azure Kubernetes Service (AKS) Documentation',
      type: 'Official Docs',
      url: 'https://learn.microsoft.com/en-us/azure/aks/',
      description: 'Official Azure guide for AKS Free/Standard tiers, node pools, Workload Identity, CSI storage, and AGIC.',
      technology: 'Azure',
    },
  ],
};
