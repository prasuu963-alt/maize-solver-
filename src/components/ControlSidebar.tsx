import {
  BrickWall,
  Eraser,
  Flag,
  Gauge,
  Grid,
  Layers,
  Pencil,
  Play,
  RefreshCw,
  RotateCcw,
  Route,
  Shuffle,
  Square,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import type {
  AlgorithmId,
  EditTool,
  GridSize,
  SimulationStatus,
  SpeedPreset,
} from '../types/maze';
import { ALGORITHMS, ALGORITHM_ORDER } from '../utils/mazeEngine';

interface ControlSidebarProps {
  gridSize: GridSize;
  onChangeGridSize: (size: GridSize) => void;
  onGenerateMaze: () => void;
  onClearBoard: () => void;
  onResetMaze: () => void;
  algorithm: AlgorithmId;
  onChangeAlgorithm: (algo: AlgorithmId) => void;
  speed: SpeedPreset;
  onChangeSpeed: (speed: SpeedPreset) => void;
  onStartOrToggleSearch: () => void;
  onCompleteInstantly: () => void;
  editTool: EditTool;
  onChangeEditTool: (tool: EditTool) => void;
  status: SimulationStatus;
  frontierCount: number;
  visitedCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const SPEED_OPTIONS: { id: SpeedPreset; label: string }[] = [
  { id: 'slow', label: 'Slow' },
  { id: 'normal', label: 'Normal' },
  { id: 'fast', label: 'Fast' },
  { id: 'instant', label: 'Instant' },
];

export function ControlSidebar({
  gridSize,
  onChangeGridSize,
  onGenerateMaze,
  onClearBoard,
  onResetMaze,
  algorithm,
  onChangeAlgorithm,
  speed,
  onChangeSpeed,
  onStartOrToggleSearch,
  onCompleteInstantly,
  editTool,
  onChangeEditTool,
  status,
  frontierCount,
  visitedCount,
  mobileOpen,
  onCloseMobile,
}: ControlSidebarProps) {
  const isBusy = status === 'searching' || status === 'generating';
  const isGenerating = status === 'generating';
  const isSearching = status === 'searching';
  const isPaused = status === 'paused';
  const isSolvedOrDone = status === 'solved' || status === 'no-path';
  const algoMeta = ALGORITHMS[algorithm];

  const badgeAccentClass =
    algoMeta.badgeAccent === 'start'
      ? 'text-start'
      : algoMeta.badgeAccent === 'secondary'
        ? 'text-secondary'
        : 'text-primary';

  const sidebarContent = (
    <div className="flex flex-col gap-gutter-lg">
      {/* Mobile Drawer Close Header */}
      <div className="flex lg:hidden items-center justify-between pb-gutter-sm border-b border-outline-variant">
        <span className="font-headline text-[15px] font-semibold text-on-surface">
          Simulation Controls
        </span>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close control sidebar"
          className="inline-flex items-center justify-center w-8 h-8 rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Maze Controls */}
      <section className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-outline-variant">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
            Maze Controls
          </h2>
          <Grid className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Grid Size
          </span>
          <select
            value={gridSize}
            disabled={isBusy || isPaused}
            onChange={(e) => onChangeGridSize(Number(e.target.value) as GridSize)}
            className={`w-full rounded bg-surface-container-high text-on-surface border px-gutter-md py-gutter-sm font-mono text-[13px] leading-[18px] font-medium focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors duration-150 ${
              isGenerating
                ? 'border-primary'
                : 'border-outline-variant disabled:opacity-60 disabled:cursor-not-allowed'
            }`}
          >
            <option value={21}>21 × 21 (Standard)</option>
            <option value={31}>31 × 31 (Detailed)</option>
            <option value={41}>41 × 41 (Dense)</option>
          </select>
        </label>

        {isGenerating ? (
          <button
            type="button"
            disabled
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary-container text-on-primary-container border border-primary font-label text-[14px] leading-[20px] font-medium whitespace-nowrap"
          >
            <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Carving Maze...</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isSearching || isPaused}
            onClick={onGenerateMaze}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[14px] leading-[20px] font-medium hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Shuffle className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>Generate Random Maze</span>
          </button>
        )}

        <div className="grid grid-cols-2 gap-gutter-sm">
          <button
            type="button"
            disabled={isBusy || isPaused}
            onClick={onClearBoard}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface hover:border-outline font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear Board</span>
          </button>
          <button
            type="button"
            disabled={isBusy || isPaused}
            onClick={onResetMaze}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface hover:border-outline font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Maze</span>
          </button>
        </div>
      </section>

      {/* Algorithm Selection */}
      <section className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-outline-variant">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
            Algorithm Selection
          </h2>
          <Route
            className={`w-4 h-4 ${isSearching ? 'text-secondary' : 'text-on-surface-variant'}`}
            aria-hidden="true"
          />
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Pathfinding Algorithm
          </span>
          <select
            value={algorithm}
            disabled={isBusy || isPaused}
            onChange={(e) => onChangeAlgorithm(e.target.value as AlgorithmId)}
            className={`w-full rounded bg-surface-container-high text-on-surface border px-gutter-md py-gutter-sm font-body text-[13px] leading-[20px] focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-colors duration-150 ${
              isSearching
                ? 'border-secondary'
                : 'border-outline-variant disabled:opacity-70 disabled:cursor-not-allowed'
            }`}
          >
            {ALGORITHM_ORDER.map((id) => (
              <option key={id} value={id}>
                {ALGORITHMS[id].name}
              </option>
            ))}
          </select>
        </label>

        <div className="bg-surface-container border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between gap-gutter-sm">
            <span className={`font-label text-[12px] leading-[16px] font-medium ${badgeAccentClass}`}>
              {algoMeta.badgeLabel}
            </span>
            <span className="font-mono text-[11px] leading-[16px] font-medium text-secondary whitespace-nowrap">
              {algoMeta.complexityOrFormula}
            </span>
          </div>
          <p className="font-body text-[12px] leading-[18px] text-on-surface-variant text-pretty">
            {algoMeta.sidebarDescription}
          </p>
        </div>
      </section>

      {/* Visualization Settings */}
      <section className="flex flex-col gap-gutter-md pb-gutter-lg border-b border-outline-variant">
        <div className="flex items-center justify-between">
          <h2 className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
            Visualization Settings
          </h2>
          <Gauge className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
            Animation Speed
          </span>
          <div
            role="tablist"
            aria-label="Animation speed"
            className="grid grid-cols-4 gap-gutter-xs p-gutter-xs bg-surface-container border border-outline-variant rounded"
          >
            {SPEED_OPTIONS.map((opt) => {
              const selected = speed === opt.id;
              return (
                <button
                  key={opt.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => onChangeSpeed(opt.id)}
                  className={`py-gutter-xs rounded-sm font-label text-[11px] leading-[14px] font-semibold transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    selected
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {isSearching ? (
          <button
            type="button"
            onClick={onStartOrToggleSearch}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-destination text-on-destination font-label text-[14px] leading-[20px] font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destination transition-opacity duration-150 whitespace-nowrap cursor-pointer"
          >
            <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Pause Visualization</span>
          </button>
        ) : (
          <button
            type="button"
            disabled={isGenerating}
            onClick={onStartOrToggleSearch}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-150 disabled:bg-surface-container-high disabled:text-on-surface-variant disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
          >
            {isSolvedOrDone ? (
              <>
                <RefreshCw className="w-4 h-4" aria-hidden="true" />
                <span>Re-run Visualization</span>
              </>
            ) : isPaused ? (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Resume Visualization</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Start Visualization</span>
              </>
            )}
          </button>
        )}

        <button
          type="button"
          disabled={isGenerating}
          onClick={onCompleteInstantly}
          className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant font-label text-[12px] leading-[16px] font-medium hover:border-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-colors duration-150 disabled:bg-surface-container disabled:text-on-surface-variant disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
        >
          <Zap className="w-3.5 h-3.5 text-path" aria-hidden="true" />
          <span>{isSearching || isPaused ? 'Complete Instantly' : 'Show Solution Instantly'}</span>
        </button>
      </section>

      {/* Bottom Section: Live Search Telemetry OR Manual Editing */}
      {isSearching || isPaused ? (
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
              Live Search Telemetry
            </h2>
            <span className="font-mono text-[11px] leading-[16px] font-medium text-secondary">
              {isPaused ? 'Paused' : 'Active'}
            </span>
          </div>
          <div className="bg-surface-container border border-outline-variant rounded p-gutter-md flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                Open Set (Frontier)
              </span>
              <span className="font-mono text-[13px] leading-[18px] font-medium text-secondary tabular-nums">
                {frontierCount} nodes
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                Closed Set (Visited)
              </span>
              <span className="font-mono text-[13px] leading-[18px] font-medium text-primary tabular-nums">
                {visitedCount} nodes
              </span>
            </div>
          </div>
        </section>
      ) : (
        <section className="flex flex-col gap-gutter-sm">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
              Manual Editing
            </h2>
            {isGenerating ? (
              <span className="font-mono text-[11px] leading-[16px] font-medium text-start">
                Active
              </span>
            ) : (
              <Pencil className="w-4 h-4 text-on-surface-variant" aria-hidden="true" />
            )}
          </div>

          <div className="grid grid-cols-2 gap-gutter-sm">
            {(
              [
                {
                  id: 'wall' as EditTool,
                  label: 'Draw Walls',
                  icon: BrickWall,
                  iconClass: '',
                },
                {
                  id: 'start' as EditTool,
                  label: 'Move Start',
                  icon: Flag,
                  iconClass: 'text-start',
                },
                {
                  id: 'end' as EditTool,
                  label: 'Move End',
                  icon: Trophy,
                  iconClass: 'text-destination',
                },
                {
                  id: 'eraser' as EditTool,
                  label: 'Eraser',
                  icon: Eraser,
                  iconClass: '',
                },
              ] as const
            ).map((tool) => {
              const Icon = tool.icon;
              const active = editTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChangeEditTool(tool.id)}
                  className={`flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                    active
                      ? 'bg-primary-container border-primary text-on-primary-container'
                      : 'bg-surface-container border-outline-variant text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 ${active ? '' : tool.iconClass}`}
                    aria-hidden="true"
                  />
                  <span>{tool.label}</span>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:w-72 xl:w-80 bg-surface-container-low border-r border-outline-variant p-gutter-lg flex-col shrink-0">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex">
          <div
            className="fixed inset-0 bg-surface/75 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-50 w-80 max-w-[85vw] h-full overflow-y-auto bg-surface-container-low border-r border-outline-variant p-gutter-lg flex flex-col">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
