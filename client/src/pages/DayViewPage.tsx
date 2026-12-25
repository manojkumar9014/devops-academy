import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cloud,
  Download,
  ExternalLink,
  FlaskConical,
  FolderGit2,
  MessageSquare,
  Plus,
  Shield,
  Terminal,
  Wrench,
} from 'lucide-react';
import { apiFetch, downloadTextFile, getCostBadge, getStatusStyles } from '../lib/api';
import { CodeBlock } from '../components/CodeBlock';
import { AssessmentTab } from '../components/AssessmentTab';
import type { DayCurriculum, LessonContent } from '@shared/types';

interface DayViewPageProps {
  dayNumber: number;
  initialTab?: string;
  initialLessonId?: string;
  onNavigate: (route: string) => void;
  onProgressChanged: () => void;
}

export function DayViewPage({
  dayNumber,
  initialTab = 'overview',
  initialLessonId,
  onNavigate,
  onProgressChanged,
}: DayViewPageProps) {
  const [payload, setPayload] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState(initialTab);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(initialLessonId || null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [showNoteForm, setShowNoteForm] = useState(false);

  const loadDay = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch(`/api/days/${dayNumber}`);
      setPayload(data);
      if (initialLessonId && data.day.lessons.some((l: LessonContent) => l.id === initialLessonId)) {
        setSelectedLessonId(initialLessonId);
      } else if (!selectedLessonId || !data.day.lessons.some((l: LessonContent) => l.id === selectedLessonId)) {
        setSelectedLessonId(data.day.lessons[0]?.id || null);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to load day curriculum');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDay();
    setActiveTab(initialTab || 'overview');
  }, [dayNumber, initialTab, initialLessonId]);

  if (error) {
    return (
      <div className="max-w-xl mx-auto p-10 text-center space-y-3">
        <div className="text-sm font-semibold text-rose-500">Could not load Day {dayNumber}</div>
        <div className="text-xs text-muted">{error}</div>
        <button
          onClick={loadDay}
          className="px-4 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold"
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading || !payload) {
    return (
      <div className="p-10 text-center text-sm text-muted">
        Loading Day {dayNumber} full curriculum...
      </div>
    );
  }

  const day: DayCurriculum = payload.day;
  const progress = payload.progress;
  const cost = getCostBadge(day.costWarning.level);
  const activeLesson: LessonContent | undefined =
    day.lessons.find((l) => l.id === selectedLessonId) || day.lessons[0];

  const lessonBookmarked = (lessonId: string) =>
    payload.bookmarks?.some((b: any) => b.item_type === 'lesson' && b.item_id === lessonId);

  const handleToggleLesson = async (lessonId: string, completed: boolean) => {
    await apiFetch('/api/progress/lesson', {
      method: 'POST',
      body: JSON.stringify({ lessonId, completed }),
    });
    await loadDay();
    onProgressChanged();
  };

  const handleToggleAssignment = async (lessonId: string, assignmentCompleted: boolean) => {
    await apiFetch('/api/progress/lesson', {
      method: 'POST',
      body: JSON.stringify({ lessonId, assignmentCompleted }),
    });
    await loadDay();
    onProgressChanged();
  };

  const handleToggleBookmark = async (lesson: LessonContent) => {
    await apiFetch('/api/bookmarks/toggle', {
      method: 'POST',
      body: JSON.stringify({
        itemType: 'lesson',
        itemId: lesson.id,
        dayNumber: day.dayNumber,
        title: `Day ${day.dayNumber}: ${lesson.title}`,
      }),
    });
    await loadDay();
    onProgressChanged();
  };

  const handleToggleLabCheck = async (itemId: string, completed: boolean) => {
    await apiFetch('/api/progress/lab', {
      method: 'POST',
      body: JSON.stringify({ labId: day.lab.id, dayNumber: day.dayNumber, itemId, completed }),
    });
    await loadDay();
    onProgressChanged();
  };

  const handleToggleProject = async () => {
    await apiFetch('/api/progress/project', {
      method: 'POST',
      body: JSON.stringify({
        dayNumber: day.dayNumber,
        projectCompleted: !progress.projectCompleted,
      }),
    });
    await loadDay();
    onProgressChanged();
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) return;
    await apiFetch('/api/notes', {
      method: 'POST',
      body: JSON.stringify({
        dayNumber: day.dayNumber,
        lessonId: activeLesson?.id || null,
        title: noteTitle.trim(),
        content: noteBody.trim(),
      }),
    });
    setNoteTitle('');
    setNoteBody('');
    setShowNoteForm(false);
    await loadDay();
    onProgressChanged();
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BookOpen },
    { id: 'lessons', label: `Lessons (${day.lessons.length})`, icon: BookOpen },
    { id: 'lab', label: 'Hands-on Lab', icon: FlaskConical },
    { id: 'project', label: 'Project', icon: FolderGit2 },
    { id: 'assessment', label: 'Assessment', icon: Award },
    { id: 'interviews', label: 'Interviews & Docs', icon: MessageSquare },
  ];

  const lessonIdx = activeLesson ? day.lessons.findIndex((l) => l.id === activeLesson.id) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 space-y-6">
      {/* Header Card */}
      <div className="surface rounded-2xl p-5 lg:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-mono font-bold text-cyan-600 dark:text-cyan-400">
              DAY {String(day.dayNumber).padStart(2, '0')} OF 15
            </span>
            <span className="text-muted">·</span>
            <span className="text-muted">{day.phase}</span>
            <span className="text-muted">·</span>
            <span className="inline-flex items-center gap-1 text-muted">
              <Clock className="w-3.5 h-3.5" /> {day.estimatedHours}h
            </span>
            <span className={`px-2 py-0.5 rounded border text-[10px] font-mono ${cost.className}`}>
              {cost.label}
            </span>
          </div>
          <span className={`px-2.5 py-1 rounded border text-[11px] font-mono font-semibold ${getStatusStyles(progress.status)}`}>
            {progress.status}
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight">{day.title}</h1>
            <p className="text-sm text-secondary">{day.subtitle}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {day.dayNumber > 1 && (
              <button
                onClick={() => onNavigate(`day:${day.dayNumber - 1}:overview`)}
                className="px-3 py-1.5 rounded-lg surface-elevated text-xs flex items-center gap-1 hover:border-cyan-500/40"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Day {day.dayNumber - 1}
              </button>
            )}
            {day.dayNumber < 15 && (
              <button
                onClick={() => onNavigate(`day:${day.dayNumber + 1}:overview`)}
                className="px-3 py-1.5 rounded-lg surface-elevated text-xs flex items-center gap-1 hover:border-cyan-500/40"
              >
                Day {day.dayNumber + 1} <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex overflow-x-auto gap-1 pt-2 border-t border-subtle">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-colors ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300'
                    : 'text-secondary hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Cost Control Alert */}
          <div className={`rounded-xl p-4 border text-xs space-y-2 ${cost.className}`}>
            <div className="flex items-center gap-2 font-semibold">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Cloud Cost Control — {day.costWarning.estimatedCost}
            </div>
            <p className="opacity-90">{day.costWarning.summary}</p>
            <div className="font-medium">Cleanup reminder: {day.costWarning.cleanupReminder}</div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 surface rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold">Module Overview</h2>
              <p className="text-sm text-secondary leading-relaxed">{day.overview}</p>
              <div>
                <h3 className="text-sm font-semibold mb-2">Learning Objectives</h3>
                <ul className="space-y-1.5 text-sm text-secondary">
                  {day.objectives.map((obj, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-2">Architecture Overview</h3>
                <CodeBlock code={day.architectureDiagram} language="text" title="architecture.txt" />
              </div>
            </div>

            <div className="space-y-6">
              <div className="surface rounded-2xl p-5 space-y-3">
                <h3 className="text-sm font-bold">4-Hour Schedule</h3>
                {day.scheduleBreakdown.map((sb, i) => (
                  <div key={i} className="p-3 rounded-lg surface-elevated text-xs space-y-0.5">
                    <div className="flex justify-between font-semibold">
                      <span>{sb.block}</span>
                      <span className="font-mono text-cyan-600 dark:text-cyan-400">{sb.duration}</span>
                    </div>
                    <div className="text-muted">{sb.focus}</div>
                  </div>
                ))}
              </div>

              <div className="surface rounded-2xl p-5 space-y-2.5">
                <h3 className="text-sm font-bold">Skills Covered</h3>
                <div className="flex flex-wrap gap-1.5">
                  {day.skills.map((sk) => (
                    <span key={sk} className="px-2.5 py-1 rounded-md surface-elevated text-xs font-medium">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Lessons Grid */}
          <div className="space-y-3">
            <h2 className="text-base font-bold">Included Lessons ({day.lessons.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {day.lessons.map((lesson, idx) => {
                const done = progress.lessons[lesson.id]?.completed;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => {
                      setSelectedLessonId(lesson.id);
                      setActiveTab('lessons');
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="surface rounded-xl p-4 text-left hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono text-cyan-600 dark:text-cyan-400">
                          Lesson {idx + 1} · {lesson.durationMinutes} min
                        </span>
                        {done && <CheckCircle2 className="w-4 h-4 text-emerald-500" />}
                      </div>
                      <div className="font-semibold text-sm">{lesson.title}</div>
                      <p className="text-xs text-secondary line-clamp-2">{lesson.summary}</p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-medium text-cyan-600 dark:text-cyan-400">
                      Read all 20 sections <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB: FULL 20-SECTION LESSONS */}
      {activeTab === 'lessons' && activeLesson && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {/* Lesson selector rail */}
          <div className="surface rounded-2xl p-3 space-y-1 lg:sticky lg:top-20">
            <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted">
              Day {day.dayNumber} Lessons
            </div>
            {day.lessons.map((l, idx) => {
              const active = l.id === activeLesson.id;
              const done = progress.lessons[l.id]?.completed;
              return (
                <button
                  key={l.id}
                  onClick={() => {
                    setSelectedLessonId(l.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs flex items-start gap-2 transition-colors ${
                    active
                      ? 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 font-semibold'
                      : 'text-secondary hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <span className="font-mono shrink-0 mt-0.5">{idx + 1}.</span>
                  <span className="flex-1 leading-snug">{l.title}</span>
                  {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>

          {/* Main 20-section Lesson Content */}
          <article className="lg:col-span-3 surface rounded-2xl p-5 lg:p-8 space-y-7">
            {/* Top lesson actions */}
            <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-subtle">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span className="font-mono text-cyan-600 dark:text-cyan-400">
                    LESSON {lessonIdx + 1} / {day.lessons.length}
                  </span>
                  <span>·</span>
                  <span>{activeLesson.durationMinutes} min</span>
                  <span>·</span>
                  <span>{activeLesson.skills.join(', ')}</span>
                </div>
                <h2 className="text-xl lg:text-2xl font-bold tracking-tight">{activeLesson.title}</h2>
                <p className="text-sm text-secondary">{activeLesson.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => handleToggleBookmark(activeLesson)}
                  className={`p-2 rounded-lg border text-xs transition-colors ${
                    lessonBookmarked(activeLesson.id)
                      ? 'bg-amber-500/15 border-amber-500/40 text-amber-500'
                      : 'surface-elevated hover:border-cyan-500/40'
                  }`}
                  title="Bookmark lesson"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowNoteForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg surface-elevated hover:border-cyan-500/40 text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Note
                </button>
                <button
                  onClick={() =>
                    handleToggleLesson(
                      activeLesson.id,
                      !progress.lessons[activeLesson.id]?.completed
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                    progress.lessons[activeLesson.id]?.completed
                      ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/40'
                      : 'bg-cyan-600 hover:bg-cyan-500 text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {progress.lessons[activeLesson.id]?.completed ? 'Completed' : 'Mark Complete'}
                </button>
              </div>
            </div>

            {showNoteForm && (
              <form onSubmit={handleAddNote} className="surface-elevated rounded-xl p-4 space-y-3">
                <div className="text-xs font-semibold">Quick Note for {activeLesson.title}</div>
                <input
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title..."
                  className="w-full px-3 py-2 rounded-lg surface text-xs outline-none"
                />
                <textarea
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="Write key takeaways, commands, or questions to revisit..."
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg surface text-xs outline-none"
                />
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setShowNoteForm(false)} className="px-3 py-1.5 text-xs text-muted">
                    Cancel
                  </button>
                  <button type="submit" className="px-3 py-1.5 rounded-lg bg-cyan-600 text-white text-xs font-semibold">
                    Save Note
                  </button>
                </div>
              </form>
            )}

            {/* 1. Introduction */}
            <section className="space-y-2">
              <h3 className="text-base font-bold text-cyan-600 dark:text-cyan-400">1. Introduction</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">{activeLesson.introduction}</p>
            </section>

            {/* 2. Definition */}
            <section className="p-4 rounded-xl surface-elevated space-y-1.5">
              <h3 className="text-sm font-bold">2. Definition</h3>
              <p className="text-sm leading-relaxed">{activeLesson.definition}</p>
            </section>

            {/* 3. Why Needed */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">3. Why This Technology Is Needed</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">{activeLesson.whyNeeded}</p>
            </section>

            {/* 4. How It Works Internally */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">4. How It Works Internally</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">{activeLesson.howItWorksInternally}</p>
            </section>

            {/* 5. Architecture */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">5. Architecture</h3>
              <CodeBlock code={activeLesson.architecture} language="text" title="architecture-flow" />
            </section>

            {/* 6. Components */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">6. Core Components</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {activeLesson.components.map((c, i) => (
                  <div key={i} className="p-3.5 rounded-xl surface-elevated space-y-1">
                    <div className="text-sm font-semibold font-mono text-cyan-600 dark:text-cyan-400">{c.name}</div>
                    <div className="text-xs text-secondary leading-relaxed">{c.role}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 7. Real-World Use Cases */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">7. Real-World Use Cases</h3>
              <ul className="list-disc pl-5 text-sm text-secondary space-y-1.5">
                {activeLesson.realWorldUseCases.map((u, i) => (
                  <li key={i}>{u}</li>
                ))}
              </ul>
            </section>

            {/* 8. Detailed Technical Explanation */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">8. Detailed Technical Explanation</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">
                {activeLesson.detailedExplanation}
              </p>
            </section>

            {/* 9. Practical Implementation */}
            <section className="space-y-2">
              <h3 className="text-base font-bold">9. Practical Implementation</h3>
              <p className="text-sm text-secondary leading-relaxed whitespace-pre-line">
                {activeLesson.practicalImplementation}
              </p>
            </section>

            {/* 10, 11, 12. Commands, Explanations & Expected Outputs */}
            <section className="space-y-3">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-500" />
                10–12. Commands, Flag-by-Flag Explanations &amp; Expected Outputs
              </h3>
              <div className="space-y-4">
                {activeLesson.commands.map((cmd, i) => (
                  <div key={i} className="p-4 rounded-xl surface-elevated space-y-2">
                    <div className="text-sm font-semibold">{cmd.description}</div>
                    <CodeBlock code={cmd.command} language="bash" title={`command-${i + 1}`} />
                    <div className="text-xs text-secondary leading-relaxed">
                      <strong className="text-current">Explanation:</strong> {cmd.explanation}
                    </div>
                    <div className="pt-1">
                      <div className="text-[11px] font-mono uppercase text-muted mb-1">Expected Output</div>
                      <pre className="p-3 rounded-lg bg-black/5 dark:bg-black/40 text-xs font-mono overflow-x-auto whitespace-pre-wrap text-secondary">
                        {cmd.expectedOutput}
                      </pre>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 13. Configuration Examples */}
            <section className="space-y-3">
              <h3 className="text-base font-bold">13. Configuration Examples</h3>
              {activeLesson.configurationExamples.map((cfg, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="text-sm font-semibold">{cfg.title}</div>
                  <CodeBlock
                    code={cfg.code}
                    language={cfg.language}
                    filename={cfg.filename}
                    downloadable
                  />
                  <p className="text-xs text-secondary">{cfg.explanation}</p>
                </div>
              ))}
            </section>

            {/* 14. Common Errors */}
            <section className="space-y-2.5">
              <h3 className="text-base font-bold">14. Common Errors &amp; Fixes</h3>
              <div className="space-y-2.5">
                {activeLesson.commonErrors.map((err, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-xs space-y-1">
                    <div className="font-mono font-semibold text-rose-600 dark:text-rose-400">{err.error}</div>
                    <div className="text-secondary"><strong>Cause:</strong> {err.cause}</div>
                    <div className="text-emerald-600 dark:text-emerald-400"><strong>Fix:</strong> {err.fix}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 15. Troubleshooting */}
            <section className="space-y-2">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Wrench className="w-4 h-4 text-cyan-500" /> 15. Troubleshooting Checklist
              </h3>
              <ul className="list-disc pl-5 text-sm text-secondary space-y-1">
                {activeLesson.troubleshooting.map((tr, i) => (
                  <li key={i}>{tr}</li>
                ))}
              </ul>
            </section>

            {/* 16. Security Best Practices */}
            <section className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-2">
              <h3 className="text-sm font-bold flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <Shield className="w-4 h-4" /> 16. Security Best Practices
              </h3>
              <ul className="list-disc pl-5 text-xs text-secondary space-y-1">
                {activeLesson.securityBestPractices.map((sec, i) => (
                  <li key={i}>{sec}</li>
                ))}
              </ul>
            </section>

            {/* 17 & 18. AWS Examples & Azure Equivalents */}
            <section className="space-y-2.5">
              <h3 className="text-base font-bold flex items-center gap-2">
                <Cloud className="w-4 h-4 text-cyan-500" /> 17–18. AWS Example vs Azure Equivalent
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl surface-elevated space-y-2">
                  <div className="text-xs font-mono uppercase text-amber-500 font-semibold">
                    AWS · {activeLesson.awsExamples.title}
                  </div>
                  <p className="text-xs text-secondary">{activeLesson.awsExamples.description}</p>
                  <CodeBlock code={activeLesson.awsExamples.example} language="bash" title="aws-example" />
                </div>
                <div className="p-4 rounded-xl surface-elevated space-y-2">
                  <div className="text-xs font-mono uppercase text-sky-500 font-semibold">
                    Azure · {activeLesson.azureEquivalents.title}
                  </div>
                  <p className="text-xs text-secondary">{activeLesson.azureEquivalents.description}</p>
                  <CodeBlock code={activeLesson.azureEquivalents.example} language="bash" title="azure-equivalent" />
                </div>
              </div>
            </section>

            {/* 19. Interview Questions */}
            <section className="space-y-2.5">
              <h3 className="text-base font-bold">19. Key Interview Questions</h3>
              <div className="space-y-2.5">
                {activeLesson.interviewQuestions.map((qa, i) => (
                  <div key={i} className="p-3.5 rounded-xl surface-elevated space-y-1.5 text-xs">
                    <div className="font-semibold text-sm">{qa.question}</div>
                    <div className="text-secondary leading-relaxed">{qa.answer}</div>
                  </div>
                ))}
              </div>
            </section>

            {/* 20. Practical Assignment */}
            <section className="p-5 rounded-xl border border-cyan-500/30 bg-cyan-500/5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-[11px] font-mono uppercase text-cyan-600 dark:text-cyan-400">
                    20. Practical Assignment · ~{activeLesson.practicalAssignment.estimatedMinutes} min
                  </div>
                  <h3 className="text-base font-bold mt-0.5">{activeLesson.practicalAssignment.title}</h3>
                </div>
                <button
                  onClick={() =>
                    handleToggleAssignment(
                      activeLesson.id,
                      !progress.lessons[activeLesson.id]?.assignmentCompleted
                    )
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    progress.lessons[activeLesson.id]?.assignmentCompleted
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                      : 'surface-elevated hover:border-cyan-500/40'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {progress.lessons[activeLesson.id]?.assignmentCompleted ? 'Assignment Done' : 'Mark Assignment Done'}
                </button>
              </div>
              <p className="text-xs text-secondary">{activeLesson.practicalAssignment.objective}</p>
              <ol className="list-decimal pl-5 text-xs text-secondary space-y-1">
                {activeLesson.practicalAssignment.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
              <div className="text-xs">
                <strong>Deliverable:</strong>{' '}
                <span className="text-secondary">{activeLesson.practicalAssignment.deliverable}</span>
              </div>
            </section>

            {/* Prev / Next Lesson Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-subtle">
              <button
                disabled={lessonIdx <= 0}
                onClick={() => {
                  setSelectedLessonId(day.lessons[lessonIdx - 1].id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg surface-elevated text-xs font-medium disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Previous Lesson
              </button>
              {lessonIdx < day.lessons.length - 1 ? (
                <button
                  onClick={() => {
                    setSelectedLessonId(day.lessons[lessonIdx + 1].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-600 text-white text-xs font-semibold"
                >
                  Next Lesson <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  onClick={() => {
                    setActiveTab('lab');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                >
                  Proceed to Hands-on Lab <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </article>
        </div>
      )}

      {/* TAB: HANDS-ON LAB */}
      {activeTab === 'lab' && (
        <div className="space-y-6">
          <div className="surface rounded-2xl p-6 space-y-3">
            <div className="text-xs font-mono uppercase text-cyan-600 dark:text-cyan-400">
              Practical Hands-on Lab · {day.lab.environmentNote}
            </div>
            <h2 className="text-xl font-bold">{day.lab.title}</h2>
            <p className="text-sm text-secondary">{day.lab.objective}</p>
            <div>
              <div className="text-xs font-semibold mb-1.5">Prerequisites</div>
              <ul className="list-disc pl-5 text-xs text-secondary space-y-1">
                {day.lab.prerequisites.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            {day.lab.steps.map((step) => (
              <div key={step.stepNumber} className="surface rounded-2xl p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-bold">
                    <span className="font-mono text-cyan-600 dark:text-cyan-400 mr-2">
                      Step {step.stepNumber}:
                    </span>
                    {step.title}
                  </div>
                  <span className="px-2 py-0.5 rounded surface-elevated font-mono text-[10px] text-muted">
                    {step.environment}
                  </span>
                </div>
                <p className="text-xs text-secondary leading-relaxed">{step.instruction}</p>
                <CodeBlock code={step.command} language="bash" title={`step-${step.stepNumber}.sh`} />
                <div className="text-xs text-secondary">
                  <strong className="text-current">Explanation:</strong> {step.explanation}
                </div>
                <pre className="p-3 rounded-lg bg-black/5 dark:bg-black/40 text-xs font-mono overflow-x-auto text-secondary whitespace-pre-wrap">
                  {step.expectedOutput}
                </pre>
              </div>
            ))}
          </div>

          {/* Verification */}
          <div className="surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold">Verification Checks</h3>
            {day.lab.verificationSteps.map((vs, i) => (
              <div key={i} className="p-3 rounded-lg surface-elevated space-y-1.5 text-xs">
                <div className="font-semibold">{vs.check}</div>
                <CodeBlock code={vs.command} language="bash" title={`verify-${i + 1}`} />
                <div className="text-secondary">Expected: <span className="font-mono">{vs.expected}</span></div>
              </div>
            ))}
          </div>

          {/* Downloadable Lab Files */}
          {day.lab.downloadableFiles?.length > 0 && (
            <div className="surface rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-bold flex items-center gap-2">
                <Download className="w-4 h-4 text-cyan-500" /> Downloadable Lab Files
              </h3>
              {day.lab.downloadableFiles.map((file, i) => (
                <div key={i} className="space-y-1">
                  <div className="text-xs text-secondary">{file.description}</div>
                  <CodeBlock
                    code={file.content}
                    language={file.language}
                    filename={file.filename}
                    downloadable
                  />
                </div>
              ))}
            </div>
          )}

          {/* Completion Checklist */}
          <div className="surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold">Lab Completion Checklist (Saved to SQLite)</h3>
            <div className="space-y-2">
              {day.lab.checklist.map((item) => {
                const checked = progress.labChecklistCompleted.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className="flex items-start gap-2.5 p-3 rounded-lg surface-elevated cursor-pointer text-xs hover:border-cyan-500/40"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => handleToggleLabCheck(item.id, !checked)}
                      className="mt-0.5 accent-emerald-500"
                    />
                    <span className={checked ? 'line-through text-muted' : ''}>{item.text}</span>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Common failures */}
          <div className="surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-bold">Common Failures &amp; Troubleshooting</h3>
            {day.lab.commonFailures.map((f, i) => (
              <div key={i} className="p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-xs space-y-1">
                <div className="font-mono font-semibold text-amber-600 dark:text-amber-400">{f.error}</div>
                <div className="text-secondary"><strong>Cause:</strong> {f.cause}</div>
                <div className="text-emerald-600 dark:text-emerald-400"><strong>Fix:</strong> {f.fix}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: PROJECT */}
      {activeTab === 'project' && (
        <div className="space-y-6">
          <div className="surface rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-mono uppercase text-cyan-600 dark:text-cyan-400">
                  Day {day.dayNumber} Practical Project · ~{day.project.estimatedMinutes} min
                </div>
                <h2 className="text-xl font-bold mt-1">{day.project.title}</h2>
              </div>
              <button
                onClick={handleToggleProject}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold border ${
                  progress.projectCompleted
                    ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                    : 'bg-cyan-600 hover:bg-cyan-500 text-white border-transparent'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {progress.projectCompleted ? 'Project Completed' : 'Mark Project Completed'}
              </button>
            </div>
            <p className="text-sm text-secondary leading-relaxed">{day.project.summary}</p>
            <div>
              <h3 className="text-sm font-semibold mb-2">Repository Structure</h3>
              <CodeBlock code={day.project.repositoryStructure} language="text" title="tree" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h3 className="text-sm font-semibold mb-2">Step-by-Step Instructions</h3>
                <ol className="list-decimal pl-5 text-xs text-secondary space-y-1.5">
                  {day.project.instructions.map((ins, i) => (
                    <li key={i}>{ins}</li>
                  ))}
                </ol>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-2">Deliverables &amp; Evaluation</h3>
                <ul className="list-disc pl-5 text-xs text-secondary space-y-1.5">
                  {day.project.deliverables.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold">Starter Source Files (Downloadable)</h3>
            {day.project.starterFiles.map((file, i) => (
              <div key={i} className="surface rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs text-secondary">{file.description}</div>
                  <button
                    onClick={() => downloadTextFile(file.filename, file.content)}
                    className="text-xs text-cyan-600 dark:text-cyan-400 inline-flex items-center gap-1"
                  >
                    <Download className="w-3.5 h-3.5" /> Download {file.filename}
                  </button>
                </div>
                <CodeBlock
                  code={file.content}
                  language={file.language}
                  filename={file.filename}
                  downloadable
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ASSESSMENT */}
      {activeTab === 'assessment' && (
        <AssessmentTab
          dayNumber={day.dayNumber}
          assessment={day.assessment}
          miniProjectCompleted={progress.miniProjectCompleted}
          quizAttempts={payload.quizAttempts || []}
          onRefresh={() => {
            loadDay();
            onProgressChanged();
          }}
        />
      )}

      {/* TAB: INTERVIEWS & VERIFIED RESOURCES */}
      {activeTab === 'interviews' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Day {day.dayNumber} Interview Questions</h2>
              <button
                onClick={() => onNavigate(`interviews:${day.dayNumber}`)}
                className="text-xs text-cyan-600 dark:text-cyan-400 font-medium"
              >
                Launch Interactive Mock Mode →
              </button>
            </div>
            {day.interviews.map((iq) => (
              <div key={iq.id} className="surface rounded-xl p-4 space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/12 text-cyan-700 dark:text-cyan-400 font-mono text-[10px] uppercase">
                    {iq.category}
                  </span>
                  <span className="text-muted">{iq.topic}</span>
                </div>
                <div className="text-sm font-semibold">{iq.question}</div>
                <p className="text-secondary leading-relaxed">{iq.modelAnswer}</p>
                <div className="p-3 rounded-lg surface-elevated space-y-1">
                  <div className="font-semibold text-current">Follow-up: {iq.followUpQuestion}</div>
                  <div className="text-secondary">{iq.followUpAnswer}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="surface rounded-2xl p-5 space-y-3">
            <h2 className="text-base font-bold">Verified Official Learning Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {day.resources.map((res, i) => (
                <a
                  key={i}
                  href={res.url}
                  target="_blank"
                  rel="noreferrer"
                  className="p-4 rounded-xl surface-elevated hover:border-cyan-500/40 transition-colors flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono text-cyan-600 dark:text-cyan-400">
                      <span>{res.type} · {res.technology}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-sm font-semibold mt-1">{res.title}</div>
                    <p className="text-xs text-secondary mt-0.5">{res.description}</p>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
