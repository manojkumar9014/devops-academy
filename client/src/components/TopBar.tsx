import { Clock, Menu, Moon, Pause, Play, Save, Search, Sun } from 'lucide-react';
import { formatSecondsClock } from '../lib/api';

interface TopBarProps {
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
  timerRunning: boolean;
  timerSeconds: number;
  todayStudyMinutes: number;
  currentDayNumber: number;
  onToggleTimer: () => void;
  onSaveTimer: () => void;
  pageTitle: string;
}

export function TopBar({
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenMobileMenu,
  timerRunning,
  timerSeconds,
  todayStudyMinutes,
  currentDayNumber,
  onToggleTimer,
  onSaveTimer,
  pageTitle,
}: TopBarProps) {
  return (
    <header className="h-16 sticky top-0 z-30 surface border-t-0 border-l-0 border-r-0 px-4 lg:px-6 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-secondary hover:bg-black/5 dark:hover:bg-white/5"
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="min-w-0">
          <div className="text-sm font-semibold truncate">{pageTitle}</div>
          <div className="hidden sm:block text-[11px] text-muted">
            Active: Day {currentDayNumber} · Target: 4h/day (240m) · Logged today: {todayStudyMinutes}m
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Global search trigger */}
        <button
          onClick={onOpenSearch}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg surface-elevated text-xs text-muted hover:text-current transition-colors"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Search lessons, commands...</span>
          <kbd className="hidden sm:inline font-mono text-[10px] px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10">
            Ctrl K
          </kbd>
        </button>

        {/* Daily Study Timer */}
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg surface-elevated text-xs">
          <Clock
            className={`w-3.5 h-3.5 ${
              timerRunning ? 'text-emerald-500 animate-pulse' : 'text-muted'
            }`}
          />
          <span className="font-mono font-medium tabular-nums">
            {formatSecondsClock(timerSeconds)}
          </span>
          <button
            onClick={onToggleTimer}
            className="p-1 rounded hover:bg-black/5 dark:hover:bg-white/10 text-secondary"
            title={timerRunning ? 'Pause study timer' : 'Start study timer'}
          >
            {timerRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
          {timerSeconds > 0 && (
            <button
              onClick={onSaveTimer}
              className="p-1 rounded hover:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
              title="Save study time to database"
            >
              <Save className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Theme switch */}
        <button
          onClick={onToggleTheme}
          className="p-2 rounded-lg surface-elevated text-secondary hover:text-current transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
