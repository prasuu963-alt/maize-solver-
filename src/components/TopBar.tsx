import { BarChart3, CheckCircle2, Grid3X3, Loader2, Menu, Pause, AlertCircle } from 'lucide-react';
import type { SimulationStatus, WorkspaceView } from '../types/maze';

interface TopBarProps {
  activeView: WorkspaceView;
  onChangeView: (view: WorkspaceView) => void;
  status: SimulationStatus;
  onToggleMobileSidebar: () => void;
  showSidebarToggle: boolean;
}

export function TopBar({
  activeView,
  onChangeView,
  status,
  onToggleMobileSidebar,
  showSidebarToggle,
}: TopBarProps) {
  const renderStatusBadge = () => {
    switch (status) {
      case 'generating':
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-primary-container border border-primary text-on-primary-container font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
            <span>Generating Maze</span>
          </span>
        );
      case 'searching':
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-secondary-container border border-secondary text-on-secondary-container font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse" aria-hidden="true" />
            <span>Searching</span>
          </span>
        );
      case 'paused':
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-path text-path font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Paused</span>
          </span>
        );
      case 'solved':
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-start text-on-start font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Path Found</span>
          </span>
        );
      case 'no-path':
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm md:px-gutter-md py-gutter-xs rounded-full bg-destination text-on-destination font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>No Path</span>
          </span>
        );
      default:
        return (
          <span
            role="status"
            className="inline-flex items-center gap-gutter-sm px-gutter-md py-gutter-xs rounded-full bg-surface-container-high border border-outline-variant text-on-surface font-label text-label-md shrink-0 whitespace-nowrap"
          >
            <span className="w-2 h-2 rounded-full bg-start" aria-hidden="true" />
            <span>Ready</span>
          </span>
        );
    }
  };

  return (
    <header className="h-16 bg-surface-container-low border-b border-outline-variant px-gutter-md md:px-gutter-xl flex items-center justify-between gap-gutter-sm md:gap-gutter-lg shrink-0 z-30">
      <div className="flex items-center gap-gutter-sm md:gap-gutter-md min-w-0">
        {showSidebarToggle && (
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            aria-label="Toggle control sidebar"
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 shrink-0 cursor-pointer"
          >
            <Menu className="w-4 h-4" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={() => onChangeView('visualizer')}
          className="flex items-center gap-gutter-sm md:gap-gutter-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-sm cursor-pointer"
        >
          <div
            className="w-9 h-9 rounded bg-primary-container border border-primary flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-on-primary-container"
            >
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M9 3v6h6V3" />
              <path d="M3 15h6v6" />
              <path d="M15 15h6" />
              <path d="M15 9v6" />
            </svg>
          </div>
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-headline text-[18px] leading-[24px] font-semibold tracking-[-0.2px] text-on-surface whitespace-nowrap">
                MazeLab
              </span>
            </div>
            <span className="font-body text-[12px] leading-[18px] text-on-surface-variant hidden sm:inline whitespace-nowrap">
              Explore. Search. Find the Way.
            </span>
          </div>
        </button>
      </div>

      <nav
        aria-label="Workspace views"
        className="flex items-center gap-gutter-xs p-gutter-xs bg-surface-container border border-outline-variant rounded"
      >
        <button
          type="button"
          onClick={() => onChangeView('visualizer')}
          aria-current={activeView === 'visualizer' ? 'page' : undefined}
          className={`inline-flex items-center gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs rounded-sm font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
            activeView === 'visualizer'
              ? 'bg-surface-container-high text-on-surface border border-outline-variant'
              : 'text-on-surface-variant hover:text-on-surface border border-transparent'
          }`}
        >
          <Grid3X3
            className={`w-4 h-4 ${activeView === 'visualizer' ? 'text-primary' : ''}`}
            aria-hidden="true"
          />
          <span>Visualizer</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeView('comparison')}
          aria-current={activeView === 'comparison' ? 'page' : undefined}
          className={`inline-flex items-center gap-gutter-sm px-gutter-sm sm:px-gutter-md py-gutter-xs rounded-sm font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
            activeView === 'comparison'
              ? 'bg-surface-container-high text-on-surface border border-outline-variant'
              : 'text-on-surface-variant hover:text-on-surface border border-transparent'
          }`}
        >
          <BarChart3
            className={`w-4 h-4 ${activeView === 'comparison' ? 'text-primary' : ''}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline">Compare Algorithms</span>
          <span className="sm:hidden">Compare</span>
        </button>
      </nav>

      <div className="flex items-center gap-gutter-sm md:gap-gutter-md shrink-0">
        {renderStatusBadge()}
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View MazeLab on GitHub"
          className="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
          </svg>
        </a>
      </div>
    </header>
  );
}
