import { useEffect, useState } from 'react';
import { Code2, Search } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { CodeBlock } from '../components/CodeBlock';

export function SnippetsPage() {
  const [snippets, setSnippets] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [langFilter, setLangFilter] = useState('All');

  useEffect(() => {
    apiFetch('/api/snippets').then((res) => setSnippets(res.snippets));
  }, []);

  const languages = ['All', ...Array.from(new Set(snippets.map((s) => s.language)))];
  const filtered = snippets.filter((s) => {
    const matchLang = langFilter === 'All' || s.language === langFilter;
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.filename.toLowerCase().includes(q) ||
      s.code.toLowerCase().includes(q) ||
      s.dayTitle.toLowerCase().includes(q);
    return matchLang && matchQ;
  });

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Code2 className="w-5 h-5 text-cyan-500" />
            Production Code Snippets Library ({filtered.length})
          </h1>
          <p className="text-xs text-secondary mt-1">
            All Dockerfiles, Kubernetes YAML, Terraform HCL, Jenkinsfiles, Azure Pipelines, GitHub Actions, Ansible playbooks, and Bash scripts across Days 1–15.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-muted absolute left-3 top-2.5" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search configs & scripts..."
            className="w-full pl-9 pr-3 py-2 rounded-lg surface-elevated text-xs outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {languages.map((lang) => (
          <button
            key={lang}
            onClick={() => setLangFilter(lang)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono border ${
              langFilter === lang
                ? 'bg-cyan-600 text-white border-transparent'
                : 'surface text-secondary hover:border-cyan-500/40'
            }`}
          >
            {lang}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filtered.map((s) => (
          <div key={s.id} className="surface rounded-2xl p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="font-semibold text-sm">{s.title}</div>
              <span className="font-mono text-muted">
                Day {s.dayNumber} · {s.lessonTitle}
              </span>
            </div>
            <CodeBlock
              code={s.code}
              language={s.language}
              filename={s.filename}
              downloadable
              maxHeight="360px"
            />
            <p className="text-xs text-secondary">{s.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
