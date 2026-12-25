import { useEffect, useState } from 'react';
import { ExternalLink, Globe, ShieldAlert } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function ResourcesPage() {
  const [groups, setGroups] = useState<any[]>([]);

  useEffect(() => {
    apiFetch('/api/resources').then((res) => setGroups(res.groups));
  }, []);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-5 space-y-2">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Globe className="w-5 h-5 text-cyan-500" />
          Verified Official Resources &amp; Cloud Cost Control
        </h1>
        <p className="text-xs text-secondary">
          Curated official documentation, tutorials, and lab guides for every technology in the 15-day curriculum. No invented URLs.
        </p>
      </div>

      {/* AWS & Azure Cost Control Guide */}
      <section className="rounded-2xl p-5 bg-amber-500/8 border border-amber-500/30 space-y-3 text-xs">
        <div className="flex items-center gap-2 font-bold text-sm text-amber-600 dark:text-amber-400">
          <ShieldAlert className="w-4 h-4" /> AWS &amp; Azure Cost Safety Checklist (Read Before Cloud Labs)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-secondary">
          <ul className="list-disc pl-5 space-y-1">
            <li><strong className="text-current">Prefer local WSL2 labs first</strong> for Linux, Git, Docker, Compose, kind/minikube, Jenkins, Ansible, Trivy, Prometheus &amp; Grafana (₹0 / \$0).</li>
            <li><strong className="text-current">AWS Billing Alarm:</strong> Create a Zero-Spend / \$5 budget in AWS Budgets before launching EC2 or VPC resources.</li>
            <li><strong className="text-current">Avoid surprise AWS charges:</strong> Delete NAT Gateways (~\$0.045/hr), unused Elastic IPs, ALBs, and EKS clusters (\$0.10/hr control plane) immediately after testing.</li>
          </ul>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong className="text-current">Azure Resource Group Rule:</strong> Put EVERY Azure lab resource inside a single group like `rg-devops-lab`, then run `az group delete -n rg-devops-lab --yes --no-wait` when done.</li>
            <li><strong className="text-current">Deallocate VMs:</strong> Stopping a VM inside Ubuntu OS still bills compute. Always use `az vm deallocate` or AWS Stop/Terminate.</li>
            <li><strong className="text-current">Terraform safety:</strong> Always review `terraform plan` output before `apply`, and run `terraform destroy` at the end of the session.</li>
          </ul>
        </div>
      </section>

      <div className="space-y-5">
        {groups.map((g) => (
          <section key={g.dayNumber} className="surface rounded-2xl p-5 space-y-3">
            <h2 className="text-sm font-bold">
              <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                Day {String(g.dayNumber).padStart(2, '0')}
              </span>
              {g.dayTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {g.resources.map((r: any, idx: number) => (
                <a
                  key={idx}
                  href={r.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-3.5 rounded-xl surface-elevated hover:border-cyan-500/40 transition-colors flex items-start justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="font-mono text-[10px] text-cyan-600 dark:text-cyan-400 uppercase">
                      {r.type} · {r.technology}
                    </div>
                    <div className="font-semibold text-sm mt-0.5">{r.title}</div>
                    <p className="text-secondary mt-0.5">{r.description}</p>
                  </div>
                  <ExternalLink className="w-4 h-4 text-muted shrink-0 mt-1" />
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
