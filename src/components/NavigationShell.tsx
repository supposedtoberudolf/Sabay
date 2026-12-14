import React from 'react';
import {
  BookOpen,
  Calendar,
  Compass,
  type LucideIcon,
  MessageSquare,
  Moon,
  Sun,
} from 'lucide-react';
import { useSabay } from '../context/SabayContext';
import { ViewId } from '../types/sabay';

interface NavTab {
  id: ViewId;
  label: string;
  mobileLabel: string;
  icon: LucideIcon;
}

const NAV_TABS: NavTab[] = [
  { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: Compass },
  {
    id: 'stuck-board',
    label: 'Stuck Board',
    mobileLabel: 'Stuck',
    icon: MessageSquare,
  },
  { id: 'planner', label: 'Planner', mobileLabel: 'Planner', icon: Calendar },
  {
    id: 'training-wheels',
    label: 'Training Wheels',
    mobileLabel: 'Practice',
    icon: BookOpen,
  },
];

export function NavigationShell({ children }: { children: React.ReactNode }) {
  const { activeView, setActiveView, theme, toggleTheme } = useSabay();

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="sticky top-0 z-30 h-14 border-b border-hairline bg-canvas/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto h-full px-4 md:px-6 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setActiveView('overview')}
            className="flex items-center gap-2 text-ink hover:text-accent-text transition-colors rounded-[6px] min-w-[44px] min-h-[44px] pr-2 btn-press active:scale-[0.97] hover-parent"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
              className="shrink-0 text-accent-text hover-child-lift"
            >
              <path
                d="M4 15L11.5 4.5M8.5 15.5L16 5"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
              />
            </svg>
            <span className="font-heading font-semibold text-base tracking-tight whitespace-nowrap">
              Sabay
            </span>
          </button>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-surface border border-hairline p-1 rounded-[6px]"
          >
            {NAV_TABS.map((tab) => {
              const isActive = activeView === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveView(tab.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-3 py-1.5 text-sm font-medium rounded-[6px] whitespace-nowrap transition-none ${
                    isActive
                      ? 'bg-accent text-accent-fg'
                      : 'text-ink-muted hover:text-ink hover:bg-hover'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-[6px] border border-hairline bg-surface text-ink-muted hover:text-ink hover:bg-hover transition-colors btn-press active:scale-[0.97] hover-parent"
          >
            <span className="icon-swap-stack hover-child-lift w-4 h-4" aria-hidden="true">
              <Sun
                className={`w-4 h-4 ${theme === 'dark' ? 'icon-swap-active' : 'icon-swap-inactive'}`}
              />
              <Moon
                className={`w-4 h-4 ${theme === 'light' ? 'icon-swap-active' : 'icon-swap-inactive'}`}
              />
            </span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-6 pt-6 pb-24 md:pb-12">{children}</main>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-hairline bg-surface"
      >
        <div className="grid grid-cols-4">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeView === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveView(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[56px] min-w-[44px] flex flex-col items-center justify-center gap-1 whitespace-nowrap px-1 text-[11px] font-medium transition-none ${
                  isActive ? 'text-accent-text bg-accent-subtle' : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden={true} />
                <span>{tab.mobileLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
