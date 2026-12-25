import { useEffect, useState } from 'react';
import { Check, Copy, Search, Wrench } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface CheatSheetsPageProps {
  initialSheetId?: string;
}

export function CheatSheetsPage({ initialSheetId }: CheatSheetsPageProps) {
  const [sheets, setSheets] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>(initialSheetId || 'linux');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    apiFetch('/api/cheatsheets').then((res) => {
      setSheets(res.cheatSheets);
      if (initialSheetId) setSelectedId(initialSheetId);
    });
  }, [initialSheetId]);

  const active = sheets.find((s) => s.id === selectedId) || sheets[0];
  const filteredItems = (active?.items || []).filter(
    (item: any) =>
      !query.trim() ||
      item.command.toLowerCase().includes(query.toLowerCase()) ||
      item.description.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  );

  const copy = async (text: string, key: string) => {
    await navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Wrench className="w-5 h-5 text-cyan-500" />
            DevOps Command Cheat Sheets
          </h1>
          <p className="text-xs text-secondary mt-1">
            Fast command references for Linux, Git, AWS CLI, Azure CLI, Docker, Kubernetes, Terraform, and Ansible.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter commands..."
            className="w-full pl-9 pr-3 py-2 rounded-lg surface-elevated text-xs outline-none"
          />
        </div>
      </div>

      {/* Sheet selector tabs */}
      <div className="flex flex-wrap gap-2">
        {sheets.map((s) => (
          <button
            key={s.id}
            onClick={() => setSelectedId(s.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
              s.id === active?.id
                ? 'bg-cyan-600 text-white border-transparent'
                : 'surface text-secondary hover:border-cyan-500/40'
            }`}
          >
            {s.technology}
          </button>
        ))}
      </div>

      {active && (
        <div className="surface rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-subtle">
            <h2 className="text-base font-bold">{active.title}</h2>
            <p className="text-xs text-secondary mt-0.5">{active.summary}</p>
          </div>
          <div className="divide-y divide-[var(--border-color)]">
            {filteredItems.map((item: any, idx: number) => {
              const key = `${active.id}-${idx}`;
              return (
                <div key={key} className="p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <span className="text-[10px] font-mono uppercase text-cyan-600 dark:text-cyan-400">
                      {item.category}
                    </span>
                    <div className="font-mono text-sm font-semibold break-all">{item.command}</div>
                    <div className="text-xs text-secondary">{item.description}</div>
                    <div className="font-mono text-[11px] text-muted bg-black/5 dark:bg-black/30 px-2.5 py-1.5 rounded-md inline-block max-w-full overflow-x-auto">
                      $ {item.example}
                    </div>
                  </div>
                  <button
                    onClick={() => copy(item.example, key)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg surface-elevated hover:border-cyan-500/40 text-xs font-medium shrink-0 self-start lg:self-center"
                  >
                    {copiedKey === key ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copy Example
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
