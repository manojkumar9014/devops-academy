import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
} from 'lucide-react';
import { apiFetch } from '../lib/api';

const CATEGORIES = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
  'Scenario',
  'Troubleshooting',
  'Command',
  'Incident',
];

interface InterviewsPageProps {
  initialDay?: number;
}

export function InterviewsPage({ initialDay }: InterviewsPageProps) {
  const [questions, setQuestions] = useState<any[]>([]);
  const [dayFilter, setDayFilter] = useState<number>(initialDay || 0);
  const [catFilter, setCatFilter] = useState<string>('All');
  const [mode, setMode] = useState<'bank' | 'mock'>('bank');
  const [mockIdx, setMockIdx] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [evaluation, setEvaluation] = useState<any>(null);
  const [evaluating, setEvaluating] = useState(false);

  const loadQuestions = async () => {
    const params = new URLSearchParams();
    if (dayFilter > 0) params.set('day', String(dayFilter));
    if (catFilter !== 'All') params.set('category', catFilter);
    const res = await apiFetch(`/api/interviews?${params.toString()}`);
    setQuestions(res.questions);
    setMockIdx(0);
    setEvaluation(null);
    setUserAnswer('');
  };

  useEffect(() => {
    loadQuestions();
  }, [dayFilter, catFilter]);

  const currentMockQ = questions[mockIdx];

  const handleEvaluate = async () => {
    if (!currentMockQ || !userAnswer.trim()) return;
    setEvaluating(true);
    try {
      const res = await apiFetch('/api/interviews/evaluate', {
        method: 'POST',
        body: JSON.stringify({ questionId: currentMockQ.id, answer: userAnswer }),
      });
      setEvaluation(res);
    } finally {
      setEvaluating(false);
    }
  };

  const nextMockQuestion = () => {
    setMockIdx((i) => (i + 1) % Math.max(1, questions.length));
    setUserAnswer('');
    setEvaluation(null);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Header & Mode Switch */}
      <div className="surface rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-500" />
            DevOps Interview Preparation Center
          </h1>
          <p className="text-xs text-secondary mt-1">
            {questions.length} curated questions spanning Beginner, Intermediate, Advanced, Scenario, Troubleshooting, Command, and Production Incidents.
          </p>
        </div>
        <div className="flex items-center gap-1.5 p-1 rounded-xl surface-elevated self-start">
          <button
            onClick={() => setMode('bank')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              mode === 'bank' ? 'bg-cyan-600 text-white' : 'text-secondary hover:text-current'
            }`}
          >
            Question Bank
          </button>
          <button
            onClick={() => setMode('mock')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
              mode === 'mock' ? 'bg-cyan-600 text-white' : 'text-secondary hover:text-current'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Interactive Mock Interview
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={dayFilter}
          onChange={(e) => setDayFilter(Number(e.target.value))}
          className="px-3 py-1.5 rounded-lg surface text-xs outline-none"
        >
          <option value={0}>All 15 Days</option>
          {Array.from({ length: 15 }, (_, i) => i + 1).map((d) => (
            <option key={d} value={d}>
              Day {d}
            </option>
          ))}
        </select>
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setCatFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              catFilter === cat
                ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40'
                : 'surface text-secondary hover:border-cyan-500/30'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Interactive Mock Interview Mode */}
      {mode === 'mock' && currentMockQ && (
        <div className="surface rounded-2xl p-6 space-y-5">
          <div className="flex items-center justify-between text-xs text-muted">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 font-mono uppercase text-[10px]">
                {currentMockQ.category}
              </span>
              <span>Day {currentMockQ.dayNumber} · {currentMockQ.topic}</span>
            </div>
            <span className="font-mono">
              Question {mockIdx + 1} / {questions.length}
            </span>
          </div>

          <h2 className="text-lg font-bold leading-snug">{currentMockQ.question}</h2>

          <textarea
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            rows={5}
            placeholder="Type your interview answer as if speaking to a Senior DevOps Hiring Manager. Explain internals, commands, and trade-offs..."
            className="w-full p-4 rounded-xl surface-elevated text-sm outline-none focus:ring-1 focus:ring-cyan-500"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={handleEvaluate}
              disabled={evaluating || !userAnswer.trim()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-semibold"
            >
              <Send className="w-3.5 h-3.5" />
              {evaluating ? 'Evaluating...' : 'Evaluate My Answer'}
            </button>
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setUserAnswer('');
                  setEvaluation(null);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-lg surface-elevated text-xs"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retry
              </button>
              <button
                onClick={nextMockQuestion}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-lg surface-elevated hover:border-cyan-500/40 text-xs font-medium"
              >
                Next Question <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {evaluation && (
            <div className="pt-4 border-t border-subtle space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-4 rounded-xl surface-elevated">
                <div>
                  <div className="text-xs font-mono text-muted">EVALUATION SCORE</div>
                  <div className={`text-3xl font-bold font-mono ${evaluation.score >= 75 ? 'text-emerald-500' : evaluation.score >= 50 ? 'text-amber-500' : 'text-rose-500'}`}>
                    {evaluation.score} / 100
                  </div>
                </div>
                <p className="text-xs text-secondary max-w-lg">{evaluation.feedback}</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
                  <div className="font-semibold text-emerald-500 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Key Terms Covered ({evaluation.matchedTerms.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {evaluation.matchedTerms.map((t: string) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400">
                        {t}
                      </span>
                    ))}
                    {evaluation.matchedTerms.length === 0 && <span className="text-muted">None detected yet</span>}
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1.5">
                  <div className="font-semibold text-amber-500">
                    Missing Concepts to Mention ({evaluation.missingTerms.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {evaluation.missingTerms.map((t: string) => (
                      <span key={t} className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-400">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 rounded-xl surface-elevated space-y-2 text-xs">
                <div className="font-semibold text-current">Model Answer</div>
                <p className="text-secondary leading-relaxed">{evaluation.modelAnswer}</p>
                <div className="pt-2 border-t border-subtle">
                  <div className="font-semibold text-cyan-600 dark:text-cyan-400">
                    Interviewer Follow-up: {evaluation.followUpQuestion}
                  </div>
                  <p className="text-secondary mt-1">{evaluation.followUpAnswer}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state */}
      {questions.length === 0 && (
        <div className="surface rounded-2xl p-8 text-center text-sm text-muted">
          No interview questions matched your filter. Try selecting &ldquo;All 15 Days&rdquo; and &ldquo;All&rdquo; categories.
        </div>
      )}

      {/* Question Bank List */}
      {mode === 'bank' && questions.length > 0 && (
        <div className="space-y-3">
          {questions.map((q) => (
            <div key={q.id} className="surface rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-cyan-500/12 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] uppercase">
                  {q.category}
                </span>
                <span className="font-mono text-muted">Day {q.dayNumber}</span>
                <span className="text-muted">· {q.topic}</span>
              </div>
              <div className="text-sm font-semibold">{q.question}</div>
              <p className="text-secondary leading-relaxed">{q.modelAnswer}</p>
              <div className="p-3 rounded-lg surface-elevated space-y-1">
                <div className="font-semibold">Follow-up: {q.followUpQuestion}</div>
                <div className="text-secondary">{q.followUpAnswer}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
