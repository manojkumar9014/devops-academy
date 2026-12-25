import { useRef, useState } from 'react';
import { CheckCircle2, Download, Laptop, Settings, Upload } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { CodeBlock } from '../components/CodeBlock';

interface SettingsBackupPageProps {
  dailyGoalMinutes: number;
  onProgressChanged: () => void;
}

export function SettingsBackupPage({
  dailyGoalMinutes,
  onProgressChanged,
}: SettingsBackupPageProps) {
  const [goal, setGoal] = useState(dailyGoalMinutes || 240);
  const [statusMsg, setStatusMsg] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSaveGoal = async () => {
    await apiFetch('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ key: 'daily_goal_minutes', value: String(goal) }),
    });
    setStatusMsg('Daily study goal saved to SQLite.');
    onProgressChanged();
  };

  const handleExport = async () => {
    const res = await fetch('/api/export');
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `devops-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Backup JSON downloaded.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await apiFetch('/api/import', {
        method: 'POST',
        body: JSON.stringify(parsed),
      });
      setStatusMsg('Backup imported successfully! All progress restored.');
      onProgressChanged();
    } catch (err: any) {
      setStatusMsg(`Import failed: ${err.message}`);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-6 space-y-2">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Settings className="w-5 h-5 text-cyan-500" />
          Backup, Settings &amp; Windows + WSL2 Setup Guide
        </h1>
        <p className="text-xs text-secondary">
          Export or restore your entire SQLite learning history anytime, and follow the local Windows 10/11 + VS Code setup guide below.
        </p>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-500 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {statusMsg}
        </div>
      )}

      {/* Backup & Restore */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold">Progress Backup &amp; Restore</h2>
          <p className="text-xs text-secondary">
            Download a JSON snapshot of all 15-day progress, quiz scores, lab checklists, study sessions, notes, bookmarks, and interview attempts.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={handleExport}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" /> Export Backup JSON
            </button>
            <button
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg surface-elevated hover:border-cyan-500/40 text-xs font-semibold"
            >
              <Upload className="w-4 h-4" /> Import Backup JSON
            </button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </div>
        </div>

        <div className="surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold">Daily Study Goal</h2>
          <p className="text-xs text-secondary">
            Default bootcamp target is 240 minutes (4 hours/day × 15 days = 60 hours).
          </p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              min={30}
              max={600}
              value={goal}
              onChange={(e) => setGoal(Number(e.target.value))}
              className="w-28 px-3 py-2 rounded-lg surface-elevated font-mono text-xs outline-none"
            />
            <span className="text-xs text-muted">minutes / day</span>
            <button
              onClick={handleSaveGoal}
              className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
            >
              Save
            </button>
          </div>
        </div>
      </div>

      {/* Windows + Ubuntu WSL2 + VS Code Setup */}
      <div className="surface rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold flex items-center gap-2">
          <Laptop className="w-5 h-5 text-cyan-500" />
          Run DevOps Academy Locally on Windows 10/11 + VS Code + WSL2
        </h2>
        <CodeBlock
          language="bash"
          filename="wsl2-setup.sh"
          code={`# 1. In Windows PowerShell (Admin), install Ubuntu WSL2 (skip if already installed)
wsl --install -d Ubuntu-22.04

# 2. Tune RAM for 16 GB Windows laptop: create C:\\Users\\<You>\\.wslconfig
# [wsl2]
# memory=8GB
# processors=4
# swap=4GB

# 3. Inside Ubuntu WSL2, open the project in VS Code
cd devops-academy
code .

# 4. Install dependencies and start full-stack app (Frontend + Express + SQLite)
npm run install:all
npm run build
npm start

# Open in browser: http://localhost:3001
# (Or run development hot-reload mode with: npm run dev)`}
        />
      </div>
    </div>
  );
}
