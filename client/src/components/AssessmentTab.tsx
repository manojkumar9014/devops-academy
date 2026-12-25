import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Terminal,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../lib/api';
import type { DayAssessment } from '@shared/types';

interface AssessmentTabProps {
  dayNumber: number;
  assessment: DayAssessment;
  miniProjectCompleted: boolean;
  quizAttempts: any[];
  onRefresh: () => void;
}

export function AssessmentTab({
  dayNumber,
  assessment,
  miniProjectCompleted,
  quizAttempts,
  onRefresh,
}: AssessmentTabProps) {
  const [mcqAnswers, setMcqAnswers] = useState<Record<string, number>>({});
  const [commandAnswers, setCommandAnswers] = useState<Record<string, string>>({});
  const [techChecked, setTechChecked] = useState<string[]>([]);
  const [trblChecked, setTrblChecked] = useState<string[]>([]);
  const [scenChecked, setScenChecked] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const toggleItem = (list: string[], setList: (v: string[]) => void, id: string) => {
    setList(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const toggleReveal = (id: string) => {
    setRevealed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch(`/api/quizzes/${dayNumber}/submit`, {
        method: 'POST',
        body: JSON.stringify({
          mcqAnswers,
          commandAnswers,
          techChecked,
          troubleshootingChecked: trblChecked,
          scenarioChecked: scenChecked,
        }),
      });
      setResult(res);
      onRefresh();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleMiniProject = async () => {
    await apiFetch('/api/progress/project', {
      method: 'POST',
      body: JSON.stringify({ dayNumber, miniProjectCompleted: !miniProjectCompleted }),
    });
    onRefresh();
  };

  const mcqResultMap = new Map<string, any>(
    (result?.mcqResults || []).map((r: any) => [r.id, r])
  );
  const cmdResultMap = new Map<string, any>(
    (result?.commandResults || []).map((r: any) => [r.id, r])
  );

  return (
    <div className="space-y-8">
      {/* Assessment Banner & Attempt History */}
      <div className="surface rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Award className="w-5 h-5 text-cyan-500" />
            Day {dayNumber} Mastery Assessment (100 Points)
          </h2>
          <p className="text-xs text-secondary mt-1">
            20 MCQs (50 pts) + 5 Command Tasks (25 pts) + Self-assessed 10 Technical, 5 Troubleshooting &amp; 3 Scenarios (25 pts). Passing score: <strong>{assessment.passingScore || 70}/100</strong>.
          </p>
        </div>
        <div className="text-xs text-muted font-mono">
          Attempts: {quizAttempts.length}
          {quizAttempts[0] && (
            <span className="ml-3 text-cyan-600 dark:text-cyan-400">
              Latest: {quizAttempts[0].totalScore}/100 ({quizAttempts[0].passed ? 'PASSED' : 'RETRY'})
            </span>
          )}
        </div>
      </div>

      {/* Graded Result Summary */}
      {result && (
        <div
          className={`rounded-2xl p-6 border ${
            result.passed
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          } space-y-4`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider font-semibold">
                {result.passed ? 'ASSESSMENT PASSED' : 'NEEDS REVISION'}
              </div>
              <div className="text-3xl font-bold font-mono mt-1">
                {result.totalScore} / 100
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center text-xs">
              <div className="p-2.5 rounded-lg surface">
                <div className="text-muted">MCQs</div>
                <div className="font-mono font-bold text-sm">{result.mcqScore}/50</div>
                <div className="text-[10px] text-muted">{result.mcqCorrectCount}/{result.mcqTotal} right</div>
              </div>
              <div className="p-2.5 rounded-lg surface">
                <div className="text-muted">Commands</div>
                <div className="font-mono font-bold text-sm">{result.commandScore}/25</div>
                <div className="text-[10px] text-muted">{result.cmdCorrectCount}/{result.cmdTotal} right</div>
              </div>
              <div className="p-2.5 rounded-lg surface">
                <div className="text-muted">Self-Review</div>
                <div className="font-mono font-bold text-sm">{result.selfAssessedScore}/25</div>
                <div className="text-[10px] text-muted">Tech/Trbl/Scen</div>
              </div>
            </div>
          </div>

          {result.weakTopics?.length > 0 && (
            <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
              <div className="text-xs font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-500" /> Weak Topics &amp; Revision Recommendations
              </div>
              <ul className="text-xs space-y-1 text-secondary list-disc pl-5">
                {result.recommendations.map((rec: string, i: number) => (
                  <li key={i}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Section 1: 20 MCQs */}
      <section className="space-y-4">
        <h3 className="text-base font-bold">
          Part 1: Multiple-Choice Questions ({assessment.mcqs.length} questions · 50 pts)
        </h3>
        <div className="space-y-4">
          {assessment.mcqs.map((q, idx) => {
            const graded = mcqResultMap.get(q.id);
            return (
              <div key={q.id} className="surface rounded-xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-sm font-medium">
                    <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                      Q{idx + 1}.
                    </span>
                    {q.question}
                  </div>
                  <span className="px-2 py-0.5 rounded surface-elevated text-[10px] font-mono text-muted shrink-0">
                    {q.topic}
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {q.options.map((opt, oi) => {
                    const selected = mcqAnswers[q.id] === oi;
                    let cls = 'surface-elevated hover:border-cyan-500/40';
                    if (graded) {
                      if (oi === graded.correctIndex) {
                        cls = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-700 dark:text-emerald-300';
                      } else if (selected && !graded.correct) {
                        cls = 'bg-rose-500/15 border-rose-500/50 text-rose-700 dark:text-rose-300';
                      }
                    } else if (selected) {
                      cls = 'bg-cyan-500/15 border-cyan-500/50 text-cyan-700 dark:text-cyan-300';
                    }
                    return (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => setMcqAnswers((p) => ({ ...p, [q.id]: oi }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors flex items-start gap-2 ${cls}`}
                      >
                        <span className="font-mono font-semibold shrink-0">
                          {String.fromCharCode(65 + oi)}.
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
                {graded && (
                  <div className="text-xs p-3 rounded-lg surface-elevated flex items-start gap-2">
                    {graded.correct ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold">
                        {graded.correct ? 'Correct! ' : `Incorrect (Answer: ${String.fromCharCode(65 + graded.correctIndex)}). `}
                      </span>
                      <span className="text-secondary">{graded.explanation}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 2: 5 Command-Based Tasks */}
      <section className="space-y-4">
        <h3 className="text-base font-bold flex items-center gap-2">
          <Terminal className="w-4 h-4 text-cyan-500" />
          Part 2: Command-Based Tasks ({assessment.commandTasks.length} tasks · 25 pts)
        </h3>
        <div className="space-y-3">
          {assessment.commandTasks.map((task, idx) => {
            const graded = cmdResultMap.get(task.id);
            return (
              <div key={task.id} className="surface rounded-xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2 text-sm font-medium">
                  <span>
                    <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                      C{idx + 1}.
                    </span>
                    {task.prompt}
                  </span>
                  <span className="px-2 py-0.5 rounded surface-elevated text-[10px] font-mono text-muted shrink-0">
                    {task.topic}
                  </span>
                </div>
                <input
                  value={commandAnswers[task.id] || ''}
                  onChange={(e) =>
                    setCommandAnswers((p) => ({ ...p, [task.id]: e.target.value }))
                  }
                  placeholder="Type the exact command..."
                  className="w-full px-3.5 py-2.5 rounded-lg code-surface font-mono text-xs outline-none focus:ring-1 focus:ring-cyan-500"
                />
                <div className="flex items-center justify-between text-[11px] text-muted">
                  <button
                    type="button"
                    onClick={() => toggleReveal(`hint-${task.id}`)}
                    className="inline-flex items-center gap-1 hover:text-cyan-400"
                  >
                    <HelpCircle className="w-3.5 h-3.5" />
                    {revealed[`hint-${task.id}`] ? task.hint : 'Show hint'}
                  </button>
                </div>
                {graded && (
                  <div className="text-xs p-3 rounded-lg surface-elevated space-y-1">
                    <div className={graded.correct ? 'text-emerald-500 font-semibold' : 'text-rose-500 font-semibold'}>
                      {graded.correct ? 'Matched!' : 'Not matched — compare with expected command:'}
                    </div>
                    <div className="font-mono text-cyan-600 dark:text-cyan-400">
                      {graded.expectedCommand}
                    </div>
                    <div className="text-secondary">{graded.explanation}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: 10 Technical Questions */}
      <section className="space-y-3">
        <h3 className="text-base font-bold">
          Part 3: Technical Questions ({assessment.technicalQuestions.length} · Self-Assessed)
        </h3>
        <div className="space-y-2.5">
          {assessment.technicalQuestions.map((tq, idx) => {
            const isOpen = revealed[tq.id];
            const checked = techChecked.includes(tq.id);
            return (
              <div key={tq.id} className="surface rounded-xl overflow-hidden">
                <div className="p-4 flex items-start justify-between gap-3">
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(techChecked, setTechChecked, tq.id)}
                      className="mt-1 accent-cyan-500"
                    />
                    <span className="text-sm font-medium">
                      <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                        T{idx + 1}.
                      </span>
                      {tq.question}
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleReveal(tq.id)}
                    className="text-xs text-cyan-600 dark:text-cyan-400 flex items-center gap-1 shrink-0"
                  >
                    {isOpen ? 'Hide' : 'Model Answer'}
                    {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-subtle surface-elevated text-xs space-y-2">
                    <p className="text-secondary leading-relaxed">{tq.modelAnswer}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {tq.keyPoints.map((kp, i) => (
                        <span key={i} className="px-2 py-0.5 rounded bg-cyan-500/12 text-cyan-700 dark:text-cyan-300">
                          {kp}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: 5 Troubleshooting Questions */}
      <section className="space-y-3">
        <h3 className="text-base font-bold">
          Part 4: Troubleshooting Questions ({assessment.troubleshootingQuestions.length} · Self-Assessed)
        </h3>
        <div className="space-y-2.5">
          {assessment.troubleshootingQuestions.map((tr, idx) => {
            const isOpen = revealed[tr.id];
            const checked = trblChecked.includes(tr.id);
            return (
              <div key={tr.id} className="surface rounded-xl overflow-hidden">
                <div className="p-4 flex items-start justify-between gap-3">
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(trblChecked, setTrblChecked, tr.id)}
                      className="mt-1 accent-cyan-500"
                    />
                    <div className="text-sm">
                      <div className="font-mono text-xs text-amber-500 mb-1">
                        Symptom: {tr.symptom}
                      </div>
                      <div className="font-medium">
                        <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                          D{idx + 1}.
                        </span>
                        {tr.question}
                      </div>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleReveal(tr.id)}
                    className="text-xs text-cyan-600 dark:text-cyan-400 shrink-0"
                  >
                    {isOpen ? 'Hide' : 'Solution'}
                  </button>
                </div>
                {isOpen && (
                  <div className="px-4 pb-4 pt-2 border-t border-subtle surface-elevated text-xs space-y-2">
                    <div>
                      <strong className="text-current">Root Cause:</strong>{' '}
                      <span className="text-secondary">{tr.rootCause}</span>
                    </div>
                    <ol className="list-decimal pl-5 space-y-1 text-secondary">
                      {tr.resolutionSteps.map((st, i) => (
                        <li key={i}>{st}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 5: 3 Real-World Scenarios */}
      <section className="space-y-3">
        <h3 className="text-base font-bold">
          Part 5: Real-World Scenarios ({assessment.realWorldScenarios.length} · Self-Assessed)
        </h3>
        <div className="space-y-3">
          {assessment.realWorldScenarios.map((sc, idx) => {
            const isOpen = revealed[sc.id];
            const checked = scenChecked.includes(sc.id);
            return (
              <div key={sc.id} className="surface rounded-xl p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <label className="flex items-start gap-2.5 cursor-pointer flex-1">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleItem(scenChecked, setScenChecked, sc.id)}
                      className="mt-1 accent-cyan-500"
                    />
                    <div className="space-y-1">
                      <div className="text-sm font-semibold">
                        S{idx + 1}. {sc.title}
                      </div>
                      <p className="text-xs text-secondary">{sc.scenario}</p>
                      <p className="text-xs font-medium text-cyan-600 dark:text-cyan-400">
                        {sc.question}
                      </p>
                    </div>
                  </label>
                  <button
                    type="button"
                    onClick={() => toggleReveal(sc.id)}
                    className="text-xs text-cyan-600 dark:text-cyan-400 shrink-0"
                  >
                    {isOpen ? 'Hide' : 'Model Design'}
                  </button>
                </div>
                {isOpen && (
                  <div className="p-3 rounded-lg surface-elevated text-xs space-y-2">
                    <p className="text-secondary leading-relaxed">{sc.modelSolution}</p>
                    <div>
                      <strong className="text-current">Trade-offs:</strong>
                      <ul className="list-disc pl-5 mt-1 text-secondary space-y-0.5">
                        {sc.tradeoffs.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 6: 1 Practical Mini-Project */}
      <section className="surface rounded-2xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="text-[11px] font-mono uppercase text-cyan-600 dark:text-cyan-400">
              Practical Mini-Project · ~{assessment.miniProject.estimatedMinutes} min
            </div>
            <h3 className="text-base font-bold mt-0.5">{assessment.miniProject.title}</h3>
          </div>
          <button
            type="button"
            onClick={handleToggleMiniProject}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              miniProjectCompleted
                ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                : 'surface-elevated hover:border-cyan-500/40'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            {miniProjectCompleted ? 'Mini-Project Completed' : 'Mark Mini-Project Done'}
          </button>
        </div>
        <p className="text-xs text-secondary leading-relaxed">{assessment.miniProject.prompt}</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1 text-xs">
          <div>
            <div className="font-semibold mb-1.5">Requirements</div>
            <ul className="list-disc pl-5 space-y-1 text-secondary">
              {assessment.miniProject.requirements.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div>
            <div className="font-semibold mb-1.5">Acceptance Criteria</div>
            <ul className="list-disc pl-5 space-y-1 text-secondary">
              {assessment.miniProject.acceptanceCriteria.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Submit Assessment Bar */}
      <div className="sticky bottom-4 flex justify-end">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submitting}
          className="px-6 py-3 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-60 text-white text-sm font-semibold shadow-lg transition-colors"
        >
          {submitting ? 'Grading & Saving...' : `Submit Day ${dayNumber} Assessment (Grade /100)`}
        </button>
      </div>
    </div>
  );
}
