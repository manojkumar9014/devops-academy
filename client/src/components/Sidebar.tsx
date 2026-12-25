import {
  Award,
  BookOpen,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Code2,
  FileText,
  Globe,
  LayoutDashboard,
  MessageSquare,
  RotateCcw,
  Settings,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';

export interface SidebarDayItem {
  dayNumber: number;
  title: string;
  status: string;
  lessonsDone: number;
  lessonsTotal: number;
  bestQuizScore: number | null;
}

interface SidebarProps {
  activeRoute: string;
  onNavigate: (route: string) => void;
  days: SidebarDayItem[];
  overallProgress: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

function statusDotColor(status: string): string {
  switch (status) {
    case 'COMPLETED':
      return 'bg-emerald-500';
    case 'ASSESSMENT PASSED':
      return 'bg-cyan-500';
    case 'PRACTICALLY COMPLETED':
      return 'bg-sky-500';
    case 'IN PROGRESS':
      return 'bg-amber-500';
    default:
      return 'bg-slate-400/40 dark:bg-slate-600';
  }
}

export function Sidebar({
  activeRoute,
  onNavigate,
  days,
  overallProgress,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}: SidebarProps) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'terminal', label: 'Practice Terminal', icon: Terminal },
    { id: 'interviews', label: 'Interview Prep', icon: MessageSquare },
    { id: 'cheatsheets', label: 'Cheat Sheets', icon: Wrench },
    { id: 'snippets', label: 'Code Snippets', icon: Code2 },
    { id: 'resources', label: 'Resources & Cost', icon: Globe },
    { id: 'notes', label: 'Notes & Bookmarks', icon: Bookmark },
    { id: 'final-exam', label: 'Final Exam', icon: Award },
    { id: 'revision', label: 'Revision Mode', icon: RotateCcw },
    { id: 'settings', label: 'Backup & Setup', icon: Settings },
  ];

  const handleNav = (route: string) => {
    onNavigate(route);
    onCloseMobile();
  };

  const sidebarContent = (
    <div className="flex flex-col h-full surface border-r border-t-0 border-b-0 border-l-0 select-none">
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-subtle shrink-0">
        <button
          onClick={() => handleNav('dashboard')}
          className="flex items-center gap-2.5 text-left min-w-0"
        >
          <div className="w-8 h-8 rounded-lg bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-cyan-500" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="font-bold text-sm tracking-tight truncate">DevOps Academy</div>
              <div className="text-[11px] text-muted truncate">AWS + Azure · 15 Days</div>
            </div>
          )}
        </button>
        <button
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-muted hover:text-current"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
        <button
          onClick={onToggleCollapse}
          className="hidden lg:flex p-1 rounded-md text-muted hover:bg-black/5 dark:hover:bg-white/5"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Overall progress mini indicator */}
      {!collapsed && (
        <div className="px-4 py-3 border-b border-subtle shrink-0">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-muted font-medium">Mastery Progress</span>
            <span className="font-mono font-semibold text-cyan-600 dark:text-cyan-400">
              {overallProgress}%
            </span>
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-cyan-500 transition-all duration-500"
              style={{ width: `${overallProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Scrollable nav */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-5">
        {/* Core Modules */}
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
              Platform
            </div>
          )}
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeRoute === item.id || activeRoute.startsWith(`${item.id}:`);
            return (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                  active
                    ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                    : 'text-secondary hover:bg-black/5 dark:hover:bg-white/5 hover:text-current'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </div>

        {/* 15-Day Curriculum Rail */}
        <div className="space-y-0.5">
          {!collapsed && (
            <div className="px-2.5 pb-1.5 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-muted">
              <span>15-Day Curriculum</span>
              <FileText className="w-3 h-3" />
            </div>
          )}
          {days.map((day) => {
            const active = activeRoute.startsWith(`day:${day.dayNumber}`);
            return (
              <button
                key={day.dayNumber}
                onClick={() => handleNav(`day:${day.dayNumber}:overview`)}
                title={`Day ${day.dayNumber}: ${day.title} (${day.status})`}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${
                  active
                    ? 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300'
                    : 'text-secondary hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${statusDotColor(day.status)}`}
                />
                {collapsed ? (
                  <span className="font-mono text-[11px] font-semibold">
                    {String(day.dayNumber).padStart(2, '0')}
                  </span>
                ) : (
                  <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[12px] font-medium truncate">
                        <span className="font-mono text-muted mr-1.5">
                          D{String(day.dayNumber).padStart(2, '0')}
                        </span>
                        {day.title}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] text-muted shrink-0">
                      {day.lessonsDone}/{day.lessonsTotal}
                    </span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-all duration-200 ${
          collapsed ? 'w-[70px]' : 'w-[272px]'
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onCloseMobile} />
          <div className="relative w-[280px] max-w-[85vw] h-full z-10">{sidebarContent}</div>
        </div>
      )}
    </>
  );
}
