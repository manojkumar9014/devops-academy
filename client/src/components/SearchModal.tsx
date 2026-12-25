import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

interface SearchResult {
  type: string;
  title: string;
  subtitle: string;
  dayNumber?: number;
  route: string;
}

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

export function SearchModal({ open, onClose, onNavigate }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [open]);

  useEffect(() => {
    if (!open || query.trim().length < 2) {
      setResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await apiFetch<{ results: SearchResult[] }>(
          `/api/search?q=${encodeURIComponent(query.trim())}`
        );
        setResults(res.results);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-2xl surface rounded-2xl shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-subtle">
          <Search className="w-4 h-4 text-muted shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all 15 days: lessons, commands, Docker, Terraform, IAM, NSG..."
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-muted"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-muted hover:text-current"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {loading && (
            <div className="p-6 text-center text-sm text-muted">Searching curriculum...</div>
          )}
          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <div className="p-6 text-center text-sm text-muted">
              No results found for "{query}". Try terms like "chmod", "VPC", "Kubernetes", or "Jenkins".
            </div>
          )}
          {!loading && query.trim().length < 2 && (
            <div className="p-6 text-sm text-muted space-y-2">
              <div className="font-medium text-current">Quick search ideas</div>
              <div className="flex flex-wrap gap-2">
                {['chmod', 'WSL2', 'Azure DevOps', 'EC2', 'VPC', 'Dockerfile', 'Ingress', 'Jenkinsfile', 'Terraform', 'Ansible', 'Prometheus'].map(
                  (term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="px-2.5 py-1 rounded-md surface-elevated text-xs hover:border-cyan-500/40"
                    >
                      {term}
                    </button>
                  )
                )}
              </div>
            </div>
          )}
          {results.map((r, i) => (
            <button
              key={`${r.type}-${r.title}-${i}`}
              onClick={() => {
                onNavigate(r.route);
                onClose();
              }}
              className="w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-left hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-cyan-500/12 text-cyan-700 dark:text-cyan-400 shrink-0">
                    {r.type}
                  </span>
                  <span className="text-sm font-medium truncate">{r.title}</span>
                </div>
                <div className="text-xs text-muted truncate mt-0.5">{r.subtitle}</div>
              </div>
              <ArrowRight className="w-4 h-4 text-muted shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
