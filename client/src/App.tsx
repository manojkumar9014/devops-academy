import { useEffect, useState } from 'react';
import { apiFetch } from './lib/api';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { SearchModal } from './components/SearchModal';
import { DashboardPage } from './pages/DashboardPage';
import { DayViewPage } from './pages/DayViewPage';
import { TerminalPage } from './pages/TerminalPage';
import { InterviewsPage } from './pages/InterviewsPage';
import { CheatSheetsPage } from './pages/CheatSheetsPage';
import { SnippetsPage } from './pages/SnippetsPage';
import { ResourcesPage } from './pages/ResourcesPage';
import { NotesBookmarksPage } from './pages/NotesBookmarksPage';
import { FinalExamPage } from './pages/FinalExamPage';
import { RevisionPage } from './pages/RevisionPage';
import { SettingsBackupPage } from './pages/SettingsBackupPage';

function parseRoute(route: string) {
  if (route.startsWith('day:')) {
    const parts = route.split(':');
    const dayNumber = Number(parts[1]) || 1;
    const sub = parts[2] || 'overview';
    if (sub === 'lesson') {
      return { page: 'day', dayNumber, tab: 'lessons', lessonId: parts[3] };
    }
    return { page: 'day', dayNumber, tab: sub };
  }
  if (route.startsWith('interviews:')) {
    return { page: 'interviews', dayNumber: Number(route.split(':')[1]) || undefined };
  }
  if (route.startsWith('cheatsheets:')) {
    return { page: 'cheatsheets', sheetId: route.split(':')[1] };
  }
  return { page: route };
}

export default function App() {
  const [route, setRoute] = useState<string>('dashboard');
  const [dashboard, setDashboard] = useState<any>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const refreshDashboard = async () => {
    try {
      const data = await apiFetch('/api/dashboard');
      setDashboard(data);
      if (data.settings?.theme === 'light' || data.settings?.theme === 'dark') {
        setTheme(data.settings.theme);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    }
  };

  useEffect(() => {
    refreshDashboard();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  const handleToggleTheme = async () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    await apiFetch('/api/settings', {
      method: 'POST',
      body: JSON.stringify({ key: 'theme', value: next }),
    }).catch(() => {});
  };

  const handleSaveTimer = async () => {
    if (timerSeconds <= 0) return;
    const activeDay = parsed.dayNumber || dashboard?.currentDay?.dayNumber || 1;
    await apiFetch('/api/progress/study-time', {
      method: 'POST',
      body: JSON.stringify({ dayNumber: activeDay, seconds: timerSeconds }),
    });
    setTimerRunning(false);
    setTimerSeconds(0);
    showToast(`Saved study session to Day ${activeDay}`);
    refreshDashboard();
  };

  const navigate = (nextRoute: string) => {
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const parsed = parseRoute(route);

  const pageTitleMap: Record<string, string> = {
    dashboard: 'DevOps Academy – Dashboard',
    terminal: 'Practice Terminal (Simulated Ubuntu WSL2)',
    interviews: 'Interview Preparation & Mock Simulator',
    cheatsheets: 'Command Cheat Sheets',
    snippets: 'Code Snippets Library',
    resources: 'Official Resources & Cost Control',
    notes: 'Notes & Bookmarks',
    'final-exam': 'Final Certification Exam (45 Questions)',
    revision: 'Focused Revision Mode',
    settings: 'Backup, Settings & Local Setup',
  };

  const pageTitle =
    parsed.page === 'day'
      ? `Day ${parsed.dayNumber}: ${
          dashboard?.days?.find((d: any) => d.dayNumber === parsed.dayNumber)?.title || 'Module'
        }`
      : pageTitleMap[parsed.page] || 'DevOps Academy';

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <Sidebar
        activeRoute={route}
        onNavigate={navigate}
        days={dashboard?.days || []}
        overallProgress={dashboard?.overallProgress || 0}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopBar
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          timerRunning={timerRunning}
          timerSeconds={timerSeconds}
          todayStudyMinutes={dashboard?.todayStudyMinutes || 0}
          currentDayNumber={dashboard?.currentDay?.dayNumber || 1}
          onToggleTimer={() => setTimerRunning((r) => !r)}
          onSaveTimer={handleSaveTimer}
          pageTitle={pageTitle}
        />

        <main className="flex-1 pb-12">
          {parsed.page === 'dashboard' && (
            <DashboardPage data={dashboard} onNavigate={navigate} />
          )}
          {parsed.page === 'day' && (
            <DayViewPage
              dayNumber={parsed.dayNumber!}
              initialTab={parsed.tab}
              initialLessonId={parsed.lessonId}
              onNavigate={navigate}
              onProgressChanged={refreshDashboard}
            />
          )}
          {parsed.page === 'terminal' && <TerminalPage />}
          {parsed.page === 'interviews' && <InterviewsPage initialDay={parsed.dayNumber} />}
          {parsed.page === 'cheatsheets' && <CheatSheetsPage initialSheetId={parsed.sheetId} />}
          {parsed.page === 'snippets' && <SnippetsPage />}
          {parsed.page === 'resources' && <ResourcesPage />}
          {parsed.page === 'notes' && (
            <NotesBookmarksPage onNavigate={navigate} onProgressChanged={refreshDashboard} />
          )}
          {parsed.page === 'final-exam' && <FinalExamPage onProgressChanged={refreshDashboard} />}
          {parsed.page === 'revision' && (
            <RevisionPage dashboard={dashboard} onNavigate={navigate} />
          )}
          {parsed.page === 'settings' && (
            <SettingsBackupPage
              dailyGoalMinutes={dashboard?.dailyGoalMinutes || 240}
              onProgressChanged={refreshDashboard}
            />
          )}
        </main>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} onNavigate={navigate} />

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold shadow-lg">
          {toast}
        </div>
      )}
    </div>
  );
}
