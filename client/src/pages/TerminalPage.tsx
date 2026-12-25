import { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, FolderTree, RotateCcw, Terminal as TermIcon } from 'lucide-react';
import {
  createInitialTerminalState,
  executeSimulatedCommand,
  type TerminalState,
} from '../lib/terminalEngine';

interface Entry {
  prompt: string;
  cmd: string;
  output: string;
}

const MISSIONS = [
  { id: 'm1', title: 'Inspect lab folder with permissions', hint: 'ls -la lab' },
  { id: 'm2', title: 'Filter ERROR lines in app.log', hint: 'grep -i ERROR lab/app.log' },
  { id: 'm3', title: 'Change directory into lab & check pwd', hint: 'cd lab && (then pwd)' },
  { id: 'm4', title: 'Initialize Git repo & stage files', hint: 'git init' },
  { id: 'm5', title: 'Check simulated disk & memory usage', hint: 'free -h' },
];

export function TerminalPage() {
  const [termState, setTermState] = useState<TerminalState>(() => createInitialTerminalState());
  const [entries, setEntries] = useState<Entry[]>([
    {
      prompt: '',
      cmd: '',
      output:
        'DevOps Academy Safe Linux & Git Sandbox (SIMULATED)\n' +
        'Type "help" for available commands. Nothing executed here touches your real Ubuntu WSL2 machine.\n',
    },
  ]);
  const [input, setInput] = useState('');
  const [histIdx, setHistIdx] = useState<number>(-1);
  const [completedMissions, setCompletedMissions] = useState<string[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries]);

  const currentPrompt = `${termState.user}@${termState.host}:${termState.cwd.replace('/home/devops', '~')}$`;

  const runCommand = (rawCmd: string) => {
    const cmd = rawCmd.trim();
    const res = executeSimulatedCommand(cmd, termState);
    if (res.clear) {
      setEntries([]);
    } else {
      setEntries((prev) => [...prev, { prompt: currentPrompt, cmd, output: res.output }]);
    }
    setTermState(res.state);
    setInput('');
    setHistIdx(-1);

    // Track guided mission completion
    const low = cmd.toLowerCase();
    const newlyDone: string[] = [];
    if (low.startsWith('ls -la') || low.startsWith('ls -l')) newlyDone.push('m1');
    if (low.startsWith('grep') && low.includes('error')) newlyDone.push('m2');
    if (low === 'pwd' && termState.cwd.includes('/lab')) newlyDone.push('m3');
    if (low.startsWith('git init')) newlyDone.push('m4');
    if (low.startsWith('free') || low.startsWith('df')) newlyDone.push('m5');
    if (newlyDone.length) {
      setCompletedMissions((prev) => Array.from(new Set([...prev, ...newlyDone])));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      runCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (termState.history.length === 0) return;
      const nextIdx = histIdx === -1 ? termState.history.length - 1 : Math.max(0, histIdx - 1);
      setHistIdx(nextIdx);
      setInput(termState.history[nextIdx]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histIdx === -1) return;
      const nextIdx = histIdx + 1;
      if (nextIdx >= termState.history.length) {
        setHistIdx(-1);
        setInput('');
      } else {
        setHistIdx(nextIdx);
        setInput(termState.history[nextIdx]);
      }
    }
  };

  const resetSandbox = () => {
    setTermState(createInitialTerminalState());
    setEntries([
      {
        prompt: '',
        cmd: '',
        output: 'Sandbox reset to clean Ubuntu WSL2 state. Type "help" to list commands.\n',
      },
    ]);
  };

  const fsPaths = Object.keys(termState.fs).sort();

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-5">
      {/* Clear sandbox disclaimer */}
      <div className="rounded-xl p-4 bg-cyan-500/10 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5">
          <AlertCircle className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
          <div>
            <strong className="text-current">SIMULATED EXECUTION ENVIRONMENT:</strong>{' '}
            <span className="text-secondary">
              Commands run safely inside an in-browser virtual Ubuntu WSL2 filesystem — NOT on your real Windows/Ubuntu machine.
              Use real WSL2 + VS Code terminal for Docker, Kubernetes, Terraform, AWS CLI, and Azure CLI labs.
            </span>
          </div>
        </div>
        <button
          onClick={resetSandbox}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg surface-elevated hover:border-cyan-500/40 font-medium shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Sandbox
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Main Terminal Screen */}
        <div className="lg:col-span-3 code-surface rounded-2xl overflow-hidden flex flex-col h-[540px]">
          <div className="px-4 py-2.5 border-b border-white/10 bg-white/[0.03] flex items-center justify-between text-xs">
            <div className="flex items-center gap-2 font-mono text-slate-300">
              <TermIcon className="w-4 h-4 text-emerald-400" />
              <span>{termState.user}@{termState.host} (SIMULATED SANDBOX)</span>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <span>branch: {termState.git.initialized ? termState.git.branch : 'none'}</span>
              <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">SAFE</span>
            </div>
          </div>

          <div
            className="flex-1 overflow-y-auto p-4 font-mono text-[13px] leading-relaxed space-y-2 cursor-text"
            onClick={() => inputRef.current?.focus()}
          >
            {entries.map((entry, idx) => (
              <div key={idx} className="space-y-0.5">
                {entry.prompt && (
                  <div>
                    <span className="text-emerald-400 font-semibold">{entry.prompt}</span>{' '}
                    <span className="text-slate-100">{entry.cmd}</span>
                  </div>
                )}
                {entry.output && (
                  <pre className="whitespace-pre-wrap text-slate-300 m-0 font-mono">
                    {entry.output}
                  </pre>
                )}
              </div>
            ))}
            <div className="flex items-center gap-2">
              <span className="text-emerald-400 font-semibold shrink-0">{currentPrompt}</span>
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoFocus
                spellCheck={false}
                placeholder="Type a Linux or Git command (e.g. help, ls -la lab, git init)..."
                className="flex-1 bg-transparent outline-none text-slate-100 font-mono placeholder:text-slate-600"
              />
            </div>
            <div ref={bottomRef} />
          </div>

          {/* Quick command chips */}
          <div className="px-3 py-2 border-t border-white/10 bg-white/[0.02] flex flex-wrap gap-1.5">
            {['help', 'ls -la lab', 'cat lab/README.md', 'grep -i error lab/app.log', 'chmod 700 lab/deploy.sh', 'git init', 'git add .', 'git status', 'df -h', 'ss -tulpn'].map(
              (c) => (
                <button
                  key={c}
                  onClick={() => runCommand(c)}
                  className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-[11px] font-mono text-cyan-300 transition-colors"
                >
                  {c}
                </button>
              )
            )}
          </div>
        </div>

        {/* Guided Missions + Virtual FS Inspector */}
        <div className="space-y-4">
          <div className="surface rounded-2xl p-4 space-y-3">
            <h2 className="text-sm font-bold">Practice Challenges ({completedMissions.length}/{MISSIONS.length})</h2>
            <div className="space-y-2 text-xs">
              {MISSIONS.map((m) => {
                const done = completedMissions.includes(m.id);
                return (
                  <div key={m.id} className="p-2.5 rounded-lg surface-elevated space-y-1">
                    <div className="flex items-start gap-2">
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${done ? 'text-emerald-500' : 'text-slate-400/50'}`}
                      />
                      <span className={done ? 'line-through text-muted' : 'font-medium'}>
                        {m.title}
                      </span>
                    </div>
                    <div className="pl-6 font-mono text-[11px] text-cyan-600 dark:text-cyan-400">
                      Try: {m.hint}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="surface rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold flex items-center gap-1.5">
              <FolderTree className="w-4 h-4 text-cyan-500" /> Virtual Filesystem
            </h2>
            <div className="max-h-[200px] overflow-y-auto space-y-1 font-mono text-[11px] text-secondary">
              {fsPaths.map((p) => (
                <div key={p} className="flex items-center justify-between gap-2">
                  <span className="truncate">{p}</span>
                  <span className="text-muted shrink-0">{termState.fs[p].mode}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
