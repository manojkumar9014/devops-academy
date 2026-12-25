import {
  ArrowRight,
  Award,
  BookCheck,
  CheckCircle2,
  Clock,
  FolderGit2,
  Layers,
  PlayCircle,
  ShieldAlert,
  Target,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatMinutes, getCostBadge, getStatusStyles } from '../lib/api';

interface DashboardProps {
  data: any;
  onNavigate: (route: string) => void;
}

export function DashboardPage({ data, onNavigate }: DashboardProps) {
  if (!data) {
    return (
      <div className="p-8 text-center text-muted text-sm">Loading real-time progress from SQLite...</div>
    );
  }

  const currentDay = data.currentDay;
  const quizChartData = data.days.map((d: any) => ({
    day: `D${d.dayNumber}`,
    score: d.bestQuizScore ?? 0,
    lessonsPct: d.lessonsTotal ? Math.round((d.lessonsDone / d.lessonsTotal) * 100) : 0,
  }));

  const dailyGoalPct = Math.min(
    100,
    Math.round((data.todayStudyMinutes / Math.max(1, data.dailyGoalMinutes)) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Welcome / Continue Learning Banner */}
      <section className="surface rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="text-xs font-mono uppercase tracking-wider text-cyan-600 dark:text-cyan-400">
            AWS + Azure DevOps Masterclass · 15 Days · 60 Hours
          </div>
          <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">
            Welcome back, Engineer.
          </h1>
          <p className="text-sm text-secondary leading-relaxed">
            Currently on <strong className="text-current">Day {currentDay.dayNumber}: {currentDay.title}</strong>.
            All progress, lab checklists, quiz scores, notes, and study sessions persist locally in SQLite.
            Built for Windows 10/11 + Ubuntu WSL2 + VS Code (16 GB RAM).
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              onClick={() => onNavigate(`day:${currentDay.dayNumber}:overview`)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-sm font-semibold transition-colors"
            >
              <PlayCircle className="w-4 h-4" />
              Continue Day {currentDay.dayNumber}
            </button>
            <button
              onClick={() => onNavigate('terminal')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl surface-elevated hover:border-cyan-500/40 text-sm font-medium transition-colors"
            >
              Open Practice Terminal
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => onNavigate('interviews')}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl surface-elevated hover:border-cyan-500/40 text-sm font-medium transition-colors"
            >
              Mock Interview
            </button>
          </div>
        </div>

        {/* Overall ring summary */}
        <div className="flex items-center gap-5 shrink-0 p-4 rounded-xl surface-elevated">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="currentColor"
                strokeWidth="9"
                className="text-slate-200 dark:text-slate-800"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                fill="none"
                stroke="#06b6d4"
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                strokeDashoffset={`${2 * Math.PI * 42 * (1 - data.overallProgress / 100)}`}
                className="transition-all duration-700"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-bold font-mono">{data.overallProgress}%</span>
              <span className="text-[10px] text-muted">OVERALL</span>
            </div>
          </div>
          <div className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Days Completed</span>
              <span className="font-mono font-semibold">{data.completedDays} / 15</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Assessments Passed</span>
              <span className="font-mono font-semibold">{data.assessmentPassedDays} / 15</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Projects Done</span>
              <span className="font-mono font-semibold">{data.completedProjects} / 15</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Total Study Time</span>
              <span className="font-mono font-semibold">{formatMinutes(data.totalStudyMinutes)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="surface rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Completed Lessons</span>
            <BookCheck className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {data.completedLessons}
            <span className="text-sm text-muted font-normal"> / {data.totalLessons}</span>
          </div>
          <div className="text-xs text-secondary">{data.pendingLessons} lessons remaining</div>
        </div>

        <div className="surface rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Daily Study Time</span>
            <Clock className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {formatMinutes(data.todayStudyMinutes)}
            <span className="text-sm text-muted font-normal"> / 4h</span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${dailyGoalPct}%` }} />
          </div>
        </div>

        <div className="surface rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Quiz Performance</span>
            <Award className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {data.avgQuizScore}%
            <span className="text-sm text-muted font-normal"> avg</span>
          </div>
          <div className="text-xs text-secondary">
            {data.assessmentPassedDays} of 15 assessments passed
          </div>
        </div>

        <div className="surface rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span>Practical Assignments</span>
            <CheckCircle2 className="w-4 h-4 text-sky-500" />
          </div>
          <div className="text-2xl font-bold font-mono">
            {data.completedAssignments}
            <span className="text-sm text-muted font-normal"> / {data.totalAssignments}</span>
          </div>
          <div className="text-xs text-secondary">
            {data.completedLabItems}/{data.totalLabItems} lab checks verified
          </div>
        </div>
      </section>

      {/* Charts + Daily Schedule */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold">Lesson & Quiz Progress Across All 15 Days</h2>
              <p className="text-xs text-muted">Actual database-tracked lesson completion % vs best quiz score</p>
            </div>
            <TrendingUp className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quizChartData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#11161d',
                    border: '1px solid #232c38',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#e6edf3',
                  }}
                />
                <Bar dataKey="lessonsPct" name="Lessons %" fill="#06b6d4" radius={[4, 4, 0, 0]} />
                <Bar dataKey="score" name="Best Quiz %" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Standard 4-Hour Daily Study Rhythm + Weekly Log */}
        <div className="surface rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold">Daily 4-Hour Study Blueprint</h2>
              <Target className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="space-y-2.5 text-xs">
              {[
                { time: '00:00 – 01:30', block: 'Core Concepts & Lessons', desc: 'Read deep-dive explanations, architecture & AWS/Azure parity' },
                { time: '01:30 – 02:45', block: 'Hands-on Lab (WSL2)', desc: 'Execute commands, verify outputs & complete lab checklist' },
                { time: '02:45 – 03:30', block: 'Practical Project', desc: 'Build the daily repo deliverable & write notes' },
                { time: '03:30 – 04:00', block: 'Quiz & Mock Interview', desc: 'Complete 20 MCQs, command tasks & review weak topics' },
              ].map((s) => (
                <div key={s.time} className="p-2.5 rounded-lg surface-elevated">
                  <div className="flex items-center justify-between font-medium">
                    <span>{s.block}</span>
                    <span className="font-mono text-[11px] text-cyan-600 dark:text-cyan-400">{s.time}</span>
                  </div>
                  <div className="text-muted mt-0.5">{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-subtle">
            <div className="text-xs font-medium mb-2">Last 7 Days Study Activity (minutes)</div>
            <div className="h-[90px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.weeklyStudy}>
                  <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#11161d',
                      border: '1px solid #232c38',
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="minutes" fill="#22d3ee" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </section>

      {/* 13 Skills Progress + Upcoming Projects + Weak Topics */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 surface rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-semibold">Core DevOps Skills Progress (13 Tracks)</h2>
              <p className="text-xs text-muted">Weighted by completed lessons and verified quiz performance</p>
            </div>
            <Layers className="w-4 h-4 text-cyan-500" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
            {data.skillsProgress.map((sp: any) => (
              <div key={sp.skill} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium">{sp.skill}</span>
                  <span className="font-mono text-muted">{sp.percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-cyan-500 transition-all duration-500"
                    style={{ width: `${sp.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Upcoming Projects</h2>
              <FolderGit2 className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="space-y-2">
              {data.upcomingProjects.map((p: any) => {
                const badge = getCostBadge(p.costLevel);
                return (
                  <button
                    key={p.dayNumber}
                    onClick={() => onNavigate(`day:${p.dayNumber}:project`)}
                    className="w-full text-left p-3 rounded-lg surface-elevated hover:border-cyan-500/40 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono text-cyan-600 dark:text-cyan-400">
                        DAY {String(p.dayNumber).padStart(2, '0')}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded border text-[9px] font-mono ${badge.className}`}>
                        {badge.label.split(' /')[0]}
                      </span>
                    </div>
                    <div className="text-xs font-medium mt-1">{p.title}</div>
                  </button>
                );
              })}
              {data.upcomingProjects.length === 0 && (
                <div className="text-xs text-emerald-500">All 15 practical projects completed!</div>
              )}
            </div>
          </div>

          <div className="surface rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Weak Topics to Revise</h2>
              <ShieldAlert className="w-4 h-4 text-amber-500" />
            </div>
            {data.weakTopics.length === 0 ? (
              <p className="text-xs text-muted">
                Take daily assessments to automatically surface weak topics and personalized revision suggestions here.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {data.weakTopics.map((wt: any) => (
                  <span
                    key={wt.topic}
                    className="px-2.5 py-1 rounded-md text-xs bg-amber-500/12 text-amber-600 dark:text-amber-400 border border-amber-500/25"
                  >
                    {wt.topic} ({wt.count})
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Complete 15-Day Training Matrix */}
      <section className="surface rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-subtle flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">15-Day Intensive Training Roadmap</h2>
            <p className="text-xs text-muted">Click any day to open full lessons, WSL2 labs, project, and assessment</p>
          </div>
          <span className="text-xs font-mono text-muted">60 hrs total</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="surface-elevated border-b border-subtle text-[11px] uppercase tracking-wider text-muted">
              <tr>
                <th className="py-3 px-3">Day</th>
                <th className="py-3 px-3">Module & Skills</th>
                <th className="hidden xl:table-cell py-3 px-3">Phase</th>
                <th className="py-3 px-3">Lessons</th>
                <th className="py-3 px-3">Lab</th>
                <th className="py-3 px-3">Quiz</th>
                <th className="py-3 px-3">Cost</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-color)]">
              {data.days.map((d: any) => {
                const cost = getCostBadge(d.costLevel);
                return (
                  <tr
                    key={d.dayNumber}
                    className="hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors cursor-pointer"
                    onClick={() => onNavigate(`day:${d.dayNumber}:overview`)}
                  >
                    <td className="py-3 px-3 font-mono font-semibold text-cyan-600 dark:text-cyan-400">
                      {String(d.dayNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-3 max-w-[260px]">
                      <div className="font-semibold text-[13px] truncate">{d.title}</div>
                      <div className="text-muted mt-0.5 truncate">{d.skills.join(' · ')}</div>
                    </td>
                    <td className="hidden xl:table-cell py-3 px-3 text-secondary whitespace-nowrap">{d.phase}</td>
                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {d.lessonsDone}/{d.lessonsTotal}
                    </td>
                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {d.labDone}/{d.labTotal}
                    </td>
                    <td className="py-3 px-3 font-mono whitespace-nowrap">
                      {d.bestQuizScore !== null ? `${d.bestQuizScore}/100` : '—'}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${cost.className}`}>
                        {d.costLevel.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <span className={`px-1.5 py-0.5 rounded border text-[10px] font-mono ${getStatusStyles(d.status)}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 text-cyan-600 dark:text-cyan-400 font-medium">
                        Open <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
