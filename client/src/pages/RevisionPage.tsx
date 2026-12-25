import { ArrowRight, RotateCcw, ShieldAlert } from 'lucide-react';
import { getStatusStyles } from '../lib/api';

interface RevisionPageProps {
  dashboard: any;
  onNavigate: (route: string) => void;
}

export function RevisionPage({ dashboard, onNavigate }: RevisionPageProps) {
  if (!dashboard) return null;

  const pendingAssessmentDays = dashboard.days.filter(
    (d: any) => d.status !== 'ASSESSMENT PASSED' && d.status !== 'COMPLETED'
  );
  const weakSkills = [...dashboard.skillsProgress].sort((a, b) => a.percent - b.percent).slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-6 space-y-2">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <RotateCcw className="w-5 h-5 text-cyan-500" />
          Focused Revision Mode
        </h1>
        <p className="text-xs text-secondary">
          Quickly target weak quiz topics, lowest-mastery skills, and days awaiting assessment pass before attempting the Final Exam.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" /> Weakest Topics From Quizzes
          </h2>
          {dashboard.weakTopics.length === 0 ? (
            <p className="text-xs text-muted">
              Complete any daily assessment to automatically generate targeted weak-topic drills.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {dashboard.weakTopics.map((wt: any) => (
                <span key={wt.topic} className="px-3 py-1 rounded-lg bg-amber-500/12 border border-amber-500/30 text-amber-500 text-xs font-medium">
                  {wt.topic} · missed {wt.count}x
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="surface rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-bold">Priority Skills to Strengthen</h2>
          <div className="space-y-2.5">
            {weakSkills.map((sk: any) => (
              <div key={sk.skill} className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span className="font-medium">{sk.skill}</span>
                  <span className="font-mono text-muted">{sk.percent}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div className="h-full bg-amber-500" style={{ width: `${sk.percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="surface rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-bold">Days Pending Assessment Pass ({pendingAssessmentDays.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {pendingAssessmentDays.map((d: any) => (
            <button
              key={d.dayNumber}
              onClick={() => onNavigate(`day:${d.dayNumber}:assessment`)}
              className="p-4 rounded-xl surface-elevated hover:border-cyan-500/40 text-left space-y-2 transition-colors"
            >
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono text-cyan-600 dark:text-cyan-400">
                  DAY {String(d.dayNumber).padStart(2, '0')}
                </span>
                <span className={`px-1.5 py-0.5 rounded border text-[9px] font-mono ${getStatusStyles(d.status)}`}>
                  {d.status}
                </span>
              </div>
              <div className="text-xs font-semibold">{d.title}</div>
              <div className="text-[11px] text-cyan-600 dark:text-cyan-400 flex items-center gap-1">
                Review &amp; Take Quiz <ArrowRight className="w-3 h-3" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
