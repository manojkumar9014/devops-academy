import type { DayCurriculum } from '../../../../shared/types.js';

export const day05: DayCurriculum = {
  dayNumber: 5,
  slug: 'cloud-networking',
  title: 'Cloud Networking: VPC, VNet & Connectivity',
  subtitle: 'TCP/IP, CIDR, DNS, Routing, NAT, Firewalls, Load Balancers & Deep Diagnostics',
  phase: 'Phase 2: Cloud Foundations',
  estimatedHours: 6.5,
  difficulty: 'Intermediate',
  skills: ['Networking', 'AWS', 'Azure', 'Linux', 'DevSecOps'],
  overview:
    'Networking is the single biggest differentiator between junior operators and senior cloud/DevOps engineers. Today you will master IPv4 CIDR math, the TCP/IP model, DNS resolution with Route 53 and Azure DNS, public vs private subnet architecture across AWS VPC and Azure VNet, routing tables, NAT Gateways vs NAT Instances, layered firewall defense comparing AWS Security Groups, NACLs, and Azure NSGs, Layer 4 vs Layer 7 load balancing (ALB/NLB vs Azure LB/App Gateway), and methodical packet-level connectivity troubleshooting using Flow Logs, tcpdump, curl, traceroute, dig, nslookup, VPC Reachability Analyzer, and Azure Network Watcher.',
  objectives: [
    'Design non-overlapping IPv4 CIDR blocks and calculate usable subnet sizes (accounting for AWS/Azure reserved IPs).',
    'Explain TCP/IP encapsulation, the 3-way handshake, HTTP/TLS flow, and DNS resolution via Route 53 and Azure DNS.',
    'Architect multi-AZ AWS VPC and Azure VNet topologies with public/private subnets, route tables, IGW, and NAT Gateway.',
    'Compare stateful AWS Security Groups, stateless VPC NACLs, and priority-based Azure NSGs—and layer them cleanly.',
    'Select accurately between AWS ALB vs NLB and Azure Application Gateway vs Azure Load Balancer.',
    'Diagnose broken connectivity systematically using dig, nslookup, curl, traceroute, tcpdump, VPC Flow Logs, Reachability Analyzer, and Azure Network Watcher.',
  ],
  costWarning: {
    level: 'LOW_COST',
    summary:
      'While VPCs, VNets, subnets, route tables, Internet Gateways, Security Groups, NACLs, and NSGs are FREE, today\'s optional live lab components carry hourly charges: AWS NAT Gateway costs ~$0.045/hr (~$32.40/month) + $0.045/GB processed + $0.005/hr Elastic IP; AWS Application Load Balancer (ALB) costs ~$0.0225/hr (~$16.20/month) + LCU fees; Azure NAT Gateway costs ~$0.045/hr.',
    estimatedCost: '$0.00 if built with VPC-only core + local WSL2 diagnostics; ~$0.15–$0.35 if running NAT Gateway + ALB for 2–3 hours during the lab',
    cleanupReminder:
      'DELETE NAT Gateways, Application Load Balancers, Target Groups, and release Elastic IPs IMMEDIATELY after verifying connectivity! Never leave a NAT Gateway or ALB running overnight—together they cost ~$50/month even with zero traffic.',
    tips: [
      'Delete NAT Gateway FIRST, wait until state becomes `deleted`, and ONLY THEN release its associated Elastic IP.',
      'Consider a free-tier-eligible `t3.nano`/`t3.micro` NAT Instance (or fck-nat) for long-running personal sandbox labs instead of a managed NAT Gateway.',
      'All core VPC/subnet/route-table/SG/NACL/NSG design labs cost $0.00.',
      'VPC Reachability Analyzer costs $0.10 per analysis—run only targeted checks.',
    ],
  },
  scheduleBreakdown: [
    { block: 'Block 1: TCP/IP, CIDR & DNS', duration: '75 min', focus: 'Lesson 1 — OSI vs TCP/IP, subnet math, AWS/Azure reserved IPs, Route 53 & Azure DNS' },
    { block: 'Block 2: VPC, VNet, Routing & NAT', duration: '85 min', focus: 'Lesson 2 — Public vs private subnets, IGW, route tables, NAT Gateway vs NAT Instance' },
    { block: 'Block 3: Firewalls & Load Balancers', duration: '75 min', focus: 'Lessons 3 & 4 — SG vs NACL vs NSG, ALB/NLB vs Azure LB/App Gateway' },
    { block: 'Block 4: Diagnostics & Hands-on Lab', duration: '115 min', focus: 'Lesson 5 + Build, test, trace & tear down a secure multi-AZ cloud network' },
    { block: 'Block 5: Assessment & Interview Prep', duration: '40 min', focus: '20 MCQs, 10 technical Qs, 5 command tasks, 5 troubleshooting Qs, 7 interviews' },
  ],
  architectureDiagram: `                    ┌──────────────── Internet ────────────────┐
                    │         (Route 53 / Azure DNS)           │
                    └────────────────────┬─────────────────────┘
                                         ▼
                        ┌────────────────────────────────┐
                        │  Internet Gateway (IGW)        │
                        └────────────────┬───────────────┘
┌────────────────────────────────────────┼────────────────────────────────────────┐
│ AWS VPC: 10.0.0.0/16  (Azure VNet equiv: 10.0.0.0/16)                          │
│                                        │                                        │
│  ┌─────────── Availability Zone A ─────┴─────┐   ┌────── Availability Zone B ─┐│
│  │  Public Subnet (10.0.1.0/24)              │   │ Public Subnet (10.0.2.0/24)││
│  │  Route: 0.0.0.0/0 -> IGW                  │   │ Route: 0.0.0.0/0 -> IGW    ││
│  │  [ALB Node A]  [NAT GW ~$0.045/hr]        │   │ [ALB Node B]               ││
│  │       │            ▲                      │   │       │                    ││
│  └───────┼────────────┼──────────────────────┘   └───────┼────────────────────┘│
│          │ (SG: 8080  │ (Outbound updates                │                     │
│          │ from ALB)  │  only - NO inbound!)             │                     │
│  ┌───────▼────────────┼──────────────────────┐   ┌───────▼────────────────────┐│
│  │  Private App Subnet (10.0.11.0/24)        │   │ Private App (10.0.12.0/24) ││
│  │  Route: 0.0.0.0/0 -> NAT GW               │   │ Route: 0.0.0.0/0 -> NAT GW ││
│  │  [App Server A - No Public IP]            │   │ [App Server B - No Pub IP] ││
│  └────────────────────┬──────────────────────┘   └───────┬────────────────────┘│
│                       │ (SG: TCP 5432 from App SG only)  │                     │
│  ┌────────────────────▼──────────────────────────────────▼────────────────────┐│
│  │  Private Isolated DB Subnets (10.0.21.0/24, 10.0.22.0/24)                  ││
│  │  Route: local only (10.0.0.0/16) — ZERO internet route in or out!          ││
│  │  [PostgreSQL Primary (AZ-A)]  ◀──Sync──▶  [Standby (AZ-B)]                 ││
│  └────────────────────────────────────────────────────────────────────────────┘│
│   Layered Defense: Stateless NACL (Subnet) + Stateful SG / Azure NSG (NIC/ENI) │
│   Observability: VPC Flow Logs / NSG Flow Logs + Reachability Analyzer         │
└─────────────────────────────────────────────────────────────────────────────────┘`,
  lessons: [
    {
      id: 'day05-l1',
      dayNumber: 5,
      orderIndex: 1,
      title: 'TCP/IP Fundamentals, CIDR Subnetting & Cloud DNS',
      summary: 'Master how packets traverse networks via TCP/IP, calculate IPv4 CIDR blocks accurately including cloud-reserved IPs, and route domains with Route 53 and Azure DNS.',
      durationMinutes: 45,
      skills: ['Networking', 'AWS', 'Azure', 'Linux'],
      introduction:
        'Every Kubernetes cluster, microservice mesh, CI/CD runner, and load balancer obeys the exact same 40-year-old protocols: IP addressing, TCP/UDP transport, and DNS name resolution. When a cloud deployment fails silently, fluency in CIDR math, handshakes, and DNS records resolves incidents in minutes instead of hours.',
      definition:
        'TCP/IP is the four-layer internet protocol suite governing addressing (IP) and transport (TCP/UDP). CIDR (Classless Inter-Domain Routing) encodes variable-length IP prefixes (`IP/prefix`). DNS translates human-readable domain names into IP addresses or routing aliases via authoritative cloud services like AWS Route 53 and Azure DNS.',
      whyNeeded:
        'Poor CIDR planning causes overlapping IP ranges that permanently break VPC peering, VPNs, and multi-cloud interconnects. Misunderstood DNS TTLs and CNAME vs Alias rules cause prolonged outages during blue/green cutovers.',
      howItWorksInternally:
        'Before sending data over HTTP/HTTPS, TCP performs a **3-way handshake**: client sends `SYN`, server replies `SYN-ACK`, client confirms `ACK`. Only after `ESTABLISHED` does TLS negotiate certificates (TLS 1.3 takes just 1 RTT) and HTTP payloads flow. Unlike TCP (reliable, ordered, stateful), **UDP** is connectionless and low-overhead—used by DNS queries (port 53), NTP (123), and QUIC/HTTP3 (443).\n\nFor IPv4 **CIDR math**, there are 32 total bits. A `/24` prefix leaves `32 - 24 = 8` host bits -> `2^8 = 256` total IPs. Traditional networks reserve 2 IPs (network + broadcast = 254 usable). **Critical cloud trap**: BOTH AWS VPC AND Azure VNet reserve **5 IP addresses** in every subnet! (`.0` network, `.1` router/gateway, `.2` DNS, `.3` future use/Azure DNS mapping, `.255` broadcast). So an AWS/Azure `/24` gives **251 usable IPs**—not 254!\n\nIn DNS, resolution flows: Browser/OS cache -> Recursive Resolver (e.g., 1.1.1.1 / 8.8.8.8 / VPC `.2` resolver) -> Root `.` -> TLD `.com` -> Authoritative Nameservers (Route 53 / Azure DNS).',
      architecture:
        'RFC 1918 reserves three private IPv4 ranges for internal cloud networks: `10.0.0.0/8`, `172.16.0.0/12`, and `192.168.0.0/16`. Never overlap your VPC (`10.10.0.0/16`) with corporate on-prem (`10.0.0.0/16`) or another peered VPC/VNet (`10.20.0.0/16`). Cloud DNS splits into **Public Hosted Zones** (Internet domains) and **Private Hosted Zones** (internal service discovery like `db.internal.corp` resolved only inside attached VPCs/VNets).',
      components: [
        { name: 'TCP vs UDP', role: 'TCP guarantees delivery/order (HTTP, SSH, DBs); UDP trades reliability for speed (DNS queries, VoIP, HTTP/3).' },
        { name: 'CIDR Prefix (`/16`, `/24`, `/28`)', role: 'Defines network vs host bits. Each smaller prefix step halves total IPs (`/24`=256, `/25`=128, `/26`=64, `/27`=32, `/28`=16).' },
        { name: 'Ephemeral Ports', role: 'Temporary high-numbered client source ports (typically 1024–65535 or 32768–60999) used for return packets.' },
        { name: 'DNS Record Types', role: 'A (IPv4), AAAA (IPv6), CNAME (hostname alias, invalid at zone apex!), TXT (SPF/verification), MX (mail), NS, SOA.' },
        { name: 'Route 53 Alias / Azure Alias', role: 'Cloud-native extension allowing the zone apex (`example.com`) to point directly at ALB/CloudFront/App Gateway with zero CNAME restriction.' },
      ],
      realWorldUseCases: [
        'Planning clean RFC 1918 CIDR allocations across dev (`10.10.0.0/16`), staging (`10.20.0.0/16`), prod (`10.30.0.0/16`), and Azure (`10.40.0.0/16`) for future peering.',
        'Using Route 53 weighted or latency-based routing policies for canary deployments and global multi-Region failover.',
        'Resolving `rds.prod.internal` privately inside VPCs using a Route 53 Private Hosted Zone or Azure Private DNS Zone.',
        'Lowering DNS TTL from 3600s to 60s 24 hours before migrating a production domain to a new Load Balancer.',
      ],
      detailedExplanation:
        'Memorize this quick CIDR table—it shows up constantly in interviews and Terraform designs:\n- `/16` = 65,536 total IPs (standard AWS VPC / Azure VNet size)\n- `/20` = 4,096 total IPs (large EKS/AKS node subnet)\n- `/24` = 256 total IPs (251 usable in AWS/Azure — standard subnet)\n- `/26` = 64 total IPs (59 usable)\n- `/27` = 32 total IPs (27 usable — Azure GatewaySubnet minimum recommended)\n- `/28` = 16 total IPs (11 usable — smallest permitted AWS VPC subnet)\n\nFor DNS: **never put a CNAME record at the root/apex domain** (`example.com`), because RFC 1034 forbids CNAMEs coexisting with SOA/NS records. Use a **Route 53 Alias record** (or Azure DNS Alias record set), which resolves dynamically to AWS/Azure resource IPs even at the zone apex and incurs zero per-query Alias charges in Route 53 for AWS targets!',
      practicalImplementation:
        'Before building any VPC or VNet, sketch your IP plan in a markdown table verifying zero CIDR overlap across subnets, AZs, peered accounts, and VPN ranges. Use `python3` or `ipcalc` inside Ubuntu WSL2 to validate subnet boundaries instead of guessing in your head.',
      commands: [
        {
          command: 'python3 -c "import ipaddress; net=ipaddress.ip_network(\'10.0.0.0/16\'); print([str(s) for s in list(net.subnets(new_prefix=24))[:6]])"',
          description: 'Split a /16 VPC CIDR into /24 subnets accurately using Python stdlib.',
          explanation: 'Prevents manual arithmetic mistakes when sizing Terraform or CloudFormation subnet CIDRs.',
          expectedOutput: "['10.0.0.0/24', '10.0.1.0/24', '10.0.2.0/24', '10.0.3.0/24', '10.0.4.0/24', '10.0.5.0/24']",
        },
        {
          command: 'dig +noall +answer docs.aws.amazon.com A && dig +short docs.aws.amazon.com',
          description: 'Query DNS A records cleanly using `dig` inside WSL2.',
          explanation: '`dig` displays TTL, record class, record type, and exact resolution chain—vastly clearer than browser guesswork.',
          expectedOutput: 'docs.aws.amazon.com.    60    IN    A    18.65.229.101',
        },
        {
          command: 'nslookup -type=NS amazon.com',
          description: 'Inspect authoritative nameservers delegating a domain.',
          explanation: 'Useful for confirming DNS zone delegation after purchasing or migrating a domain to Route 53 or Azure DNS.',
          expectedOutput: 'amazon.com    nameserver = ns1.amzndns.com.\namazon.com    nameserver = ns2.amzndns.org.',
        },
      ],
      configurationExamples: [
        {
          title: 'Multi-Account Non-Overlapping CIDR Plan',
          filename: 'cidr-plan.yaml',
          language: 'yaml',
          code: `environments:
  aws_dev_vpc: "10.10.0.0/16"      # us-east-1
  aws_prod_vpc: "10.20.0.0/16"     # us-east-1
  azure_hub_vnet: "10.30.0.0/16"   # eastus
  azure_spoke_vnet: "10.40.0.0/16" # eastus

aws_prod_subnets:
  public_az_a: "10.20.1.0/24"      # 251 usable IPs
  public_az_b: "10.20.2.0/24"
  private_app_az_a: "10.20.11.0/24"
  private_app_az_b: "10.20.12.0/24"
  private_db_az_a: "10.20.21.0/24"
  private_db_az_b: "10.20.22.0/24"`,
          explanation: 'Reserves spacious, predictable gaps between public (`1/2`), app (`11/12`), and database (`21/22`) tiers across AZs.',
        },
      ],
      commonErrors: [
        {
          error: 'Overlapping CIDR block error during VPC Peering or Site-to-Site VPN setup',
          cause: 'Both VPCs kept the default `172.31.0.0/16` or chose `10.0.0.0/16`.',
          fix: 'Always design unique RFC 1918 CIDRs from Day 1; re-IP or use PrivateLink/NAT if overlap already exists.',
        },
        {
          error: 'DNS change not taking effect after updating Route 53 or Azure DNS',
          cause: 'Old DNS records remain cached by ISPs or OS resolvers until the previous TTL expires.',
          fix: 'Check remaining TTL via `dig domain.com`; lower TTL to 60s ahead of planned migrations.',
        },
      ],
      troubleshooting: [
        'Test directly against authoritative nameservers (`dig @ns-xxx.awsdns-xx.org example.com`) to distinguish DNS propagation delay from broken zone config.',
        'Use `dig +trace example.com` to walk root -> TLD -> authoritative delegation step by step.',
        'Verify inside a VPC whether DNS resolution failures stem from `enableDnsSupport`/`enableDnsHostnames` being disabled.',
      ],
      securityBestPractices: [
        'Enable DNSSEC signing on public Route 53 / Azure DNS zones to prevent cache poisoning.',
        'Use Route 53 Resolver DNS Firewall or Azure DNS Private Resolver to block known malicious domains outbound.',
        'Keep internal database/service hostnames exclusively inside Private Hosted Zones—never leak private IPs into public DNS.',
      ],
      awsExamples: {
        title: 'Amazon Route 53 Alias + Routing Policies',
        description: '100% SLA authoritative DNS supporting Simple, Weighted, Latency, Failover, Geolocation, and Alias records.',
        example: 'Point `example.com` (apex) via **Alias A** directly to `dualstack.my-alb-123.us-east-1.elb.amazonaws.com`.',
      },
      azureEquivalents: {
        title: 'Azure DNS & Azure Private DNS',
        description: 'Hosts public and private DNS zones with Alias record support pointing to Azure Public IPs, Traffic Manager, Front Door, or CDN.',
        example: '`az network dns record-set a add-record -g rg-net -z example.com -n www -a 20.30.40.50`',
      },
      interviewQuestions: [
        {
          question: 'How many usable IP addresses exist in an AWS or Azure `/24` subnet, and why?',
          answer: '251 usable IPs out of 256 total. Both AWS and Azure reserve 5 addresses per subnet: network address (`.0`), virtual router/default gateway (`.1`), DNS resolver (`.2`), future use/platform mapping (`.3`), and broadcast (`.255`).',
        },
        {
          question: 'Why can you not place a CNAME record at the root domain (`example.com`), and how do cloud providers solve it?',
          answer: 'RFC 1034 forbids CNAME records from coexisting with SOA and NS records required at the zone apex. Route 53 and Azure DNS solve this using proprietary Alias records that resolve internally to target A/AAAA IPs while remaining standards-compliant.',
        },
      ],
      practicalAssignment: {
        title: 'Design a Dual-Cloud CIDR Allocation Plan',
        objective: 'Create a non-overlapping RFC 1918 IP plan for AWS VPC + Azure VNet.',
        steps: [
          'Allocate distinct `/16` blocks for AWS Prod, AWS Dev, and Azure Hub VNet.',
          'Carve 6 `/24` subnets across 2 AZs (Public, Private App, Private DB) and calculate exact usable IP counts.',
          'Verify zero overlaps programmatically using Python `ipaddress.IPv4Network.overlaps()`.',
        ],
        deliverable: 'Validated `cidr-plan.yaml` + Python verification output.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day05-l2',
      dayNumber: 5,
      orderIndex: 2,
      title: 'AWS VPC & Azure VNet: Subnets, Routing & NAT',
      summary: 'Design secure multi-AZ isolated cloud networks with public/private subnets, route tables, Internet Gateways, NAT Gateways, and NAT Instances.',
      durationMinutes: 50,
      skills: ['Networking', 'AWS', 'Azure'],
      introduction:
        'A raw cloud account drops everything inside a flat default network where every server risks exposure. Building a properly segmented AWS VPC or Azure VNet keeps databases and internal microservices completely unreachable from the public Internet while still allowing controlled outbound updates.',
      definition:
        'An AWS VPC (Virtual Private Cloud) or Azure VNet (Virtual Network) is a logically isolated software-defined network spanning one Region. Subnets subdivide the VPC/VNet into smaller CIDR slices associated with Route Tables that dictate exactly where packets go next.',
      whyNeeded:
        'Without subnet isolation and strict route tables, a single misconfigured Security Group rule can expose a PostgreSQL database directly to the Internet. Private subnets combined with NAT guarantee one-way outbound access (patches, API calls) with zero unsolicited inbound reachability.',
      howItWorksInternally:
        'Routing uses **longest prefix match**: if a route table has `10.0.0.0/16 -> local` and `0.0.0.0/0 -> igw-xxx`, traffic destined for `10.0.11.5` matches `/16` (more specific than `/0`) and stays strictly inside the VPC. What makes a subnet **Public** vs **Private** in AWS? **ONLY its Route Table!**\n- **Public Subnet**: Route Table contains `0.0.0.0/0 -> Internet Gateway (igw-xxx)`.\n- **Private Subnet**: Route Table has NO route to an IGW. If outbound Internet access is required (e.g., `apt update`), its route table sends `0.0.0.0/0 -> NAT Gateway (nat-xxx)` (which itself sits inside a *Public* subnet with an Elastic IP!).\n- **Isolated Private Subnet** (Databases): Route Table contains *only* `local`—zero route to IGW or NAT.\n\n**Critical Azure difference**: In AWS, subnets are **AZ-scoped** (one subnet = one AZ). In Azure, subnets span **ALL AZs** in the Region! Also, Azure provides default outbound access subtly differently (being retired for new subnets in favor of explicit NAT Gateway/LB outbound rules), whereas AWS private subnets have zero outbound access until you attach a NAT Gateway or NAT Instance.',
      architecture:
        'Production AWS VPCs span 2–3 AZs, placing a **Public Subnet** (ALB, NAT Gateway, Bastion if any), **Private App Subnet** (EC2/EKS/ECS workloads), and **Private Isolated DB Subnet** (RDS/ElastiCache) in each AZ. For high availability, deploy **one NAT Gateway per AZ** so losing AZ-A does not cut off outbound traffic for AZ-B private instances. For cheap sandboxes, compare managed **NAT Gateway** (HA, up to 100 Gbps, zero patching, ~$0.045/hr + data fee) vs a **NAT Instance** (single EC2 VM running iptables MASQUERADE, requires disabling Source/Dest Check, costs only tiny `t3.nano` EC2 price, no HA).',
      components: [
        { name: 'Internet Gateway (IGW)', role: 'Horizontally scaled, redundant, free AWS component enabling bidirectional routing between Public Subnets and the Internet.' },
        { name: 'Route Table', role: 'Ordered CIDR destination -> target mapping evaluated by longest prefix match; every subnet associates with one route table.' },
        { name: 'NAT Gateway', role: 'Managed stateful outbound-only translation service placed in a Public Subnet with an Elastic IP; ~$0.045/hr + per-GB data.' },
        { name: 'NAT Instance', role: 'Self-managed EC2 instance performing SNAT (`iptables` MASQUERADE); cheap for dev/labs but requires OS patching & disabled Source/Dest Check.' },
        { name: 'VPC Endpoints (Gateway/Interface)', role: 'Keep S3/DynamoDB (Gateway = FREE!) and SSM/ECR traffic strictly on AWS\'s private backbone, bypassing NAT data charges!' },
      ],
      realWorldUseCases: [
        'Keeping EKS/AKS worker nodes and backend APIs in Private Subnets while exposing only the Load Balancer in Public Subnets.',
        'Adding a FREE **S3 Gateway VPC Endpoint** so terabytes of S3 backups bypass the NAT Gateway—eliminating $0.045/GB NAT processing charges immediately!',
        'Connecting two VPCs/VNets privately using **VPC Peering**, **Transit Gateway**, or **Azure VNet Peering**.',
        'Running `t3.nano` or `fck-nat` NAT Instance in non-prod accounts to cut monthly NAT spend from $97 (3 AZs) down to ~$4.',
      ],
      detailedExplanation:
        'A classic production pitfall: engineers launch a NAT Gateway *inside the Private Subnet* and wonder why outbound `apt update` still hangs. **A NAT Gateway MUST live inside a Public Subnet** (with a route to `igw-xxx` and an Elastic IP), and the **Private Subnet\'s Route Table** must target that `nat-xxx` for `0.0.0.0/0`!\n\nLikewise, remember to **always disable `Source/Dest Check`** on a self-managed NAT Instance (`aws ec2 modify-instance-attribute --instance-id i-xxx --no-source-dest-check`). By default, EC2 drops packets whose source or destination IP does not match the instance\'s own ENI—breaking forwarding.',
      practicalImplementation:
        'In AWS, you can create VPCs cleanly step-by-step via CLI or Terraform. Always tag Public vs Private route tables explicitly (`rt-public`, `rt-private-az-a`, `rt-isolated-db`) and attach a **Gateway VPC Endpoint for S3** immediately in every VPC to avoid unnecessary NAT Gateway data bills.',
      commands: [
        {
          command: 'aws ec2 describe-route-tables --filters Name=vpc-id,Values=vpc-0123456789abcdef0 --query "RouteTables[].{RT:RouteTableId,Subnets:Associations[].SubnetId,Routes:Routes[].{Dest:DestinationCidrBlock,Target:GatewayId||NatGatewayId||LocalGatewayId}}" --output json',
          description: 'Inspect route tables, associated subnets, and default targets inside a VPC.',
          explanation: 'Instantly reveals whether a subnet is truly Public (`igw-`), Private (`nat-`), or Isolated (local only).',
          expectedOutput: '[\n  { "RT": "rtb-0aaa", "Subnets": ["subnet-111"], "Routes": [{ "Dest": "10.0.0.0/16", "Target": "local" }, { "Dest": "0.0.0.0/0", "Target": "igw-0123" }] }\n]',
        },
        {
          command: 'aws ec2 describe-nat-gateways --filter Name=state,Values=available,pending --query "NatGateways[].{ID:NatGatewayId,Subnet:SubnetId,State:State,IP:NatGatewayAddresses[0].PublicIp}" --output table',
          description: 'Audit active NAT Gateways incurring ~$0.045/hr charges.',
          explanation: 'Run this after every networking lab to verify zero forgotten NAT Gateways remain billing.',
          expectedOutput: '--------------------------------------------------\n|               DescribeNatGateways              |\n+------+---------+----------+--------------------+\n|  ID  |   IP    |  State   |       Subnet       |\n+------+---------+----------+--------------------+\n(empty table = zero NAT Gateway charges)',
        },
        {
          command: 'az network vnet show --resource-group rg-day05 --name vnet-prod --query "{Prefix:addressSpace.addressPrefixes,Subnets:subnets[].{Name:name,Prefix:addressPrefix}}" --output table',
          description: 'Inspect an Azure VNet CIDR address space and its subnets via Azure CLI.',
          explanation: 'Shows the exact Azure equivalent of `describe-vpcs` and `describe-subnets`.',
          expectedOutput: 'Name             Prefix\n---------------  -------------\nsnet-public      10.30.1.0/24\nsnet-private-app 10.30.11.0/24',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS VPC vs Azure VNet Routing Comparison',
          filename: 'vpc-vs-vnet.yaml',
          language: 'yaml',
          code: `aws_vpc:
  scope: Regional (subnets are AZ-scoped)
  internet_exit: Explicit Internet Gateway (IGW) + Route Table 0.0.0.0/0
  outbound_private: Managed NAT Gateway in Public Subnet (~$0.045/hr)
  custom_routes: VPC Route Table (per subnet association)
  free_s3_shortcut: S3 Gateway VPC Endpoint (FREE)

azure_vnet:
  scope: Regional (subnets span ALL AZs in Region!)
  internet_exit: System routes built-in (no manual IGW object needed)
  outbound_private: Azure NAT Gateway (~$0.045/hr) or LB outbound rules
  custom_routes: User Defined Routes (UDR) via Route Table resource
  private_paas_access: Private Link / Private Endpoint & Service Endpoints`,
          explanation: 'Highlights the exact terminology and architectural differences interviewers ask about when comparing AWS and Azure.',
        },
      ],
      commonErrors: [
        {
          error: 'Private EC2 instance cannot run `apt-get update` even though a NAT Gateway exists',
          cause: 'Either the NAT Gateway was mistakenly created inside the Private Subnet instead of a Public Subnet, or the Private Route Table lacks `0.0.0.0/0 -> nat-xxx`.',
          fix: 'Place NAT Gateway in a Public Subnet (`0.0.0.0/0 -> igw-xxx`) and update Private Route Table to `0.0.0.0/0 -> nat-xxx`.',
        },
        {
          error: 'Cannot delete VPC (`DependencyViolation`)',
          cause: 'IGW, NAT Gateway, ALB ENIs, subnets, VPC endpoints, or non-default Security Groups are still attached.',
          fix: 'Delete in reverse order: EC2/ALB -> NAT GW (wait `deleted`) -> Release EIP -> Endpoints -> Subnets -> Route Tables -> Detach/Delete IGW -> Delete VPC.',
        },
      ],
      troubleshooting: [
        'Trace routing mentally from **source -> subnet route table -> target -> return route table** (asymmetric routing silently drops packets!).',
        'For NAT Instances, verify `SourceDestCheck` is `false` and `net.ipv4.ip_forward = 1` inside Linux `sysctl`.',
        'In Azure, run `az network nic show-effective-route-table` to inspect exact winning system + UDR routes on a VM NIC.',
      ],
      securityBestPractices: [
        'Default to placing **every** workload (EC2, ECS, EKS, RDS) in Private Subnets unless it strictly requires direct public ingress.',
        'Attach FREE **Gateway VPC Endpoints** for S3 and DynamoDB so data never traverses NAT Gateways or the public Internet.',
        'Disable `auto-assign public IPv4` on all Private Subnets at creation time.',
        'Use **AWS Transit Gateway** or **Azure Hub-and-Spoke** topologies once you exceed ~4 interconnected VPCs/VNets.',
      ],
      awsExamples: {
        title: 'AWS VPC + S3 Gateway Endpoint',
        description: 'Zero-cost private route table entry keeping S3 traffic inside AWS private backbone.',
        example: '`aws ec2 create-vpc-endpoint --vpc-id vpc-0123 --service-name com.amazonaws.us-east-1.s3 --route-table-ids rtb-private-a rtb-private-b`',
      },
      azureEquivalents: {
        title: 'Azure VNet + UDR + NAT Gateway',
        description: 'Virtual Network with regional subnets, Azure NAT Gateway, and User Defined Routes (UDR).',
        example: '`az network route-table route create -g rg-net --route-table-name rt-app -n default-to-fw --address-prefix 0.0.0.0/0 --next-hop-type VirtualAppliance --next-hop-ip-address 10.30.1.4`',
      },
      interviewQuestions: [
        {
          question: 'What is the single configuration difference that makes an AWS subnet "Public" versus "Private"?',
          answer: 'Its associated Route Table. A subnet is Public if its route table has a route sending `0.0.0.0/0` to an Internet Gateway (`igw-xxx`). It is Private if it lacks an IGW route (routing `0.0.0.0/0` to a NAT Gateway for outbound-only access, or `local` only for isolated databases).',
        },
        {
          question: 'How does subnet scoping differ between AWS VPC and Azure VNet?',
          answer: 'In AWS, every subnet is pinned to a single Availability Zone (so multi-AZ apps need separate subnets per AZ). In Azure, subnets span all Availability Zones across the Region automatically.',
        },
      ],
      practicalAssignment: {
        title: 'Draft a NAT Cost Optimization Decision Note',
        objective: 'Compare Managed NAT Gateway vs NAT Instance vs VPC Endpoints for a 3-AZ workload.',
        steps: [
          'Calculate monthly base cost of 3 AWS NAT Gateways (`3 × $0.045 × 730 hrs`) plus 500 GB/month S3 backup traffic (`500 × $0.045`).',
          'Explain how adding a free S3 Gateway Endpoint eliminates the S3 data processing fee.',
          'Document when you would accept a single NAT Instance (non-prod) vs HA NAT Gateways (prod).',
        ],
        deliverable: 'Short architecture memo comparing all three options with dollar estimates.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day05-l3',
      dayNumber: 5,
      orderIndex: 3,
      title: 'Cloud Firewalls & Defense-in-Depth: SGs, NACLs & Azure NSGs',
      summary: 'Compare stateful AWS Security Groups, stateless VPC Network ACLs, and priority-ordered Azure NSGs to engineer layered zero-trust boundaries.',
      durationMinutes: 40,
      skills: ['Networking', 'AWS', 'Azure', 'DevSecOps'],
      introduction:
        'Most cloud security incidents exploit flat networks or overly permissive firewall rules (`0.0.0.0/0` on ports 22, 3389, 5432, or 6379). Knowing the exact behavioral differences between Security Groups, NACLs, and Azure NSGs lets you block lateral movement cleanly—and avoid locking yourself out with ephemeral port mistakes.',
      definition:
        'Security Groups (AWS) are stateful ENI-level allow-only firewalls. Network ACLs (AWS) are stateless subnet-level firewalls with numbered Allow/Deny rules. Azure NSGs (Network Security Groups) are stateful firewalls attachable to both subnets and NICs with numbered Allow/Deny priority rules.',
      whyNeeded:
        'Relying on a single firewall creates a single point of failure. Combining subnet-level NACLs (broad guardrails and explicit IP blacklisting) with instance-level Security Groups (tight app-to-app SG chaining) implements true defense-in-depth.',
      howItWorksInternally:
        'Compare the packet evaluation pipeline on inbound traffic reaching an AWS EC2 instance:\n1. **NACL (Subnet boundary — STATELESS)**: Evaluates rules strictly in ascending **rule number order** (e.g., 90, 100, 110...). **First match wins**, ending at implicit Deny `*`. Because it is *stateless*, allowing inbound TCP/80 does NOT automatically allow the return response! Your **Outbound NACL** MUST explicitly allow **ephemeral ports (`1024-65535`)** back to the client!\n2. **Security Group (ENI boundary — STATEFUL)**: Evaluates the **union of ALL rules** across all attached SGs. Allow-only (no Deny rules). Return traffic for established flows is automatically permitted regardless of outbound rules.\n\nIn **Azure NSGs**: NSGs are **stateful** (unlike AWS NACLs!) AND support both **Allow AND Deny** rules evaluated in **priority order** (`100` to `4096`, lowest number wins). They can be attached to a **Subnet**, a **NIC**, or **both** (traffic must pass *both* subnet NSG and NIC NSG—defense in depth!).',
      architecture:
        'Follow the **3-tier zero-trust rule pattern**:\n- **ALB SG**: Inbound 80/443 from `0.0.0.0/0`; Outbound to App SG on 8080.\n- **App SG**: Inbound 8080 *only from ALB SG ID*; Outbound 5432 to DB SG ID + 443 for package/API egress.\n- **DB SG**: Inbound 5432 *only from App SG ID*; Outbound none needed.\n- **NACLs**: Keep default Allow-all unless compliance mandates strict subnet rules or you need an explicit **Deny** rule to block an abusive attacker CIDR/IP immediately.',
      components: [
        { name: 'AWS Security Group (SG)', role: 'Stateful, ENI-level, Allow-only, evaluates all rules as a union, supports SG ID chaining.' },
        { name: 'AWS Network ACL (NACL)', role: 'Stateless, Subnet-level, numbered Allow/Deny rules (first match wins), requires explicit ephemeral return ports.' },
        { name: 'Azure NSG', role: 'Stateful, Subnet OR NIC level, numbered Allow/Deny rules (100–4096, lowest wins), supports Service Tags (`VirtualNetwork`, `Internet`).' },
        { name: 'Azure ASG (Application Security Group)', role: 'Logical VM tag group allowing Azure NSG rules similar to AWS SG-to-SG referencing.' },
        { name: 'AWS Network Firewall / Azure Firewall', role: 'Managed L3–L7 stateful inspection firewalls for FQDN filtering, IDS/IPS, and centralized egress.' },
      ],
      realWorldUseCases: [
        'Using an AWS **NACL explicit Deny** at Rule #50 to instantly drop DDoS/scraper traffic from `198.51.100.0/24` before it hits any EC2 ENI.',
        'Locking PostgreSQL port 5432 strictly to `sg-app-tier` so even a compromised bastion host cannot touch production DB ports.',
        'Using Azure NSG **Service Tags** like `AzureLoadBalancer` and `Storage.EastUS` instead of brittle hardcoded Microsoft IP lists.',
      ],
      detailedExplanation:
        'The #1 interview trap on firewalls is mixing up statefulness across clouds:\n- AWS **Security Group** = **Stateful**, Allow-only, Instance/ENI level.\n- AWS **NACL** = **Stateless**, Allow + Deny (numbered), Subnet level.\n- Azure **NSG** = **Stateful**, Allow + Deny (priority 100–4096), Subnet AND/OR NIC level.\n\nWhen configuring custom AWS NACLs, ALWAYS check BOTH directions for ephemeral ports (`1024-65535` TCP)! If a client connects to your Nginx on port `443`, the client\'s source port is something like `53124`. With a stateless NACL, forgetting outbound `1024-65535` causes HTTPS requests to hit Nginx yet the response packets vanish silently at the subnet edge!',
      practicalImplementation:
        'Keep NACL rule numbers spaced by 100 (`100`, `200`, `300`) so you can easily insert emergency Deny rules (`50`, `90`) without rebuilding the entire table. In Azure, similarly space NSG priorities (`100`, `200`, `300`) and pair them with ASGs to avoid hardcoded IP lists.',
      commands: [
        {
          command: 'aws ec2 describe-network-acls --filters Name=vpc-id,Values=vpc-0123456789abcdef0 --query "NetworkAcls[].{ID:NetworkAclId,Subnets:Associations[].SubnetId,Rules:Entries[].{Num:RuleNumber,Dir:Egress,Proto:Protocol,Action:RuleAction,CIDR:CidrBlock}}" --output json',
          description: 'Inspect AWS VPC NACL rules in numeric evaluation order.',
          explanation: 'Check `Dir` (`false`=Inbound, `true`=Outbound) and confirm ephemeral ports aren\'t accidentally blocked.',
          expectedOutput: '[\n  { "ID": "acl-0abc", "Rules": [{ "Num": 100, "Dir": false, "Proto": "-1", "Action": "allow", "CIDR": "0.0.0.0/0" }] }\n]',
        },
        {
          command: 'az network nsg rule list -g rg-day05 --nsg-name nsg-app --output table',
          description: 'List all Azure NSG custom rules sorted by priority.',
          explanation: 'Remember lower Priority integer executes FIRST (e.g., Deny 100 overrides Allow 200).',
          expectedOutput: 'Name             Priority  Direction  Access  Protocol  DestPort\n---------------  --------  ---------  ------  --------  --------\nAllowFromALB     100       Inbound    Allow   TCP       8080\nDenyDirectDB     200       Outbound   Deny    TCP       22',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS Security Group vs NACL vs Azure NSG Matrix',
          filename: 'firewall-comparison.yaml',
          language: 'yaml',
          code: `aws_security_group:
  level: ENI (Instance / ALB / RDS)
  stateful: true
  actions: Allow only
  evaluation: Union of all rules evaluated together
  blocking_bad_ip: Cannot explicitly deny a single IP

aws_nacl:
  level: Subnet
  stateful: false  # MUST allow return ephemeral ports (1024-65535)!
  actions: Allow AND Explicit Deny
  evaluation: Ascending rule number (first match wins)
  blocking_bad_ip: Ideal (insert Deny rule #50)

azure_nsg:
  level: Subnet AND/OR NIC
  stateful: true   # Tracks return traffic automatically!
  actions: Allow AND Explicit Deny
  evaluation: Ascending priority 100-4096 (lowest number wins)
  blocking_bad_ip: Ideal (insert Deny rule priority 100)`,
          explanation: 'Essential side-by-side cheat sheet for real-world multi-cloud design and DevOps interviews.',
        },
      ],
      commonErrors: [
        {
          error: 'Web server works inside VPC but times out externally after hardening NACL',
          cause: 'Custom NACL allows inbound port 80/443 but forgot outbound TCP `1024-65535` (ephemeral return ports).',
          fix: 'Add an outbound Allow rule for TCP ports `1024-65535` to `0.0.0.0/0` on the public subnet NACL.',
        },
        {
          error: 'Azure NSG Allow rule at priority 300 appears completely ignored',
          cause: 'A Deny rule at priority 200 matched first, OR a second NSG attached at the Subnet level denied the traffic.',
          fix: 'Remember traffic must pass BOTH Subnet NSG AND NIC NSG; inspect with Azure Network Watcher IP Flow Verify.',
        },
      ],
      troubleshooting: [
        'When diagnosing dropped packets in AWS, always check **SG inbound -> NACL inbound -> OS firewall (`ufw`/`iptables`) -> NACL outbound -> SG outbound**.',
        'Watch out for forgotten `ufw` or `firewalld` rules inside Linux VMs blocking ports already allowed by AWS Security Groups.',
        'In Azure, run `az network watcher test-ip-flow` to pinpoint the exact winning NSG rule name and priority.',
      ],
      securityBestPractices: [
        'Never leave `0.0.0.0/0` open on management or data ports (22 SSH, 3389 RDP, 5432 PostgreSQL, 3306 MySQL, 6379 Redis, 27017 MongoDB).',
        'Prefer SG-to-SG references in AWS and ASG-to-ASG rules in Azure over fragile IP CIDRs.',
        'Audit security groups periodically with AWS Config (`restricted-ssh`) or Azure Defender for Cloud.',
      ],
      awsExamples: {
        title: 'NACL Explicit IP Block Rule',
        description: 'Stateless subnet guardrail blocking a known malicious CIDR before packets reach EC2.',
        example: '`aws ec2 create-network-acl-entry --network-acl-id acl-0abc --rule-number 50 --protocol -1 --rule-action deny --ingress --cidr-block 198.51.100.0/24`',
      },
      azureEquivalents: {
        title: 'Azure NSG with Application Security Groups',
        description: 'Stateful subnet/NIC rules supporting Service Tags and ASG logical grouping.',
        example: '`az network nsg rule create -g rg-net --nsg-name nsg-db -n AllowAppToDB --priority 100 --destination-port-ranges 5432 --source-asgs asg-app --access Allow --protocol Tcp`',
      },
      interviewQuestions: [
        {
          question: 'How would you block a single abusive IP address (`203.0.113.99`) from hitting your public EC2 web server in AWS?',
          answer: 'Use a VPC Network ACL (or AWS WAF if behind an ALB/CloudFront), because Security Groups are Allow-only and do not support explicit Deny rules. Insert a NACL inbound Deny entry for `203.0.113.99/32` with a lower rule number than the Allow rule (e.g., rule `50` before rule `100`).',
        },
        {
          question: 'What is the key statefulness difference between an AWS NACL and an Azure NSG?',
          answer: 'AWS NACLs are stateless—return traffic must be explicitly permitted via ephemeral ports (1024–65535) in the opposite direction. Azure NSGs are stateful—just like AWS Security Groups, return packets for established connections are automatically allowed.',
        },
      ],
      practicalAssignment: {
        title: 'Map a 3-Tier Firewall Rule Sheet',
        objective: 'Write exact inbound/outbound rules for ALB, App, and DB tiers plus one explicit NACL deny.',
        steps: [
          'Define SG rules for Web/ALB, App (8080), and DB (5432) using SG chaining.',
          'Define custom NACL rules including explicit ephemeral port ranges (`1024-65535`).',
          'Translate the exact same policy into Azure NSG priorities (`100`, `200`, `4096`).',
        ],
        deliverable: 'Structured firewall rule sheet comparing AWS SG/NACL and Azure NSG rules.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day05-l4',
      dayNumber: 5,
      orderIndex: 4,
      title: 'Cloud Load Balancing: AWS ALB/NLB vs Azure LB & App Gateway',
      summary: 'Distribute traffic reliably across Availability Zones using Layer 7 HTTP routing and ultra-fast Layer 4 TCP/UDP load balancers with active health checks.',
      durationMinutes: 40,
      skills: ['Networking', 'AWS', 'Azure'],
      introduction:
        'Running multiple backend servers across Availability Zones achieves zero reliability until a load balancer stands in front of them—routing traffic only to healthy instances, terminating TLS certificates cleanly, and enabling zero-downtime rolling deployments.',
      definition:
        'A Cloud Load Balancer is a managed entry point distributing client traffic across healthy targets in multiple AZs. Layer 7 balancers (AWS ALB, Azure Application Gateway) inspect HTTP/HTTPS headers, paths, and cookies. Layer 4 balancers (AWS NLB, Azure Load Balancer) forward raw TCP/UDP packets at millions of requests per second with microsecond latency.',
      whyNeeded:
        'Without a load balancer, a dead server drops user traffic until DNS updates (slow TTLs), TLS certificates must be duplicated manually across every VM, and path-based microservice routing (`/api` vs `/static`) requires custom reverse proxies.',
      howItWorksInternally:
        'Load balancers monitor backends using **active health checks** (e.g., `GET /health` every 15s expecting HTTP `200`). If a target fails `unhealthyThreshold` consecutive checks, the balancer drains and stops sending traffic to it automatically. At Layer 7 (**ALB / App Gateway**), the balancer terminates the client\'s TCP + TLS connection, inspects HTTP method/host/path/headers, and opens a fresh backend connection (adding `X-Forwarded-For` with the real client IP!). At Layer 4 (**NLB / Azure Load Balancer**), packets pass through ultra-fast flow tables preserving the client source IP natively with **static IP addresses** (ideal for firewall whitelisting).',
      architecture:
        'Internet-facing load balancers deploy nodes into **at least 2 Public Subnets** across distinct AZs (receiving a DNS name or public IP). Target backends sit safely inside **Private Subnets** accepting traffic *only* from the load balancer\'s Security Group/subnet. TLS certificates are auto-renewed via **AWS ACM (FREE)** or **Azure Key Vault**. For web apps needing OWASP attack protection (SQLi/XSS), attach **AWS WAF** to ALB or enable **WAF_v2** on Azure Application Gateway.',
      components: [
        { name: 'AWS ALB (Application Load Balancer)', role: 'Layer 7 HTTP/HTTPS/gRPC/WebSocket; path/host routing, TLS termination (ACM), WAF, Cognito OIDC auth.' },
        { name: 'AWS NLB (Network Load Balancer)', role: 'Layer 4 TCP/UDP/TLS; ultra-low latency, millions of RPS, static Elastic IP per AZ, preserves client IP.' },
        { name: 'Azure Application Gateway', role: 'Layer 7 regional HTTP/HTTPS equivalent to ALB; URL path routing, cookie affinity, integrated WAF_v2.' },
        { name: 'Azure Load Balancer', role: 'Layer 4 TCP/UDP equivalent to NLB; supports Public & Internal backends and HA ports.' },
        { name: 'Target Group / Backend Pool', role: 'Logical pool of EC2 IPs, Lambda functions, ECS tasks, or Azure VMs with health check configuration.' },
      ],
      realWorldUseCases: [
        'Routing `/api/*` to a Node.js ECS service and `/*` to a React frontend on a single AWS ALB saving multiple public IPs and certificates.',
        'Putting an AWS NLB with static Elastic IPs in front of a TCP MQTT broker or banking gateway whose clients demand IP allow-listing.',
        'Draining Kubernetes/EC2 targets smoothly during CI/CD deployments using connection draining / deregistration delay (`30s–300s`).',
        'Enabling Cross-Zone Load Balancing carefully (free on ALB; billed per GB on NLB inter-AZ unless optimized).',
      ],
      detailedExplanation:
        'Common HTTP error codes returned by an ALB or App Gateway instantly tell you where the fault lives:\n- **502 Bad Gateway**: Target returned malformed HTTP response or crashed mid-response.\n- **503 Service Unavailable**: **Zero healthy targets** registered in the Target Group! Check health check path (`/health`), Security Group on backend, or app port.\n- **504 Gateway Timeout**: Target accepted TCP connection (SG OK!) but took longer than the balancer idle timeout (`60s` default on ALB) to respond—usually a hung DB query or missing reply path.',
      practicalImplementation:
        'Always expose a dedicated lightweight `/health` endpoint returning HTTP `200 OK` (not `/` which might redirect `301`/`302` to HTTPS or login and fail default health checks!). Set a meaningful deregistration delay (`30s` in dev, `60s–300s` in prod) and log ALB access logs to S3 for latency and 5xx forensics.',
      commands: [
        {
          command: 'aws elbv2 describe-load-balancers --query "LoadBalancers[].{Name:LoadBalancerName,Type:Type,Scheme:Scheme,DNS:DNSName,State:State.Code}" --output table',
          description: 'Audit active AWS ALBs/NLBs to confirm DNS names, types, and billing cleanup.',
          explanation: 'ALBs and NLBs incur hourly base charges (~$0.0225/hr)—always verify empty output after labs.',
          expectedOutput: '--------------------------------------------------\n|             DescribeLoadBalancers              |\n+------+--------+------+---------+---------------+\n|  DNS |  Name  |State | Scheme  |     Type      |\n+------+--------+------+---------+---------------+\n(empty table = zero active ALBs/NLBs)',
        },
        {
          command: 'aws elbv2 describe-target-health --target-group-arn arn:aws:elasticloadbalancing:us-east-1:123456789012:targetgroup/day05-tg/abc123',
          description: 'Inspect per-instance health status and exact failure reason inside a Target Group.',
          explanation: 'Displays `healthy`, `unhealthy`, `draining`, or `unused`, plus `Reason` codes like `Target.FailedHealthChecks` or `Target.Timeout`.',
          expectedOutput: '{\n  "TargetHealthDescriptions": [\n    { "Target": { "Id": "i-0abc", "Port": 80 }, "TargetHealth": { "State": "healthy" } }\n  ]\n}',
        },
      ],
      configurationExamples: [
        {
          title: 'AWS vs Azure Load Balancer Selector',
          filename: 'lb-selector.yaml',
          language: 'yaml',
          code: `http_https_routing_and_waf:
  aws: Application Load Balancer (ALB) + ACM + AWS WAF
  azure: Application Gateway (WAF_v2)

ultra_low_latency_tcp_udp_static_ip:
  aws: Network Load Balancer (NLB)
  azure: Azure Load Balancer (Standard SKU)

global_multi_region_http:
  aws: CloudFront + Route 53 (or Global Accelerator for TCP/UDP)
  azure: Azure Front Door (L7) / Traffic Manager (DNS-based)`,
          explanation: 'Decision map covering regional L4, regional L7, and global edge load balancing across AWS and Azure.',
        },
      ],
      commonErrors: [
        {
          error: 'ALB returns 503 Service Unavailable and all targets show `Target.ResponseCodeMismatch`',
          cause: 'App returns HTTP `301`/`302` redirect or `404` on `/` while the Target Group health check strictly expects `200`.',
          fix: 'Implement a dedicated `/health` endpoint returning `200 OK` without auth/redirects, and point the Target Group health check there.',
        },
        {
          error: 'App logs show every visitor coming from the ALB private IP instead of real client IPs',
          cause: 'Because Layer 7 ALB terminates client TCP, the backend socket peer IP is the ALB ENI.',
          fix: 'Read the `X-Forwarded-For` HTTP header in Nginx/Express/Flask (`real_ip_header X-Forwarded-For;`), stripping spoofed untrusted hops.',
        },
      ],
      troubleshooting: [
        '503 -> check Target Group Health status (`describe-target-health`).',
        '504 -> verify backend responds faster than idle timeout (60s) and check app/DB locks.',
        'Health checks failing with Timeout -> confirm Backend SG allows inbound port *from the ALB Security Group ID*!',
      ],
      securityBestPractices: [
        'Terminate HTTPS using TLS 1.2/1.3 modern policies (`ELBSecurityPolicy-TLS13-1-2-2021-06`) and redirect HTTP:80 -> HTTPS:443.',
        'Attach AWS WAF (or Azure App Gateway WAF_v2) in front of public-facing APIs.',
        'Keep backend targets inside Private Subnets accepting traffic solely from the LB Security Group.',
      ],
      awsExamples: {
        title: 'AWS ALB Path-Based Listener Rule',
        description: 'Direct `/api/*` requests to backend containers while serving static UI on default rule.',
        example: '`aws elbv2 create-rule --listener-arn <arn> --priority 10 --conditions Field=path-pattern,Values="/api/*" --actions Type=forward,TargetGroupArn=<api-tg-arn>`',
      },
      azureEquivalents: {
        title: 'Azure Application Gateway vs Load Balancer',
        description: 'App Gateway provides L7 HTTP routing + WAF; Azure LB provides L4 TCP/UDP balancing across Availability Zones.',
        example: 'Standard SKU Azure Load Balancer is zone-redundant by default and integrates seamlessly with AKS.',
      },
      interviewQuestions: [
        {
          question: 'When would you choose an AWS NLB over an ALB (or Azure Load Balancer over Application Gateway)?',
          answer: 'Choose Layer 4 (NLB / Azure LB) for non-HTTP protocols (TCP/UDP, gRPC pass-through, MQTT, custom DB proxies), ultra-low latency at millions of RPS, native client IP preservation, or when clients require static Elastic IPs for firewall allow-listing. Choose Layer 7 (ALB / App Gateway) for HTTP/HTTPS host/path routing, TLS termination, WAF, and sticky cookies.',
        },
        {
          question: 'Your ALB suddenly returns HTTP 503 to all users. What is the very first thing you inspect?',
          answer: 'The Target Group health status (`describe-target-health`). HTTP 503 on an ALB almost always means zero healthy targets—either the health check path fails, backend instances crashed, or the backend Security Group blocks the ALB health check probe.',
        },
      ],
      practicalAssignment: {
        title: 'Design a Health-Checked Multi-AZ Load Balancer Spec',
        objective: 'Write a concrete target group and listener policy preventing false-positive outages.',
        steps: [
          'Choose L7 (ALB) vs L4 (NLB) for a REST API + WebSocket app and justify the choice.',
          'Specify exact health check path, matcher, interval, healthy/unhealthy thresholds, and deregistration delay.',
          'Document the exact SG rule pair connecting LB -> Private App.',
        ],
        deliverable: '1-page LB architecture spec ready for Terraform translation.',
        estimatedMinutes: 15,
      },
    },
    {
      id: 'day05-l5',
      dayNumber: 5,
      orderIndex: 5,
      title: 'Systematic Cloud Connectivity Troubleshooting',
      summary: 'Diagnose packet drops, DNS failures, TLS errors, and routing loops using dig, nslookup, curl, traceroute, tcpdump, VPC Flow Logs, Reachability Analyzer, and Azure Network Watcher.',
      durationMinutes: 45,
      skills: ['Networking', 'Linux', 'AWS', 'Azure', 'Monitoring'],
      introduction:
        'When production connectivity breaks—a microservice cannot reach RDS, a CI runner times out downloading packages, or users hit `504`—guessing wastes precious SLA minutes. Elite DevOps engineers follow a strict bottom-up/layered diagnostic ladder combining Linux CLI tools with cloud-native telemetry.',
      definition:
        'Connectivity troubleshooting is the disciplined process of isolating whether a failure sits at DNS resolution, routing, firewall filtering (SG/NACL/NSG/OS), transport handshake (TCP/TLS), or application response—using packet tools and cloud flow logs.',
      whyNeeded:
        'Modern cloud packets traverse virtual NICs, overlays, NATs, ALBs, and multiple firewall layers where traditional ping (`ICMP`) is frequently blocked. Relying on ping alone produces false negatives.',
      howItWorksInternally:
        'Follow the **5-Step Cloud Connectivity Ladder**:\n1. **DNS**: Does the hostname resolve to the expected IP? (`dig`, `nslookup`)\n2. **Path & Routing**: Where do hops stop or loop? (`traceroute`/`mtr`, route tables, AWS **Reachability Analyzer**, Azure **Network Watcher Next Hop**)\n3. **Firewall/Port**: Does TCP 3-way handshake complete on the exact port? (`nc -vz`, `curl -v`, **VPC Flow Logs** showing `ACCEPT` vs `REJECT`, Azure **IP Flow Verify**)\n4. **Packet Capture**: Are packets actually arriving on the Linux interface and getting replied to? (`tcpdump -ni any port 443`)\n5. **Application/TLS**: Is TLS cert valid, SNI correct, and HTTP response sane? (`curl -vkI`, `openssl s_client`)\n\n**AWS VPC Flow Logs** record 5-tuple metadata (`srcaddr dstaddr srcport dstport protocol`) plus `ACCEPT` or `REJECT` actions—NEVER packet payloads. Seeing `REJECT` in Flow Logs means a **Security Group or NACL** dropped the packet! Seeing `ACCEPT` inbound with *no outbound reply* points to an OS firewall, stopped service, or asymmetric return route. **VPC Reachability Analyzer** statically analyzes AWS config graphs (zero packets sent!) and outputs the exact hop/rule ID blocking traffic.',
      architecture:
        'Pair lightweight on-host tools (`curl`, `dig`, `nc`, `ss -tulpn`, `tcpdump`) inside EC2/WSL2 with out-of-band cloud observability: **VPC Flow Logs -> CloudWatch Logs / S3** and **Azure NSG Flow Logs -> Storage / Traffic Analytics**. Enable Flow Logs proactively in production VPCs—turning them on *after* an incident misses the smoking gun!',
      components: [
        { name: 'dig / nslookup', role: 'Inspects DNS resolution, TTL, CNAME chains, and authoritative nameserver replies.' },
        { name: 'curl -vkI', role: 'Verbose HTTP/TLS client showing DNS IP, TCP connect, TLS handshake, SNI, headers, and exact status code.' },
        { name: 'traceroute / mtr', role: 'Maps layer-3 hop-by-hop latency and pinpoints where routing drops packets.' },
        { name: 'tcpdump', role: 'Kernel-level packet sniffer confirming whether SYNs enter/leave a Linux interface and whether SYN-ACK/RST is returned.' },
        { name: 'AWS VPC Flow Logs', role: 'Captures metadata (`ACCEPT`/`REJECT`) across ENI, Subnet, or VPC into CloudWatch Logs or S3.' },
        { name: 'VPC Reachability Analyzer', role: 'Static AWS graph analyzer checking SG, NACL, IGW, NAT, and route tables end-to-end ($0.10/analysis).' },
        { name: 'Azure Network Watcher', role: 'Suite including IP Flow Verify (NSG rule check), Next Hop (route check), Connection Troubleshoot, and Packet Capture.' },
      ],
      realWorldUseCases: [
        'Proving an app timeout is caused by an outbound NACL missing ephemeral ports using `VPC Flow Logs` (`REJECT` on return port `54322`).',
        'Running `tcpdump -nn -i eth0 port 5432` to prove packets never reach a PostgreSQL host (blaming cloud firewall, not PostgreSQL).',
        'Running **VPC Reachability Analyzer** between an ALB ENI and a Private EC2 instance to catch a typo in a route table in 15 seconds.',
        'Using **Azure Network Watcher IP Flow Verify** to pinpoint the exact NSG Deny rule blocking AKS egress to SQL Database.',
      ],
      detailedExplanation:
        'Interpreting `tcpdump` flags makes you look like a wizard during Sev-1 incidents:\n- `[S]` = SYN (client trying to connect)\n- `[S.]` = SYN-ACK (server accepted TCP!)\n- `[R]` = RST (connection **refused**—firewall let it through, but nothing is listening on that port!)\n- Repeated `[S]` with ZERO `[S.]` or `[R]` = packets silently **dropped** (firewall/SG/NACL/routing blackhole!).\n\nAnd remember: `ping` uses ICMP, which is blocked by default in AWS Security Groups and Azure NSGs. Always test the *actual* application TCP port using `nc -zv <host> <port>` or `curl -v --connect-timeout 5 https://<host>` instead of concluding a server is dead because `ping` times out.',
      practicalImplementation:
        'Install diagnostic essentials in Ubuntu WSL2 and golden AMIs: `sudo apt-get install -y dnsutils netcat-openbsd traceroute curl tcpdump mtr-tiny`. Always test DNS -> TCP port -> TLS/HTTP -> Flow Logs -> tcpdump in order.',
      commands: [
        {
          command: 'curl -svo /dev/null --connect-timeout 5 -w "DNS:%{time_namelookup}s TCP:%{time_connect}s TLS:%{time_appconnect}s TTFB:%{time_starttransfer}s HTTP:%{http_code}\\n" https://docs.aws.amazon.com',
          description: 'Benchmark exact DNS, TCP, TLS, and time-to-first-byte latency for any HTTP endpoint.',
          explanation: 'Instantly isolates whether slowness is DNS lag, TCP packet loss, slow TLS handshake, or slow backend app code.',
          expectedOutput: 'DNS:0.018s TCP:0.042s TLS:0.089s TTFB:0.140s HTTP:200',
        },
        {
          command: 'sudo tcpdump -nn -i any "tcp port 443" -c 10',
          description: 'Capture 10 live TCP packets on port 443 without slow DNS reverse lookups (`-nn`).',
          explanation: 'Proves instantly whether SYN packets arrive at the interface and whether SYN-ACK or RST goes back.',
          expectedOutput: '16:20:01.102 IP 10.0.1.15.51234 > 54.239.28.85.443: Flags [S], seq 123456\n16:20:01.124 IP 54.239.28.85.443 > 10.0.1.15.51234: Flags [S.], seq 654321, ack 123457',
        },
        {
          command: 'aws ec2 create-network-insights-path --source i-0src123 --destination i-0dst456 --protocol tcp --destination-port 5432 && aws ec2 start-network-insights-analysis --network-insights-path-id nip-0123',
          description: 'Run AWS VPC Reachability Analyzer between two instances on TCP 5432.',
          explanation: 'Statically traces SG, NACL, route tables, IGW, and NAT without sending a single packet (note: ~$0.10 per analysis).',
          expectedOutput: '{ "NetworkInsightsAnalysis": { "Status": "succeeded", "NetworkPathFound": false, "Explanations": [{ "ExplanationCode": "ENI_SG_RULES_MISMATCH" }] } }',
        },
      ],
      configurationExamples: [
        {
          title: 'Sample AWS VPC Flow Log Record Breakdown',
          filename: 'vpc-flow-log-sample.txt',
          language: 'text',
          code: `# Format: version account-id interface-id srcaddr dstaddr srcport dstport protocol packets bytes start end action log-status
2 123456789012 eni-0abc123 203.0.113.45 10.0.1.15 54321 22 6 4 240 1766678400 1766678460 REJECT OK
#                                                                                                ^^^^^^
# REJECT = Dropped by Security Group or NACL! Protocol 6 = TCP, 17 = UDP, 1 = ICMP.`,
          explanation: 'Reading raw VPC Flow Logs cleanly identifies protocol (`6`=TCP), port (`22`), source IP, and exact `ACCEPT` vs `REJECT` verdict.',
        },
      ],
      commonErrors: [
        {
          error: 'Concluding a server is offline because `ping <ip>` times out',
          cause: 'ICMP is disabled by default in AWS Security Groups and Azure NSGs.',
          fix: 'Test the real application TCP port with `nc -zv <ip> <port>` or `curl -v --connect-timeout 5 http://<ip>`.',
        },
        {
          error: 'Traceroute displays `* * *` at intermediate hops',
          cause: 'Cloud routers and load balancers intentionally suppress ICMP TTL-exceeded replies for security/rate-limiting.',
          fix: 'Check whether the *final* destination responds (`nc`/`curl`) or use `mtr --tcp -P 443 <host>`.',
        },
      ],
      troubleshooting: [
        'Always verify local listening sockets FIRST (`sudo ss -tulpn`)—sometimes the app bound to `127.0.0.1:8080` instead of `0.0.0.0:8080`!',
        'Verify `openssl s_client -connect host:443 -servername host` to catch expired TLS certs or missing SNI.',
        'In Azure, run `az network watcher show-next-hop` and `az network watcher test-ip-flow` before modifying NSGs blindly.',
      ],
      securityBestPractices: [
        'Enable VPC Flow Logs (or Azure NSG Flow Logs) with `REJECT`-only or `ALL` capture on production VPCs feeding SIEM/CloudWatch anomaly alerts.',
        'Clean up packet capture `.pcap` files immediately—they can contain sensitive unencrypted headers/payloads.',
        'Restrict `tcpdump` / `CAP_NET_RAW` permissions to trusted ops engineers.',
      ],
      awsExamples: {
        title: 'AWS Reachability Analyzer + Flow Logs',
        description: 'Zero-packet static config validation paired with continuous CloudWatch/S3 ENI flow telemetry.',
        example: '`aws ec2 create-flow-logs --resource-type VPC --resource-ids vpc-0123 --traffic-type REJECT --log-destination-type cloud-watch-logs --log-group-name /vpc/flowlogs --deliver-logs-permission-arn <role-arn>`',
      },
      azureEquivalents: {
        title: 'Azure Network Watcher (IP Flow Verify & Next Hop)',
        description: 'Built-in Azure network diagnostic toolbox matching Reachability Analyzer and Flow Logs.',
        example: '`az network watcher show-next-hop -g rg-net --vm vm-app --source-ip 10.30.11.4 --dest-ip 1.1.1.1`',
      },
      interviewQuestions: [
        {
          question: 'In `tcpdump`, what is the difference between seeing repeated `[S]` packets with no reply vs receiving an `[R.]` (RST-ACK) reply?',
          answer: 'Repeated `[S]` with no reply means packets are silently DROPPED somewhere upstream (Security Group, NACL, NSG, OS DROP rule, or dead route). Receiving `[R.]` proves packets *reached* the destination host through every firewall, and the OS kernel actively rejected the connection because no process is listening on that IP:port (or bound only to `127.0.0.1`).',
        },
        {
          question: 'VPC Flow Logs show `ACCEPT` on inbound TCP 80, yet the browser still times out. What are two likely causes?',
          answer: '1) Outbound return path blocked by a stateless NACL missing ephemeral ports (`1024-65535`) or asymmetric routing table. 2) Inside the Linux EC2 instance, local firewall (`ufw`/`iptables`) is dropping port 80, or Nginx is stopped/hung.',
        },
      ],
      practicalAssignment: {
        title: 'Build a Personal Network Troubleshooting Cheat Script',
        objective: 'Create a quick-check WSL2 diagnostic script testing DNS, TCP port, HTTP timing, and traceroute.',
        steps: [
          'Write `netcheck.sh <host> <port>` calling `dig +short`, `nc -zv -w 3`, `curl` timing format, and `traceroute -m 10`.',
          'Run it against `docs.aws.amazon.com 443` and `learn.microsoft.com 443`.',
          'Save the clean annotated output in your lab notes.',
        ],
        deliverable: 'Executable `netcheck.sh` + sample diagnostic output.',
        estimatedMinutes: 15,
      },
    },
  ],
  lab: {
    id: 'day05-lab',
    dayNumber: 5,
    title: 'Build & Verify a Secure Multi-AZ Cloud Network (VPC + Routing + Diagnostics)',
    objective: 'Using Ubuntu WSL2 + AWS CLI v2, build a custom `10.50.0.0/16` multi-AZ VPC with Public, Private App, and Isolated DB subnets, separate Route Tables, Internet Gateway, S3 Gateway Endpoint (free!), layered SG chaining, and custom NACL—run local connectivity diagnostics—then cleanly delete every resource.',
    environmentNote: 'Core VPC, Subnets, IGW, Route Tables, S3 Endpoint, SGs, and NACLs cost **$0.00**. An optional sub-step demonstrates adding a NAT Gateway (`~$0.045/hr`) and immediately deleting it. Runs in Ubuntu WSL2 on Windows 10/11 (16GB RAM).',
    prerequisites: [
      'Completed Day 4 IAM + AWS CLI v2 setup (`aws sts get-caller-identity` working as non-root).',
      'Installed in WSL2: `dnsutils` (`dig`), `netcat-openbsd` (`nc`), `traceroute`, `curl`, `jq`.',
      'Active AWS Budget alert ($1–$5).',
    ],
    steps: [
      {
        stepNumber: 1,
        title: 'Install WSL2 Network Diagnostic Toolkit & Set Lab Variables',
        instruction: 'Ensure Linux network tools are installed and declare CIDR variables for our `10.50.0.0/16` VPC.',
        command: `sudo apt-get update -y && sudo apt-get install -y dnsutils netcat-openbsd traceroute jq
export AWS_REGION=us-east-1
export VPC_CIDR=10.50.0.0/16
export PUB_A_CIDR=10.50.1.0/24
export PUB_B_CIDR=10.50.2.0/24
export PRIV_APP_A_CIDR=10.50.11.0/24
export PRIV_DB_A_CIDR=10.50.21.0/24
echo "Tools ready. Target VPC=$VPC_CIDR in $AWS_REGION"`,
        expectedOutput: `Tools ready. Target VPC=10.50.0.0/16 in us-east-1`,
        explanation: 'Uses a dedicated `10.50.0.0/16` range that will not collide with AWS default `172.31.0.0/16` or common home routers (`192.168.1.0/24`).',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 2,
        title: 'Create Custom VPC with DNS Hostnames Enabled (FREE)',
        instruction: 'Create the VPC and enable both `enableDnsSupport` and `enableDnsHostnames`.',
        command: `export VPC_ID=$(aws ec2 create-vpc --cidr-block "$VPC_CIDR" --tag-specifications 'ResourceType=vpc,Tags=[{Key=Name,Value=day05-secure-vpc},{Key=Project,Value=DevOpsAcademy}]' --query "Vpc.VpcId" --output text)
aws ec2 modify-vpc-attribute --vpc-id "$VPC_ID" --enable-dns-support
aws ec2 modify-vpc-attribute --vpc-id "$VPC_ID" --enable-dns-hostnames
echo "VPC_ID=$VPC_ID"`,
        expectedOutput: `VPC_ID=vpc-0abc123def4567890`,
        explanation: 'Enabling DNS hostnames is mandatory for Private Hosted Zones, Interface VPC Endpoints, and public EC2 DNS names.',
        environment: 'AWS',
      },
      {
        stepNumber: 3,
        title: 'Create Public, Private App & Isolated DB Subnets Across AZs',
        instruction: 'Carve 4 cleanly tagged `/24` subnets (each providing 251 usable IPs).',
        command: `export SUB_PUB_A=$(aws ec2 create-subnet --vpc-id "$VPC_ID" --cidr-block "$PUB_A_CIDR" --availability-zone us-east-1a --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=day05-public-a}]' --query "Subnet.SubnetId" --output text)
export SUB_PUB_B=$(aws ec2 create-subnet --vpc-id "$VPC_ID" --cidr-block "$PUB_B_CIDR" --availability-zone us-east-1b --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=day05-public-b}]' --query "Subnet.SubnetId" --output text)
export SUB_APP_A=$(aws ec2 create-subnet --vpc-id "$VPC_ID" --cidr-block "$PRIV_APP_A_CIDR" --availability-zone us-east-1a --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=day05-private-app-a}]' --query "Subnet.SubnetId" --output text)
export SUB_DB_A=$(aws ec2 create-subnet --vpc-id "$VPC_ID" --cidr-block "$PRIV_DB_A_CIDR" --availability-zone us-east-1a --tag-specifications 'ResourceType=subnet,Tags=[{Key=Name,Value=day05-isolated-db-a}]' --query "Subnet.SubnetId" --output text)
echo "PUB_A=$SUB_PUB_A PUB_B=$SUB_PUB_B APP_A=$SUB_APP_A DB_A=$SUB_DB_A"`,
        expectedOutput: `PUB_A=subnet-01 PUB_B=subnet-02 APP_A=subnet-03 DB_A=subnet-04`,
        explanation: 'Separating subnets into Public (`1/2`), Private App (`11`), and Isolated DB (`21`) cleanly maps security boundaries to CIDR ranges.',
        environment: 'AWS',
      },
      {
        stepNumber: 4,
        title: 'Create Internet Gateway & Separate Route Tables + FREE S3 Gateway Endpoint',
        instruction: 'Attach an IGW, create dedicated Public/Private/Isolated route tables, wire `0.0.0.0/0 -> IGW` ONLY on Public, and add a FREE S3 Gateway Endpoint to Private App.',
        command: `export IGW_ID=$(aws ec2 create-internet-gateway --tag-specifications 'ResourceType=internet-gateway,Tags=[{Key=Name,Value=day05-igw}]' --query "InternetGateway.InternetGatewayId" --output text)
aws ec2 attach-internet-gateway --internet-gateway-id "$IGW_ID" --vpc-id "$VPC_ID"

export RT_PUB=$(aws ec2 create-route-table --vpc-id "$VPC_ID" --tag-specifications 'ResourceType=route-table,Tags=[{Key=Name,Value=day05-rt-public}]' --query "RouteTable.RouteTableId" --output text)
aws ec2 create-route --route-table-id "$RT_PUB" --destination-cidr-block 0.0.0.0/0 --gateway-id "$IGW_ID"
aws ec2 associate-route-table --route-table-id "$RT_PUB" --subnet-id "$SUB_PUB_A" >/dev/null
aws ec2 associate-route-table --route-table-id "$RT_PUB" --subnet-id "$SUB_PUB_B" >/dev/null

export RT_APP=$(aws ec2 create-route-table --vpc-id "$VPC_ID" --tag-specifications 'ResourceType=route-table,Tags=[{Key=Name,Value=day05-rt-private-app}]' --query "RouteTable.RouteTableId" --output text)
aws ec2 associate-route-table --route-table-id "$RT_APP" --subnet-id "$SUB_APP_A" >/dev/null

export S3_VPCE=$(aws ec2 create-vpc-endpoint --vpc-id "$VPC_ID" --service-name com.amazonaws.us-east-1.s3 --route-table-ids "$RT_APP" --query "VpcEndpoint.VpcEndpointId" --output text)

export RT_DB=$(aws ec2 create-route-table --vpc-id "$VPC_ID" --tag-specifications 'ResourceType=route-table,Tags=[{Key=Name,Value=day05-rt-isolated-db}]' --query "RouteTable.RouteTableId" --output text)
aws ec2 associate-route-table --route-table-id "$RT_DB" --subnet-id "$SUB_DB_A" >/dev/null
echo "IGW=$IGW_ID RT_PUB=$RT_PUB RT_APP=$RT_APP S3_VPCE=$S3_VPCE RT_DB=$RT_DB"`,
        expectedOutput: `IGW=igw-01 RT_PUB=rtb-01 RT_APP=rtb-02 S3_VPCE=vpce-01 RT_DB=rtb-03`,
        explanation: 'Notice `RT_APP` reaches S3 directly through AWS\'s private backbone via `S3_VPCE` at **$0.00 cost**—zero NAT data processing fees for S3 traffic! `RT_DB` remains strictly `local` only.',
        environment: 'AWS',
      },
      {
        stepNumber: 5,
        title: 'Create Chained 3-Tier Security Groups & Custom NACL',
        instruction: 'Build ALB -> App -> DB Security Group chaining plus a custom NACL demonstrating explicit Deny rule #50.',
        command: `export SG_ALB=$(aws ec2 create-security-group --group-name day05-alb-sg --description "Public HTTPS ALB" --vpc-id "$VPC_ID" --query "GroupId" --output text)
export SG_APP=$(aws ec2 create-security-group --group-name day05-app-sg --description "Private App Tier" --vpc-id "$VPC_ID" --query "GroupId" --output text)
export SG_DB=$(aws ec2 create-security-group --group-name day05-db-sg --description "Isolated DB Tier" --vpc-id "$VPC_ID" --query "GroupId" --output text)

aws ec2 authorize-security-group-ingress --group-id "$SG_ALB" --protocol tcp --port 443 --cidr 0.0.0.0/0
aws ec2 authorize-security-group-ingress --group-id "$SG_APP" --protocol tcp --port 8080 --source-group "$SG_ALB"
aws ec2 authorize-security-group-ingress --group-id "$SG_DB" --protocol tcp --port 5432 --source-group "$SG_APP"

export NACL_PUB=$(aws ec2 create-network-acl --vpc-id "$VPC_ID" --tag-specifications 'ResourceType=network-acl,Tags=[{Key=Name,Value=day05-nacl-public}]' --query "NetworkAcl.NetworkAclId" --output text)
aws ec2 create-network-acl-entry --network-acl-id "$NACL_PUB" --rule-number 50 --protocol -1 --rule-action deny --ingress --cidr-block 198.51.100.0/24
aws ec2 create-network-acl-entry --network-acl-id "$NACL_PUB" --rule-number 100 --protocol tcp --rule-action allow --ingress --cidr-block 0.0.0.0/0 --port-range From=443,To=443
aws ec2 create-network-acl-entry --network-acl-id "$NACL_PUB" --rule-number 100 --protocol tcp --rule-action allow --egress --cidr-block 0.0.0.0/0 --port-range From=1024,To=65535
echo "SG chain ready: $SG_ALB -> $SG_APP -> $SG_DB | NACL=$NACL_PUB"`,
        expectedOutput: `SG chain ready: sg-01 -> sg-02 -> sg-03 | NACL=acl-01`,
        explanation: 'Look at NACL rule `100` egress: allowing `1024-65535` is mandatory on stateless AWS NACLs so HTTPS clients receive return packets!',
        environment: 'AWS',
      },
      {
        stepNumber: 6,
        title: 'Run WSL2 DNS, TLS Timing & Routing Diagnostics',
        instruction: 'Practice the connectivity troubleshooting ladder from Ubuntu WSL2 against live public endpoints.',
        command: `echo "=== DNS ==="
dig +noall +answer docs.aws.amazon.com A
echo "=== Port Test ==="
nc -zv -w 3 docs.aws.amazon.com 443
echo "=== HTTP/TLS Timing ==="
curl -so /dev/null --connect-timeout 5 -w "DNS:%{time_namelookup}s TCP:%{time_connect}s TLS:%{time_appconnect}s TTFB:%{time_starttransfer}s HTTP:%{http_code}\\n" https://docs.aws.amazon.com`,
        expectedOutput: `=== DNS ===
docs.aws.amazon.com.    60    IN    A    18.65.229.101
=== Port Test ===
Connection to docs.aws.amazon.com 443 port [tcp/https] succeeded!
=== HTTP/TLS Timing ===
DNS:0.015s TCP:0.039s TLS:0.088s TTFB:0.132s HTTP:200`,
        explanation: 'This exact 3-command sequence eliminates 80% of real-world cloud incident ambiguity in under 5 seconds.',
        environment: 'WSL2_LOCAL',
      },
      {
        stepNumber: 7,
        title: 'Verify Zero Paid Gateways & Cleanly Delete Day 05 VPC',
        instruction: 'Confirm zero NAT Gateways/ALBs exist, then tear down every created resource in exact reverse dependency order.',
        command: `aws ec2 describe-nat-gateways --filter Name=vpc-id,Values="$VPC_ID" Name=state,Values=available,pending --query "NatGateways[].NatGatewayId" --output text
aws ec2 delete-vpc-endpoints --vpc-endpoint-ids "$S3_VPCE" >/dev/null
aws ec2 delete-network-acl --network-acl-id "$NACL_PUB"
aws ec2 delete-security-group --group-id "$SG_DB"
aws ec2 delete-security-group --group-id "$SG_APP"
aws ec2 delete-security-group --group-id "$SG_ALB"
for assoc in $(aws ec2 describe-route-tables --route-table-ids "$RT_PUB" "$RT_APP" "$RT_DB" --query "RouteTables[].Associations[?!Main].RouteTableAssociationId" --output text); do aws ec2 disassociate-route-table --association-id "$assoc"; done
aws ec2 delete-route-table --route-table-id "$RT_PUB"
aws ec2 delete-route-table --route-table-id "$RT_APP"
aws ec2 delete-route-table --route-table-id "$RT_DB"
aws ec2 detach-internet-gateway --internet-gateway-id "$IGW_ID" --vpc-id "$VPC_ID"
aws ec2 delete-internet-gateway --internet-gateway-id "$IGW_ID"
aws ec2 delete-subnet --subnet-id "$SUB_PUB_A"
aws ec2 delete-subnet --subnet-id "$SUB_PUB_B"
aws ec2 delete-subnet --subnet-id "$SUB_APP_A"
aws ec2 delete-subnet --subnet-id "$SUB_DB_A"
aws ec2 delete-vpc --vpc-id "$VPC_ID"
echo "Day 05 VPC completely removed!"`,
        expectedOutput: `Day 05 VPC completely removed!`,
        explanation: 'Teardown in exact reverse dependency order mirrors how Terraform destroys infrastructure graphs cleanly without `DependencyViolation` errors.',
        environment: 'AWS',
      },
    ],
    verificationSteps: [
      { check: 'Custom Day 05 VPC deleted', command: 'aws ec2 describe-vpcs --filters Name=tag:Name,Values=day05-secure-vpc --query "Vpcs[].VpcId" --output text', expected: '(empty output)' },
      { check: 'Zero active NAT Gateways (prevents ~$0.045/hr)', command: 'aws ec2 describe-nat-gateways --filter Name=state,Values=available,pending --query "NatGateways[].NatGatewayId" --output text', expected: '(empty output)' },
      { check: 'Zero active ALBs/NLBs (prevents ~$0.0225/hr)', command: 'aws elbv2 describe-load-balancers --query "LoadBalancers[].LoadBalancerName" --output text', expected: '(empty output)' },
    ],
    commonFailures: [
      {
        error: 'DependencyViolation when deleting SG or VPC',
        cause: 'Security Groups referenced inside another SG rule (`SG_APP` referencing `SG_ALB`) cannot be deleted while referenced, or subnets/endpoints still exist.',
        fix: 'Delete child SGs first (`SG_DB` -> `SG_APP` -> `SG_ALB`), wait a few seconds after deleting VPC endpoints, then delete route tables, IGW, subnets, and VPC.',
      },
      {
        error: 'RouteTable cannot be deleted (is still associated)',
        cause: 'Explicit subnet associations remain attached to the custom route table.',
        fix: 'Disassociate every non-main `RouteTableAssociationId` before calling `delete-route-table`.',
      },
    ],
    troubleshooting: [
      'If `nc` is missing in Ubuntu WSL2, install `netcat-openbsd` (not `netcat-traditional`).',
      'If you optionally launched a NAT Gateway to test private outbound curl, delete it FIRST, wait 60s until state is `deleted`, and release its Elastic IP immediately.',
      'Check `describe-route-tables` if a subnet appears unable to exit to the Internet.',
    ],
    checklist: [
      { id: 'd5-c1', text: 'Calculated usable IP count (251) for `/24` AWS/Azure subnets' },
      { id: 'd5-c2', text: 'Created `10.50.0.0/16` VPC with Public, Private App, and Isolated DB subnets' },
      { id: 'd5-c3', text: 'Attached FREE S3 Gateway VPC Endpoint to Private App route table' },
      { id: 'd5-c4', text: 'Chained 3-tier SGs (`ALB -> App -> DB`) with zero public DB exposure' },
      { id: 'd5-c5', text: 'Built stateless NACL with explicit Deny rule #50 and ephemeral egress `1024-65535`' },
      { id: 'd5-c6', text: 'Verified DNS, port, and TLS timing via `dig`, `nc`, `curl`' },
      { id: 'd5-c7', text: 'Teardown verified: 0 VPC leftovers, 0 NAT Gateways, 0 ALBs' },
    ],
    downloadableFiles: [
      {
        filename: 'netcheck.sh',
        language: 'bash',
        description: 'Reusable WSL2 connectivity diagnostic tool checking DNS, TCP port reachability, TLS/HTTP timings, and hops.',
        content: `#!/bin/bash
set -euo pipefail
HOST="\${1:?Usage: ./netcheck.sh <hostname> [port]}"
PORT="\${2:-443}"
echo "=== [1/4] DNS Lookup: $HOST ==="
dig +noall +answer "$HOST" A
echo "=== [2/4] TCP Reachability: $HOST:$PORT ==="
nc -zv -w 4 "$HOST" "$PORT"
echo "=== [3/4] HTTP/TLS Latency ==="
if [ "$PORT" = "443" ]; then
  curl -so /dev/null --connect-timeout 5 -w "DNS:%{time_namelookup}s TCP:%{time_connect}s TLS:%{time_appconnect}s TTFB:%{time_starttransfer}s HTTP:%{http_code}\\n" "https://\${HOST}"
else
  curl -so /dev/null --connect-timeout 5 -w "DNS:%{time_namelookup}s TCP:%{time_connect}s TTFB:%{time_starttransfer}s HTTP:%{http_code}\\n" "http://\${HOST}:\${PORT}"
fi
echo "=== [4/4] Route Trace (max 8 hops) ==="
traceroute -n -m 8 "$HOST" || true`,
      },
    ],
  },
  project: {
    title: 'Build a Secure Multi-AZ Cloud Network Architecture',
    summary: 'Design, document, script, and validate a production-grade 3-tier AWS VPC architecture (with mapped Azure VNet equivalents) featuring non-overlapping CIDRs, public/private/isolated subnets, free S3 Gateway Endpoint, chained SGs, custom NACL, Flow Logs config, and clean teardown.',
    estimatedMinutes: 80,
    deliverables: [
      'ASCII/Mermaid architecture diagram mapping Public, Private App, and Isolated DB tiers across 2 AZs.',
      'IPv4 CIDR plan table covering AWS VPC + peered Azure VNet with zero overlaps.',
      'Executable `build-vpc.sh` and `destroy-vpc.sh` scripts (cost-safe: NAT Gateway optional behind `--with-nat` flag!).',
      'Side-by-side AWS-to-Azure equivalence mapping table (VPC/VNet, IGW, NAT, SG/NACL/NSG, ALB/App GW, Flow Logs/Network Watcher).',
    ],
    repositoryStructure: `cloud-day05-secure-network/
├── README.md
├── docs/
│   ├── architecture-diagram.md
│   ├── cidr-plan.yaml
│   └── aws-azure-mapping.md
├── scripts/
│   ├── build-vpc.sh
│   ├── netcheck.sh
│   └── destroy-vpc.sh
└── evidence/
    └── cleanup-verification.txt`,
    instructions: [
      'Sketch your 2-AZ network including ALB, optional NAT Gateway, Private App tier, Isolated DB tier, and S3 Gateway Endpoint.',
      'Validate non-overlapping CIDRs across AWS (`10.50.0.0/16`) and Azure (`10.60.0.0/16`) using Python `ipaddress`.',
      'Implement `build-vpc.sh` defaulting to `$0.00` mode (no NAT Gateway/ALB unless `--with-nat` is passed with explicit cost warning prompt).',
      'Include layered firewall rules (SG chaining + custom NACL with explicit Deny + ephemeral port egress).',
      'Document how you would diagnose a broken `ALB -> App -> DB` connection using Flow Logs, Reachability Analyzer, and `tcpdump`.',
      'Verify full cleanup and commit evidence.',
    ],
    starterFiles: [
      {
        filename: 'docs/aws-azure-mapping.md',
        language: 'markdown',
        description: 'Multi-cloud networking translation reference table.',
        content: `# AWS vs Azure Networking Equivalents

| Capability | AWS | Azure |
|---|---|---|
| Isolated Network | VPC (Regional; AZ subnets) | VNet (Regional; multi-AZ subnets) |
| Private Outbound | NAT Gateway (~$0.045/hr) | Azure NAT Gateway (~$0.045/hr) |
| Instance Firewall | Security Group (Stateful, Allow-only) | NSG (Stateful, Allow+Deny, Priority) |
| Subnet Firewall | NACL (Stateless, Allow+Deny) | NSG attached to Subnet (Stateful) |
| L7 Load Balancer | ALB | Application Gateway |
| L4 Load Balancer | NLB | Azure Load Balancer |
| DNS | Route 53 | Azure DNS |
| Path Analysis | VPC Reachability Analyzer | Azure Network Watcher |`,
      },
    ],
    evaluationCriteria: [
      'Zero CIDR overlap across all AWS VPC and Azure VNet subnets.',
      'Private DB tier has strictly `local` route—no IGW or NAT route.',
      'FREE S3 Gateway Endpoint attached to Private App route table.',
      'Stateless NACL properly includes outbound ephemeral ports (`1024-65535`).',
      'Zero paid NAT Gateways or ALBs left running post-lab.',
    ],
  },
  assessment: {
    dayNumber: 5,
    passingScore: 75,
    mcqs: [
      { id: 'd5-m01', topic: 'CIDR', question: 'How many usable IPv4 addresses are available inside an AWS VPC or Azure VNet `/24` subnet?', options: ['256', '254', '251', '248'], correctIndex: 2, explanation: 'Both AWS and Azure reserve 5 IP addresses per subnet, leaving `256 - 5 = 251` usable IPs.' },
      { id: 'd5-m02', topic: 'CIDR', question: 'Which CIDR block contains 16 total IP addresses (11 usable in AWS/Azure)?', options: ['/26', '/27', '/28', '/30'], correctIndex: 2, explanation: '`2^(32-28) = 2^4 = 16` total IPs (11 usable after 5 cloud-reserved).' },
      { id: 'd5-m03', topic: 'DNS', question: 'Why should you use a Route 53 Alias record instead of a CNAME at `example.com`?', options: ['CNAMEs cannot resolve to IPv4', 'RFC 1034 forbids CNAME records at the DNS zone apex', 'Alias records disable TLS', 'CNAMEs only work on UDP port 80'], correctIndex: 1, explanation: 'Zone apex (`example.com`) already holds SOA/NS records; Alias records bypass the CNAME restriction legally.' },
      { id: 'd5-m04', topic: 'TCP/IP', question: 'Which three packets make up the TCP 3-way handshake?', options: ['GET, 200, FIN', 'SYN, SYN-ACK, ACK', 'DNS, TLS, HTTP', 'PING, PONG, RST'], correctIndex: 1, explanation: 'TCP establishes stateful sessions via `SYN -> SYN-ACK -> ACK`.' },
      { id: 'd5-m05', topic: 'VPC Routing', question: 'What defines a subnet as "Public" in an AWS VPC?', options: ['Its Name tag contains "public"', 'Its route table routes `0.0.0.0/0` to an Internet Gateway (`igw-`)', 'It uses a `/24` CIDR block', 'It has a Security Group allowing port 80'], correctIndex: 1, explanation: 'Only the subnet\'s Route Table having a default route to an IGW makes it a Public Subnet.' },
      { id: 'd5-m06', topic: 'NAT', question: 'Where MUST an AWS NAT Gateway be placed to serve Private Subnet instances?', options: ['Inside the Private Subnet itself', 'Inside a Public Subnet with an Elastic IP and IGW route', 'Inside the Isolated DB Subnet', 'Attached directly to Route 53'], correctIndex: 1, explanation: 'NAT Gateways need a Public Subnet route to the IGW to reach the Internet on behalf of private workloads.' },
      { id: 'd5-m07', topic: 'NAT Cost', question: 'Approximately how much does a single idle AWS NAT Gateway cost per hour (before per-GB data fees)?', options: ['$0.00 (Always Free)', '$0.005/hr', '$0.045/hr (~$32+/month)', '$1.20/hr'], correctIndex: 2, explanation: 'NAT Gateways cost ~$0.045/hr even with zero traffic, making immediate lab teardown critical.' },
      { id: 'd5-m08', topic: 'VPC Endpoints', question: 'Which AWS VPC feature lets Private Subnets reach Amazon S3 over AWS\'s private backbone for FREE (avoiding NAT data charges)?', options: ['Internet Gateway', 'S3 Gateway VPC Endpoint', 'VPC Peering', 'Elastic IP'], correctIndex: 1, explanation: 'Gateway VPC Endpoints for S3 and DynamoDB are completely free and eliminate NAT Gateway data processing fees.' },
      { id: 'd5-m09', topic: 'Azure VNet', question: 'How does subnet Availability Zone scoping differ in Azure VNet compared to AWS VPC?', options: ['Azure subnets span all AZs in the Region automatically', 'Azure allows only 1 subnet per VNet', 'AWS subnets span multiple Regions', 'Azure forbids private IPv4 ranges'], correctIndex: 0, explanation: 'AWS subnets are AZ-scoped; Azure subnets are Region-scoped across all AZs.' },
      { id: 'd5-m10', topic: 'Firewalls', question: 'Which firewall supports explicit DENY rules to block a single abusive IP in AWS?', options: ['Security Group', 'Network ACL (NACL)', 'Route Table', 'S3 Lifecycle Policy'], correctIndex: 1, explanation: 'AWS Security Groups are Allow-only; Network ACLs (and WAF) support explicit Deny rules.' },
      { id: 'd5-m11', topic: 'Firewalls', question: 'Because AWS NACLs are stateless, what outbound port range must usually be permitted so clients receive HTTP/HTTPS responses?', options: ['80-443', '22-25', '1024-65535 (ephemeral ports)', '53-53'], correctIndex: 2, explanation: 'Clients initiate connections from random high ephemeral ports, so stateless NACLs require explicit return rules.' },
      { id: 'd5-m12', topic: 'Azure NSG', question: 'Which statement accurately describes an Azure Network Security Group (NSG)?', options: ['Stateless and Allow-only', 'Stateful, supports Allow AND Deny with numeric priorities (lowest wins)', 'Can only attach to Load Balancers', 'Requires NAT Gateway to function'], correctIndex: 1, explanation: 'Azure NSGs combine statefulness with numbered Allow/Deny rules (100–4096) on both subnets and NICs.' },
      { id: 'd5-m13', topic: 'Load Balancing', question: 'Which AWS load balancer operates at Layer 7 supporting HTTP path-based routing (`/api/*`) and AWS WAF?', options: ['Network Load Balancer (NLB)', 'Application Load Balancer (ALB)', 'Gateway Load Balancer', 'NAT Gateway'], correctIndex: 1, explanation: 'ALB is AWS\'s Layer 7 HTTP/HTTPS/gRPC load balancer.' },
      { id: 'd5-m14', topic: 'Load Balancing', question: 'What is the closest Azure equivalent to AWS Network Load Balancer (Layer 4 TCP/UDP)?', options: ['Azure Front Door', 'Azure Load Balancer', 'Azure Application Gateway', 'Azure DNS'], correctIndex: 1, explanation: 'Azure Load Balancer handles Layer 4 TCP/UDP; Application Gateway handles Layer 7 HTTP/HTTPS.' },
      { id: 'd5-m15', topic: 'Load Balancing', question: 'An AWS ALB returns HTTP `503 Service Unavailable`. What is the most common cause?', options: ['Invalid TLS certificate', 'Zero healthy targets in the Target Group', 'DNS TTL expired', 'Route 53 outage'], correctIndex: 1, explanation: 'HTTP 503 from ALB signals no healthy registered backend instances passing health checks.' },
      { id: 'd5-m16', topic: 'Troubleshooting', question: 'In `tcpdump`, receiving an `[R.]` (RST-ACK) packet immediately after `[S]` (SYN) proves what?', options: ['Packets were dropped by a Security Group', 'Packets reached the host, but no service is listening on that port', 'DNS failed to resolve', 'The cable is unplugged'], correctIndex: 1, explanation: 'Silent timeout = firewall/routing drop; RST = firewall allowed it through, yet nothing listens on the port.' },
      { id: 'd5-m17', topic: 'Troubleshooting', question: 'What does `REJECT` inside an AWS VPC Flow Log record indicate?', options: ['Application returned HTTP 403', 'A Security Group or Network ACL dropped the traffic', 'TLS handshake failed due to bad certificate', 'S3 bucket is full'], correctIndex: 1, explanation: 'VPC Flow Logs log L3/L4 accept/reject decisions made by SGs and NACLs—never HTTP bodies or status codes.' },
      { id: 'd5-m18', topic: 'Troubleshooting', question: 'Which AWS tool statically analyzes VPC route tables, SGs, and NACLs between two endpoints without sending live packets?', options: ['AWS Inspector', 'VPC Reachability Analyzer', 'CloudTrail', 'GuardDuty'], correctIndex: 1, explanation: 'VPC Reachability Analyzer walks the configuration graph and identifies exact blocking rules/routes.' },
      { id: 'd5-m19', topic: 'Troubleshooting', question: 'Which Azure tool pinpoints the exact NSG rule allowing or denying a test packet?', options: ['Azure Advisor', 'Azure Network Watcher (IP Flow Verify)', 'Azure Bastion', 'Azure Monitor Logs only'], correctIndex: 1, explanation: 'IP Flow Verify inside Network Watcher evaluates effective Subnet + NIC NSGs and reports the winning rule.' },
      { id: 'd5-m20', topic: 'Troubleshooting', question: 'Which CLI tool shows DNS, TCP connect, TLS handshake, and TTFB timings in a single command?', options: ['ping', 'curl -w "..."', 'ssh -v', 'lsblk'], correctIndex: 1, explanation: '`curl -w` timing variables isolate latency cleanly across every connection phase.' },
    ],
    technicalQuestions: [
      { id: 'd5-t01', topic: 'CIDR', question: 'Why do AWS VPCs and Azure VNets both reserve 5 IP addresses in every subnet, and what do those 5 represent?', modelAnswer: 'In any subnet, `.0` is the network address, `.1` is the virtual router/default gateway, `.2` is reserved for cloud DNS (in AWS VPC+2; in Azure platform DNS mapping), `.3` is reserved for future use, and the highest IP (e.g., `.255` in `/24`) is the network broadcast address.', keyPoints: ['Network, router, DNS, future, broadcast', '`/24` yields 251 usable IPs'] },
      { id: 'd5-t02', topic: 'Routing', question: 'Explain longest prefix match in a VPC route table with an example.', modelAnswer: 'When multiple routes match a packet\'s destination IP, the router picks the most specific CIDR (largest prefix length). If a table has `10.0.0.0/16 -> local`, `10.0.10.0/24 -> peering`, and `0.0.0.0/0 -> igw`, traffic to `10.0.10.5` goes to peering (`/24` beats `/16` and `/0`), while `8.8.8.8` goes to `igw`.', keyPoints: ['Larger prefix length wins', 'Overrides default `0.0.0.0/0`'] },
      { id: 'd5-t03', topic: 'NAT', question: 'Compare a managed AWS NAT Gateway versus a self-managed NAT Instance.', modelAnswer: 'NAT Gateway is managed, HA within an AZ, scales automatically to 100 Gbps, requires zero OS patching, and costs ~$0.045/hr + $0.045/GB data. A NAT Instance is a small EC2 VM running iptables MASQUERADE with Source/Dest Check disabled—dramatically cheaper for sandboxes/low traffic, but requires patching, custom HA scripting, and is capped by instance bandwidth.', keyPoints: ['Cost vs operational burden', 'Source/Dest Check disabled on NAT Instance'] },
      { id: 'd5-t04', topic: 'Firewalls', question: 'Contrast AWS Security Groups, AWS NACLs, and Azure NSGs across statefulness, scope, and rule evaluation.', modelAnswer: 'AWS SGs are stateful, ENI-scoped, allow-only, union-evaluated. AWS NACLs are stateless, subnet-scoped, allow+deny, first-match ascending rule number (need ephemeral ports). Azure NSGs are stateful, attach to subnet and/or NIC, allow+deny, ascending priority 100–4096 (lowest wins).', keyPoints: ['Stateful vs Stateless', 'Union vs First-match', 'Scope difference'] },
      { id: 'd5-t05', topic: 'Load Balancing', question: 'Explain the difference between HTTP 502, 503, and 504 errors coming from an AWS ALB.', modelAnswer: '502 Bad Gateway means a registered target returned malformed HTTP or reset the connection mid-request. 503 Service Unavailable means zero healthy targets exist in the Target Group. 504 Gateway Timeout means TCP connected, but the backend failed to return headers before the ALB idle timeout (default 60s).', keyPoints: ['502 malformed/crash', '503 no healthy targets', '504 backend timeout'] },
      { id: 'd5-t06', topic: 'DNS', question: 'Trace what happens when a user runs `curl https://api.example.com` for the first time.', modelAnswer: 'OS checks local cache/`/etc/hosts` -> queries recursive DNS resolver -> root -> TLD (`.com`) -> authoritative Route 53/Azure DNS returning A/Alias IP -> client executes TCP 3-way handshake (SYN, SYN-ACK, ACK) -> TLS 1.3 handshake verifying cert & SNI -> HTTP GET sent -> HTTP response returned.', keyPoints: ['Recursive DNS chain', 'TCP 3-way handshake', 'TLS SNI + cert verification'] },
      { id: 'd5-t07', topic: 'VPC Endpoints', question: 'Why should every production AWS VPC include an S3 Gateway Endpoint?', modelAnswer: 'Without it, Private Subnet instances downloading/uploading to S3 route out through the NAT Gateway, paying $0.045/GB in NAT processing charges plus public egress path overhead. The S3 Gateway Endpoint routes directly over AWS\'s private network via a route table prefix list at $0.00.', keyPoints: ['FREE', 'Eliminates NAT data processing charges', 'Private AWS backbone'] },
      { id: 'd5-t08', topic: 'Azure Networking', question: 'How does Azure decide traffic if an NSG is attached to BOTH the Subnet AND the VM NIC?', modelAnswer: 'Traffic is evaluated independently through BOTH NSGs! Inbound packets must pass Subnet NSG first, then NIC NSG. Outbound packets must pass NIC NSG first, then Subnet NSG. A Deny in either NSG drops the packet.', keyPoints: ['Both must allow', 'Inbound: Subnet->NIC; Outbound: NIC->Subnet'] },
      { id: 'd5-t09', topic: 'Troubleshooting', question: 'Describe your 5-step layered ladder when diagnosing "App cannot connect to database".', modelAnswer: '1) DNS resolution (`dig db.internal`). 2) Route tables / Reachability Analyzer / Next Hop. 3) Cloud firewall rules (SG/NACL/NSG + Flow Logs). 4) Host checks (`ss -tulpn` listening on `0.0.0.0`, OS `ufw`, `tcpdump` SYN/SYN-ACK/RST). 5) DB auth/TLS/pg_hba/credentials.', keyPoints: ['DNS -> Routing -> Firewalls -> Host/Packet -> App auth'] },
      { id: 'd5-t10', topic: 'Security', question: 'What is `X-Forwarded-For` and why does a Layer 7 load balancer add it?', modelAnswer: 'Because ALB/Application Gateway terminates the client\'s TCP socket and opens a new backend socket, the server sees the LB\'s private IP as the source IP. The balancer injects the client\'s real IP into the `X-Forwarded-For` HTTP header so apps, logs, and rate-limiters can identify visitors accurately.', keyPoints: ['Preserves real client IP behind L7 proxy', 'Watch for spoofed leftmost header values'] },
    ],
    commandTasks: [
      { id: 'd5-cmd01', topic: 'DNS', prompt: 'Query only the short IPv4 answer for `docs.aws.amazon.com` using `dig`.', expectedCommand: 'dig +short docs.aws.amazon.com', acceptedPatterns: ['dig +short docs.aws.amazon.com', 'dig +short docs.aws.amazon.com A'], explanation: '`+short` prints clean machine-readable IP/CNAME output ideal for scripts.', hint: 'Use `dig` with the `+short` flag.' },
      { id: 'd5-cmd02', topic: 'TCP Port Check', prompt: 'Check TCP reachability to `docs.aws.amazon.com` port `443` with a 3-second timeout using netcat.', expectedCommand: 'nc -zv -w 3 docs.aws.amazon.com 443', acceptedPatterns: ['nc -zv -w 3 docs.aws.amazon.com 443', 'nc -vz -w 3 docs.aws.amazon.com 443', 'nc -z -v -w 3 docs.aws.amazon.com 443'], explanation: 'Tests the actual TCP port cleanly even when ICMP ping is blocked.', hint: 'Use `nc -zv -w 3 <host> <port>`.' },
      { id: 'd5-cmd03', topic: 'Packet Capture', prompt: 'Capture 10 TCP packets on port 443 across all interfaces without DNS reverse resolution.', expectedCommand: 'sudo tcpdump -nn -i any "tcp port 443" -c 10', acceptedPatterns: ['sudo tcpdump -nn -i any "tcp port 443" -c 10', 'sudo tcpdump -nn -i any port 443 -c 10', 'tcpdump -nn -i any port 443 -c 10'], explanation: '`-nn` skips slow DNS/port name lookups and `-c 10` exits cleanly after 10 packets.', hint: 'Use `tcpdump -nn -i any` and `-c 10`.' },
      { id: 'd5-cmd04', topic: 'NAT Cost Audit', prompt: 'List all available or pending AWS NAT Gateways in the active Region.', expectedCommand: 'aws ec2 describe-nat-gateways --filter Name=state,Values=available,pending', acceptedPatterns: ['aws ec2 describe-nat-gateways --filter Name=state,Values=available,pending', 'aws ec2 describe-nat-gateways'], explanation: 'Verifies no ~$0.045/hr NAT Gateways remain active after lab teardown.', hint: 'Use `aws ec2 describe-nat-gateways`.' },
      { id: 'd5-cmd05', topic: 'Listening Ports', prompt: 'Display all active listening TCP and UDP sockets with owning process names on Linux.', expectedCommand: 'sudo ss -tulpn', acceptedPatterns: ['sudo ss -tulpn', 'ss -tulpn'], explanation: 'Instantly checks whether your app bound to `0.0.0.0` vs `127.0.0.1` and on which exact port.', hint: 'Modern replacement for `netstat -tulpn`.' },
    ],
    troubleshootingQuestions: [
      { id: 'd5-tr01', topic: 'Private Subnet Outbound', symptom: 'EC2 instances in a Private Subnet hang on `apt-get update` even though a NAT Gateway is `available`.', question: 'List the two most common misconfigurations.', rootCause: 'Either the NAT Gateway sits inside the Private Subnet instead of a Public Subnet, or the Private Subnet Route Table lacks `0.0.0.0/0 -> nat-xxx`.', resolutionSteps: ['Confirm NAT Gateway resides in a subnet whose route table sends `0.0.0.0/0 -> igw-xxx`.', 'Confirm Private Subnet Route Table sends `0.0.0.0/0 -> nat-xxx`.', 'Check NACLs on both subnets allow return ephemeral ports `1024-65535`.'] },
      { id: 'd5-tr02', topic: 'Stateless NACL', symptom: 'After applying a strict custom NACL allowing inbound TCP/443 on a Public Subnet, HTTPS requests time out despite healthy Nginx.', question: 'Why did the site instantly break?', rootCause: 'NACLs are stateless—allowing inbound port 443 does not permit outbound return traffic to client ephemeral ports `1024-65535`.', resolutionSteps: ['Add an outbound Allow rule for TCP `1024-65535` targeting `0.0.0.0/0` (or client CIDR).', 'Verify VPC Flow Logs change from `REJECT` outbound to `ACCEPT`.'] },
      { id: 'd5-tr03', topic: 'ALB 503', symptom: 'Users receive `503 Service Unavailable` immediately after deploying a new web app behind an AWS ALB.', question: 'How do you isolate the cause in 60 seconds?', rootCause: 'Target Group has zero healthy targets—often because `/` returns a 302 redirect instead of 200 or backend SG blocks ALB.', resolutionSteps: ['Run `aws elbv2 describe-target-health` to read the exact failure reason.', 'Verify backend SG permits inbound app port strictly from ALB SG ID.', 'Point health check to a dedicated `/health` endpoint returning HTTP `200 OK`.'] },
      { id: 'd5-tr04', topic: 'Localhost Binding', symptom: 'Security Group and NACL allow port 8080, yet `curl http://<public-ip>:8080` returns `Connection refused` (`RST`).', question: 'Why is the host actively refusing a permitted port?', rootCause: 'The application bound to loopback `127.0.0.1:8080` instead of `0.0.0.0:8080`, or the service crashed.', resolutionSteps: ['SSH in and run `sudo ss -tulpn | grep 8080`.', 'If listening on `127.0.0.1:8080`, update app bind address to `0.0.0.0:8080` and restart.', 'Re-test with `nc -zv <public-ip> 8080`.'] },
      { id: 'd5-tr05', topic: 'Azure NSG', symptom: 'A VM inside an Azure VNet can reach nothing on port 443 despite a NIC NSG rule `AllowHTTPS` at priority `250`.', question: 'What is overriding the Allow rule?', rootCause: 'Either a higher-priority (lower number, e.g., `150`) Deny rule in the NIC NSG, OR a separate NSG attached at the Subnet level blocking outbound 443.', resolutionSteps: ['Run `az network watcher test-ip-flow` specifying VM, direction `Outbound`, remote port `443`.', 'Inspect the reported winning NSG name and priority number.', 'Adjust rule priority cleanly and re-test.'] },
    ],
    realWorldScenarios: [
      { id: 'd5-sc01', topic: 'NAT Cost Spike', title: '$1,400/Month Surprise NAT Gateway Data Bill', scenario: 'A data engineering team runs batch jobs inside Private Subnets downloading 30 TB/month from S3 in the same Region. Their NAT Gateway data processing fee explodes to ~$1,350/month.', question: 'How do you eliminate 95%+ of that cost in under 5 minutes with zero downtime?', modelSolution: 'Add a FREE **S3 Gateway VPC Endpoint** associated with the Private Subnet route tables (`com.amazonaws.<region>.s3`). AWS immediately inserts a more-specific managed prefix list route directing S3 traffic over AWS\'s private backbone instead of the `0.0.0.0/0` NAT Gateway route. Check CloudWatch `BytesOutToDestination` on the NAT Gateway dropping near zero immediately. Add DynamoDB Gateway Endpoint too if used.', tradeoffs: ['Zero downtime and zero cost for S3/DynamoDB Gateway Endpoints; ensure IAM endpoint policies remain aligned with bucket security requirements.'] },
      { id: 'd5-sc02', topic: 'Multi-AZ HA Design', title: 'Single NAT Gateway AZ Outage', scenario: 'A SaaS company deployed 2 Public and 2 Private App subnets across `us-east-1a` and `us-east-1b`, but placed a single NAT Gateway in `us-east-1a` to save $32/month. When `us-east-1a` suffers a brief impairment, `us-east-1b` instances also fail to reach payment APIs.', question: 'Explain the flaw and fix it permanently.', modelSolution: 'Cross-AZ dependency turned a single-AZ fault into a full-Region outage. Deploy a second NAT Gateway in `us-east-1b`\'s Public Subnet, give each Private App subnet its **own AZ-local Route Table** (`RT_PRIV_A -> NAT_A`, `RT_PRIV_B -> NAT_B`), and also eliminate unnecessary inter-AZ data transfer charges ($0.01/GB each way!).', tradeoffs: ['Adds ~$32/month per extra AZ NAT Gateway, but removes single point of failure and cuts cross-AZ transfer costs.'] },
      { id: 'd5-sc03', topic: 'Zero-Trust Peering', title: 'Connecting AWS Prod VPC & Azure Analytics VNet', scenario: 'An enterprise needs private encrypted connectivity between AWS `10.0.0.0/16` and Azure Analytics `10.0.0.0/16` without exposing databases publicly.', question: 'Identify the immediate blocker and how to architect around it.', modelSolution: 'Both networks use overlapping CIDR `10.0.0.0/16`, so direct Site-to-Site VPN or ExpressRoute/Direct Connect routing is impossible natively. Either re-IP the smaller new environment (preferred long-term, e.g., Azure to `10.40.0.0/16`), or use AWS PrivateLink / proxy SNAT appliances as a temporary bridge while planning re-IPing. Enforce least-privilege firewalls across the tunnel and use Private DNS forwarding.', tradeoffs: ['Re-IPing causes planned migration effort now, whereas NAT/proxy workarounds add operational complexity forever.'] },
    ],
    miniProject: {
      title: 'Zero-Cost Cross-Cloud Network Blueprint & Diagnostic Suite',
      prompt: 'Author a complete AWS VPC + Azure VNet network design package with non-overlapping CIDRs, chained firewall rules, flow log strategy, and reusable WSL2 diagnostic scripts.',
      requirements: [
        'Validate non-overlapping `/16` and `/24` CIDRs programmatically with Python `ipaddress`.',
        'Include separate Public, Private App, and Isolated DB route tables with S3 Gateway Endpoint.',
        'Include working `netcheck.sh` testing DNS, TCP port, HTTP/TLS timing, and traceroute.',
        'Verify zero NAT Gateways and zero ALBs remain active in AWS.',
      ],
      acceptanceCriteria: [
        'All scripts run cleanly in Ubuntu WSL2 with `bash -n` syntax validation passing.',
        'Architecture diagram clearly shows IGW, NAT, SG/NACL/NSG layers, and Flow Logs.',
        'Zero surprise AWS charges verified via CLI audit commands.',
      ],
      estimatedMinutes: 30,
    },
  },
  interviews: [
    {
      id: 'd5-i01', dayNumber: 5, category: 'Beginner', topic: 'Public vs Private Subnets',
      question: 'What makes a subnet Public versus Private inside an AWS VPC?',
      modelAnswer: 'A subnet is Public if its associated Route Table contains a default route (`0.0.0.0/0`) targeting an Internet Gateway (`igw-xxx`). It is Private if it has NO route to an IGW—either routing `0.0.0.0/0` to a NAT Gateway for outbound-only access, or containing only the `local` route (isolated subnet for databases).',
      keyTerms: ['Route Table', 'Internet Gateway', 'NAT Gateway', 'Isolated Subnet'],
      followUpQuestion: 'Does attaching a Public IP to an EC2 instance inside a Private Subnet make it reachable from the Internet?',
      followUpAnswer: 'No. Without a `0.0.0.0/0 -> igw-xxx` route in the subnet\'s Route Table, return traffic cannot reach the Internet regardless of public IP assignment.',
    },
    {
      id: 'd5-i02', dayNumber: 5, category: 'Intermediate', topic: 'SG vs NACL vs Azure NSG',
      question: 'Compare AWS Security Groups, AWS NACLs, and Azure NSGs.',
      modelAnswer: 'AWS Security Groups are stateful, ENI-level, allow-only firewalls evaluating all rules together as a union. AWS NACLs are stateless, subnet-level firewalls with numbered Allow/Deny rules (first match wins), requiring explicit ephemeral return ports (`1024-65535`). Azure NSGs are stateful, can attach to Subnets AND/OR NICs, and support numbered Allow/Deny priorities (`100–4096`, lowest number wins).',
      keyTerms: ['Stateful vs Stateless', 'Allow-only vs Deny', 'Ephemeral Ports', 'Rule Priority'],
      followUpQuestion: 'Which one should you use to immediately block a single malicious IP CIDR in AWS?',
      followUpAnswer: 'Use a VPC NACL (or AWS WAF if behind an ALB/CloudFront), inserting a Deny rule with a lower number than the Allow rule, since Security Groups cannot express explicit Denies.',
    },
    {
      id: 'd5-i03', dayNumber: 5, category: 'Advanced', topic: 'NAT Cost & VPC Endpoints',
      question: 'A company spends thousands of dollars per month on NAT Gateway data processing charges. How do you investigate and reduce it?',
      modelAnswer: 'Inspect NAT Gateway CloudWatch metrics (`BytesOutToDestination`) and VPC Flow Logs to identify top destination IPs. Most commonly, high-volume traffic is heading to S3 or DynamoDB inside the same Region. Adding FREE **Gateway VPC Endpoints** for S3 and DynamoDB routes that traffic directly over AWS\'s private backbone at zero processing cost. For services like ECR, Secrets Manager, or CloudWatch Logs, evaluate Interface VPC Endpoints (PrivateLink) if high data volume outweighs hourly ENI charges.',
      keyTerms: ['Gateway VPC Endpoint', 'Interface Endpoint', 'PrivateLink', 'BytesOutToDestination'],
      followUpQuestion: 'Does an S3 Gateway Endpoint require creating any ENI inside your subnet?',
      followUpAnswer: 'No—unlike Interface Endpoints (which place PrivateLink ENIs in subnets and charge hourly), Gateway Endpoints operate purely via a free managed prefix list entry injected into your Route Table.',
    },
    {
      id: 'd5-i04', dayNumber: 5, category: 'Scenario', topic: 'Load Balancer Selection',
      question: 'You are designing an architecture serving both a REST/WebSocket HTTPS SaaS app and a separate high-throughput TCP MQTT telemetry stream requiring static IPs. Which load balancers do you pick in AWS and Azure?',
      modelAnswer: 'Use Layer 7 (**AWS ALB** / **Azure Application Gateway**) for the REST/WebSocket HTTPS app to gain host/path routing, TLS termination (ACM/Key Vault), and WAF integration. Use Layer 4 (**AWS NLB** / **Azure Load Balancer**) for the MQTT TCP stream to handle extreme connection volume with microsecond overhead, TCP pass-through, and static Elastic/Public IPs for client firewall allow-listing.',
      keyTerms: ['Layer 7 vs Layer 4', 'ALB vs NLB', 'Static IP', 'WAF', 'Application Gateway'],
      followUpQuestion: 'Why might an NLB cross-zone setup surprise you on your AWS bill?',
      followUpAnswer: 'Cross-zone load balancing is free on ALB, whereas enabling it on NLB incurs regional inter-AZ data transfer charges unless traffic stays AZ-local.',
    },
    {
      id: 'd5-i05', dayNumber: 5, category: 'Troubleshooting', topic: 'Layered Connectivity',
      question: 'An EC2 app server in a private subnet cannot reach an RDS PostgreSQL database on port 5432. Walk through how you isolate the exact failure.',
      modelAnswer: '1) Test DNS resolution (`dig rds-endpoint`). 2) Test port TCP handshake (`nc -zv -w 3 rds-endpoint 5432`). 3) Run **VPC Reachability Analyzer** from app ENI to DB ENI to inspect SG, NACL, and Route Tables in one shot. 4) Check **VPC Flow Logs** for `REJECT` vs `ACCEPT`. 5) Confirm RDS SG permits TCP `5432` from the App SG ID (not hardcoded IP). 6) If TCP connects but DB rejects login, check credentials/TLS/`pg_hba.conf`.',
      keyTerms: ['dig', 'nc', 'Reachability Analyzer', 'Flow Logs', 'SG Chaining'],
      followUpQuestion: 'What does it mean if `tcpdump` shows `SYN` leaving the app server and `RST-ACK` immediately returning?',
      followUpAnswer: 'Network routing and firewalls permitted the packet to the host, but no process is listening on that IP:port (wrong port or service bound only to localhost/down).',
    },
    {
      id: 'd5-i06', dayNumber: 5, category: 'Command', topic: 'DNS & Timing Diagnostics',
      question: 'Which command breaks down DNS, TCP connect, TLS handshake, and TTFB timings for an HTTPS endpoint from Linux?',
      modelAnswer: '`curl -so /dev/null --connect-timeout 5 -w "DNS:%{time_namelookup}s TCP:%{time_connect}s TLS:%{time_appconnect}s TTFB:%{time_starttransfer}s HTTP:%{http_code}\\n" https://example.com`. Pair with `dig +trace example.com` if DNS phase is slow, or `sudo tcpdump -nn -i any port 443 -c 20` if TCP phase hangs.',
      keyTerms: ['curl -w', 'time_appconnect', 'dig +trace', 'tcpdump -nn'],
      followUpQuestion: 'Why pass `-nn` to `tcpdump` during an outage?',
      followUpAnswer: 'It disables reverse DNS and service-name lookups, keeping capture fast and preventing `tcpdump` from stalling or generating extra DNS noise during DNS outages.',
    },
    {
      id: 'd5-i07', dayNumber: 5, category: 'Incident', topic: 'HTTP 503 / 504 Outage',
      question: 'Production traffic behind an ALB flips to 100% HTTP `503` immediately after a rolling deployment. What do you do?',
      modelAnswer: '1) Immediately inspect Target Group health (`aws elbv2 describe-target-health`) to confirm failure code (`Target.FailedHealthChecks`, `ResponseCodeMismatch`, or `Timeout`). 2) Roll back or pause the deployment to keep healthy old targets serving. 3) Inspect container/app logs on a failing target and verify `/health` responds `200 OK` locally (`curl -i localhost:8080/health`). 4) Verify Security Group, port mapping, and memory/OOM crashes. 5) Restore full capacity and add automated canary health gating in CI/CD.',
      keyTerms: ['Target Health', 'Rollback', 'Health Check Path', 'ALB 503', 'Canary Gate'],
      followUpQuestion: 'How do you prevent this from hitting 100% of users on the next deploy?',
      followUpAnswer: 'Enforce minimum healthy percent >= 100% during rolling updates (or blue/green deployment with health verification before shifting listener weight), plus CI smoke tests hitting `/health`.',
    },
  ],
  resources: [
    { title: 'Amazon VPC User Guide', type: 'Official Docs', url: 'https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html', description: 'Complete official reference for AWS VPCs, subnets, route tables, IGW, NAT Gateways, and endpoints.', technology: 'AWS' },
    { title: 'AWS VPC Flow Logs & Reachability Analyzer', type: 'Official Docs', url: 'https://docs.aws.amazon.com/vpc/latest/reachability/what-is-reachability-analyzer.html', description: 'Official documentation for static path analysis across SGs, NACLs, and route tables.', technology: 'AWS' },
    { title: 'Elastic Load Balancing (ALB & NLB) Docs', type: 'Official Docs', url: 'https://docs.aws.amazon.com/elasticloadbalancing/latest/application/introduction.html', description: 'Deep guide on Application Load Balancer listeners, target groups, TLS, and health checks.', technology: 'AWS' },
    { title: 'Amazon Route 53 Developer Guide', type: 'Official Docs', url: 'https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/Welcome.html', description: 'Official docs covering hosted zones, Alias records, health checks, and routing policies.', technology: 'AWS' },
    { title: 'Azure Virtual Network Documentation', type: 'Official Docs', url: 'https://learn.microsoft.com/en-us/azure/virtual-network/virtual-networks-overview', description: 'Official Microsoft Learn architecture guide for Azure VNets, subnets, NSGs, and UDRs.', technology: 'Azure' },
    { title: 'Azure Network Watcher Diagnostics', type: 'Official Docs', url: 'https://learn.microsoft.com/en-us/azure/network-watcher/network-watcher-overview', description: 'Official guide to IP Flow Verify, Next Hop, Connection Troubleshoot, and NSG Flow Logs.', technology: 'Azure' },
  ],
};
