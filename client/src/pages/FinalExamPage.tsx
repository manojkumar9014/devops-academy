import { useEffect, useState } from 'react';
import { Award, CheckCircle2, XCircle } from 'lucide-react';
import { apiFetch } from '../lib/api';

export function FinalExamPage({ onProgressChanged }: { onProgressChanged: () => void }) {
  const [exam, setExam] = useState<any>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<any>(null);
  const [submitting, setSubmitting] = useState(false);

  const load = async () => {
    const res = await apiFetch('/api/quizzes/final-exam');
    setExam(res);
  };

  useEffect(() => {
    load();
  }, []);

  if (!exam) {
    return <div className="p-8 text-center text-sm text-muted">Loading 45-question certification exam...</div>;
  }

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/quizzes/final-exam/submit', {
        method: 'POST',
        body: JSON.stringify({ answers }),
      });
      setResult(res);
      await load();
      onProgressChanged();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setSubmitting(false);
    }
  };

  const resMap = new Map<string, any>((result?.results || []).map((r: any) => [r.id, r]));

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      <div className="surface rounded-2xl p-6 space-y-2">
        <div className="text-xs font-mono uppercase text-cyan-600 dark:text-cyan-400">
          Certification-Style Capstone Assessment
        </div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award className="w-6 h-6 text-amber-500" />
          DevOps Academy Final Exam ({exam.totalQuestions} Questions)
        </h1>
        <p className="text-sm text-secondary">
          Covers 3 questions from every single day (Days 1–15): Linux, Git, Azure, AWS, Networking, Docker, Kubernetes, Jenkins, Azure Pipelines, GitHub Actions, Terraform, Ansible, DevSecOps, and Monitoring. Passing threshold: <strong>{exam.passingScore}%</strong>.
        </p>
        {exam.history?.length > 0 && (
          <div className="text-xs font-mono text-muted pt-1">
            Best previous attempt:{' '}
            <span className="text-cyan-500 font-semibold">
              {Math.max(...exam.history.map((h: any) => h.totalScore))}%
            </span>{' '}
            ({exam.history.length} total attempt{exam.history.length > 1 ? 's' : ''})
          </div>
        )}
      </div>

      {result && (
        <div
          className={`rounded-2xl p-6 border ${
            result.passed
              ? 'bg-emerald-500/10 border-emerald-500/30'
              : 'bg-amber-500/10 border-amber-500/30'
          } space-y-3`}
        >
          <div className="text-xs font-mono uppercase font-semibold">
            {result.passed ? 'CERTIFICATION EXAM PASSED' : 'KEEP STUDYING — RETRY RECOMMENDED'}
          </div>
          <div className="text-3xl font-bold font-mono">
            {result.totalScore}% ({result.correctCount}/{result.totalQuestions})
          </div>
          {result.weakTopics?.length > 0 && (
            <div className="text-xs space-y-1">
              <div className="font-semibold">Topics to Revise:</div>
              <div className="flex flex-wrap gap-1.5">
                {result.weakTopics.map((t: string) => (
                  <span key={t} className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-500">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="space-y-4">
        {exam.questions.map((q: any, idx: number) => {
          const graded = resMap.get(q.id);
          return (
            <div key={q.id} className="surface rounded-xl p-4 space-y-3">
              <div className="flex items-start justify-between gap-2 text-sm font-medium">
                <span>
                  <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                    {idx + 1}.
                  </span>
                  {q.question}
                </span>
                <span className="px-2 py-0.5 rounded surface-elevated font-mono text-[10px] text-muted shrink-0">
                  D{q.dayNumber} · {q.topic}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {q.options.map((opt: string, oi: number) => {
                  const selected = answers[q.id] === oi;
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
                      onClick={() => setAnswers((p) => ({ ...p, [q.id]: oi }))}
                      className={`text-left px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${cls}`}
                    >
                      <span className="font-mono font-semibold">{String.fromCharCode(65 + oi)}.</span>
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
                  <span className="text-secondary">{graded.explanation}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-4 flex items-center justify-between surface rounded-xl px-4 py-3 shadow-lg">
        <span className="text-xs font-mono text-muted">
          Answered: {Object.keys(answers).length} / {exam.totalQuestions}
        </span>
        <button
          onClick={handleSubmit}
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold"
        >
          {submitting ? 'Grading...' : 'Submit Final Certification Exam'}
        </button>
      </div>
    </div>
  );
}
