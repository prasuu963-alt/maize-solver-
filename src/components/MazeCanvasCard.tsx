import { useRef, useState } from 'react';
import {
  AlertCircle,
  BrickWall,
  CheckCircle2,
  Clock,
  Download,
  GitBranch,
  Pencil,
  Radar,
  RefreshCw,
  RotateCcw,
  Route,
  Square,
} from 'lucide-react';
import type {
  AlgorithmId,
  Coord,
  EditTool,
  GridSize,
  SimulationStatus,
} from '../types/maze';
import { ALGORITHMS, countGridStats } from '../utils/mazeEngine';

interface MazeCanvasCardProps {
  gridSize: GridSize;
  grid: number[][];
  start: Coord;
  end: Coord;
  visitedSet: Set<string>;
  frontierSet: Set<string>;
  pathSet: Set<string>;
  genFrontier: Coord | null;
  status: SimulationStatus;
  algorithm: AlgorithmId;
  editTool: EditTool;
  stepCount: number;
  exploredCount: number;
  pathLength: number;
  executionTimeMs: number;
  generationProgressPct: number;
  searchProgressPct: number;
  onCellInteract: (r: number, c: number, isInitialPress: boolean) => void;
  onExportMaze: () => void;
  onResetVisualization: () => void;
}

const TOOL_BADGE_LABELS: Record<EditTool, string> = {
  wall: 'Wall Brush Active',
  start: 'Move Start Active',
  end: 'Move End Active',
  eraser: 'Eraser Active',
};

export function MazeCanvasCard({
  gridSize,
  grid,
  start,
  end,
  visitedSet,
  frontierSet,
  pathSet,
  genFrontier,
  status,
  algorithm,
  editTool,
  stepCount,
  exploredCount,
  pathLength,
  executionTimeMs,
  generationProgressPct,
  searchProgressPct,
  onCellInteract,
  onExportMaze,
  onResetVisualization,
}: MazeCanvasCardProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [hoverCoord, setHoverCoord] = useState<Coord | null>(null);
  const lastPaintedRef = useRef<string | null>(null);

  const algoMeta = ALGORITHMS[algorithm];
  const isGenerating = status === 'generating';
  const isSearching = status === 'searching';
  const isPaused = status === 'paused';
  const isSolved = status === 'solved';
  const isNoPath = status === 'no-path';
  const isEditingAllowed = !isSearching && !isGenerating && !isPaused;

  const gridStats = countGridStats(grid);

  const getHeaderTitle = () => {
    if (isGenerating) return 'Maze Builder & Editor';
    if (isSearching || isPaused) {
      const displayAlgo =
        algorithm === 'bfs'
          ? 'BFS'
          : algorithm === 'dfs'
            ? 'DFS'
            : algoMeta.name;
      return `${displayAlgo} — Live Exploration`;
    }
    if (isSolved) {
      return algoMeta.guaranteesShortest ? 'Shortest Path Solved' : 'Path Exploration Complete';
    }
    if (isNoPath) return 'No Path Found';
    return 'Interactive Maze Grid';
  };

  const getHeaderSubtitle = () => {
    if (isGenerating) {
      return 'Recursive backtracker carving passages. Click and drag to sculpt custom corridors or place obstacles.';
    }
    if (isSearching || isPaused) {
      return 'Blue cells indicate evaluated nodes; cyan cells highlight active frontier candidates.';
    }
    if (isSolved) {
      return `${algoMeta.name} traced the ${algoMeta.guaranteesShortest ? 'shortest ' : ''}path in gold from Start (${start.r},${start.c}) to Destination (${end.r},${end.c}).`;
    }
    if (isNoPath) {
      return `No valid route connects Start (${start.r},${start.c}) and Destination (${end.r},${end.c}). Erase a wall to open a path.`;
    }
    return `Click and drag across open cells to draw walls, or press Start Visualization to trace ${algoMeta.shortName}.`;
  };

  const handlePointerDownCell = (r: number, c: number) => {
    if (!isEditingAllowed) return;
    setIsDragging(true);
    const key = `${r},${c}`;
    lastPaintedRef.current = key;
    onCellInteract(r, c, true);
  };

  const handlePointerMoveGrid = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = document.elementFromPoint(e.clientX, e.clientY) as HTMLElement | null;
    if (!target) return;
    const rowAttr = target.getAttribute('data-row');
    const colAttr = target.getAttribute('data-col');
    if (rowAttr === null || colAttr === null) return;

    const r = Number(rowAttr);
    const c = Number(colAttr);
    setHoverCoord({ r, c });

    if (isDragging && isEditingAllowed) {
      const key = `${r},${c}`;
      if (lastPaintedRef.current !== key) {
        lastPaintedRef.current = key;
        onCellInteract(r, c, false);
      }
    }
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    lastPaintedRef.current = null;
  };

  return (
    <main className="flex-1 p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-lg max-w-5xl mx-auto w-full">
      {/* Maze Container Card */}
      <section className="bg-surface-container border border-outline-variant rounded-xl p-gutter-lg sm:p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex flex-wrap items-center gap-gutter-md">
              <h1 className="font-headline text-[22px] leading-[28px] font-semibold tracking-[-0.3px] text-on-surface">
                {getHeaderTitle()}
              </h1>
              <span className="font-mono text-[13px] leading-[18px] font-medium text-secondary bg-surface-container-high px-gutter-md py-gutter-xs rounded border border-outline-variant tabular-nums">
                {gridSize} × {gridSize}
              </span>
              {isGenerating && (
                <span className="inline-flex items-center gap-gutter-xs font-label text-[12px] leading-[16px] font-medium text-on-primary-container bg-primary-container px-gutter-sm py-gutter-xs rounded-sm">
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{TOOL_BADGE_LABELS[editTool]}</span>
                </span>
              )}
              {isSolved && (
                <span className="inline-flex items-center gap-gutter-xs font-label text-[12px] leading-[16px] font-medium text-on-start bg-start px-gutter-sm py-gutter-xs rounded-sm">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{algoMeta.guaranteesShortest ? 'Optimal Route' : 'Route Found'}</span>
                </span>
              )}
              {!isGenerating && !isSolved && !isSearching && !isPaused && !isNoPath && editTool !== 'wall' && (
                <span className="inline-flex items-center gap-gutter-xs font-label text-[12px] leading-[16px] font-medium text-on-primary-container bg-primary-container px-gutter-sm py-gutter-xs rounded-sm">
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{TOOL_BADGE_LABELS[editTool]}</span>
                </span>
              )}
            </div>
            <p className="font-body text-[13px] leading-[20px] text-on-surface-variant text-pretty">
              {getHeaderSubtitle()}
            </p>
          </div>

          <div className="flex items-center gap-gutter-sm">
            {!isSearching && !isPaused && (
              <button
                type="button"
                onClick={onExportMaze}
                className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export Maze</span>
              </button>
            )}
            <button
              type="button"
              disabled={isGenerating}
              onClick={onResetVisualization}
              className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-[12px] leading-[16px] font-medium transition-colors duration-150 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Visualization</span>
            </button>
          </div>
        </div>

        {/* Color-Coded Legend */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md px-gutter-lg py-gutter-sm bg-surface-container-low border border-outline-variant rounded">
          <div className="flex flex-wrap items-center gap-x-gutter-lg gap-y-gutter-xs">
            {!isSearching && !isPaused && !isSolved && (
              <>
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="w-3.5 h-3.5 rounded-cell bg-maze-open border border-outline"
                    aria-hidden="true"
                  />
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Empty Path
                  </span>
                </div>
                <div className="flex items-center gap-gutter-xs">
                  <span
                    className="w-3.5 h-3.5 rounded-cell bg-maze-wall border border-outline"
                    aria-hidden="true"
                  />
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Wall
                  </span>
                </div>
              </>
            )}

            <div className="flex items-center gap-gutter-xs">
              <span className="w-3.5 h-3.5 rounded-cell bg-start" aria-hidden="true" />
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                Start ({start.r},{start.c})
              </span>
            </div>

            <div className="flex items-center gap-gutter-xs">
              <span className="w-3.5 h-3.5 rounded-cell bg-destination" aria-hidden="true" />
              <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                Destination ({end.r},{end.c})
              </span>
            </div>

            {!isGenerating && (
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3.5 h-3.5 rounded-cell bg-maze-visited" aria-hidden="true" />
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                  {isSearching || isPaused ? `Visited (${visitedSet.size})` : 'Visited'}
                </span>
              </div>
            )}

            {!isGenerating && !isSolved && (
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3.5 h-3.5 rounded-cell bg-maze-frontier" aria-hidden="true" />
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant tabular-nums">
                  {isSearching || isPaused ? `Frontier (${frontierSet.size})` : 'Frontier'}
                </span>
              </div>
            )}

            {(isSearching || isPaused) && (
              <div className="flex items-center gap-gutter-xs">
                <span
                  className="w-3.5 h-3.5 rounded-cell bg-maze-open border border-outline"
                  aria-hidden="true"
                />
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  Unexplored
                </span>
              </div>
            )}

            {!isGenerating && !isSearching && !isPaused && (
              <div className="flex items-center gap-gutter-xs">
                <span className="w-3.5 h-3.5 rounded-cell bg-path" aria-hidden="true" />
                <span
                  className={`font-label text-[12px] leading-[16px] font-medium ${
                    isSolved ? 'text-on-surface' : 'text-on-surface-variant'
                  }`}
                >
                  {isSolved ? 'Final Shortest Path' : 'Final Path'}
                </span>
              </div>
            )}
          </div>

          <div className="font-mono text-[11px] leading-[16px] font-medium tabular-nums">
            {isSearching || isPaused ? (
              <span className="text-secondary">Step {stepCount}</span>
            ) : isSolved ? (
              <span className="text-path">100% Complete</span>
            ) : isNoPath ? (
              <span className="text-destination">Unreachable</span>
            ) : hoverCoord ? (
              <span className="text-secondary">
                Cursor: Row {hoverCoord.r}, Col {hoverCoord.c}
              </span>
            ) : null}
          </div>
        </div>

        {/* Centered Square CSS Grid Maze */}
        <div className="flex justify-center">
          <div
            onPointerMove={handlePointerMoveGrid}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => {
              setHoverCoord(null);
              handlePointerUp();
            }}
            style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
            className={`w-full max-w-xl aspect-square bg-surface p-gutter-sm rounded-lg border border-outline-variant grid gap-px touch-none select-none ${
              isEditingAllowed ? 'cursor-crosshair' : 'cursor-default'
            }`}
            role="grid"
            aria-label={`${gridSize} by ${gridSize} interactive maze grid`}
          >
            {grid.map((row, r) =>
              row.map((cellVal, c) => {
                const key = `${r},${c}`;
                const isStart = r === start.r && c === start.c;
                const isEnd = r === end.r && c === end.c;
                const isGenHead =
                  genFrontier !== null && genFrontier.r === r && genFrontier.c === c;
                const isPath = pathSet.has(key);
                const isFrontier = frontierSet.has(key);
                const isVisited = visitedSet.has(key);

                let colorClass = 'bg-maze-open';
                let title = `Open (${r}, ${c})`;

                if (isStart) {
                  colorClass = 'bg-start';
                  title = `Start (${r}, ${c})`;
                } else if (isEnd) {
                  colorClass = 'bg-destination';
                  title = `Destination (${r}, ${c})`;
                } else if (isGenHead) {
                  colorClass = 'bg-maze-frontier ring-1 ring-primary';
                  title = `Carving (${r}, ${c})`;
                } else if (cellVal === 1) {
                  colorClass = 'bg-maze-wall';
                  title = `Wall (${r}, ${c})`;
                } else if (isPath) {
                  colorClass = 'bg-path animate-cell-pop';
                  title = `Path (${r}, ${c})`;
                } else if (isFrontier) {
                  colorClass = 'bg-maze-frontier animate-cell-pop';
                  title = `Frontier (${r}, ${c})`;
                } else if (isVisited) {
                  colorClass = 'bg-maze-visited';
                  title = `Visited (${r}, ${c})`;
                } else if (isEditingAllowed) {
                  colorClass = 'bg-maze-open hover:bg-primary/70';
                }

                return (
                  <div
                    key={key}
                    role="gridcell"
                    data-row={r}
                    data-col={c}
                    title={title}
                    onPointerDown={(e) => {
                      e.preventDefault();
                      handlePointerDownCell(r, c);
                    }}
                    className={`aspect-square rounded-cell transition-colors duration-120 ${colorClass}`}
                  />
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Statistics Dashboard */}
      <section aria-label="Execution statistics" className="flex flex-col gap-gutter-md">
        {isGenerating ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md items-stretch">
              <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Walls Placed
                  </h3>
                  <BrickWall className="w-4 h-4 text-primary" aria-hidden="true" />
                </header>
                <div>
                  <p className="font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] text-on-surface tabular-nums">
                    {gridStats.walls}
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                    {gridStats.densityPct.toFixed(1)}% grid density
                  </p>
                </div>
              </article>

              <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Open Cells
                  </h3>
                  <Square className="w-4 h-4 text-secondary" aria-hidden="true" />
                </header>
                <div>
                  <p className="font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] text-on-surface tabular-nums">
                    {gridStats.open}
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    Traversable nodes
                  </p>
                </div>
              </article>

              <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Generation Time
                  </h3>
                  <Clock className="w-4 h-4 text-secondary" aria-hidden="true" />
                </header>
                <div>
                  <p className="font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] text-on-surface tabular-nums">
                    {executionTimeMs.toFixed(2)} ms
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    Carving progress
                  </p>
                </div>
              </article>

              <article className="bg-surface-container border border-primary rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Board Status
                  </h3>
                  <RefreshCw className="w-4 h-4 text-primary animate-spin" aria-hidden="true" />
                </header>
                <div>
                  <p className="font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] text-primary">
                    Generating
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant tabular-nums">
                    {generationProgressPct}% carved
                  </p>
                </div>
              </article>
            </div>

            <div
              className="w-full h-1.5 bg-surface-container border border-outline-variant rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={generationProgressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Maze generation progress"
            >
              <div
                style={{ width: `${generationProgressPct}%` }}
                className="h-full bg-primary rounded-full transition-[width] duration-120"
              />
            </div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md items-stretch">
              <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Nodes Explored
                  </h3>
                  <GitBranch className="w-4 h-4 text-primary" aria-hidden="true" />
                </header>
                <div>
                  <p
                    className={`font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] tabular-nums ${
                      isSearching ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    {exploredCount}
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {isSearching || isPaused
                      ? 'Live counter'
                      : isSolved || isNoPath
                        ? 'Total cells visited'
                        : 'Awaiting start'}
                  </p>
                </div>
              </article>

              <article
                className={`bg-surface-container border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full ${
                  isSolved ? 'border-path' : 'border-outline-variant'
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Path Length
                  </h3>
                  <Route
                    className={`w-4 h-4 ${
                      isSearching || isPaused ? 'text-on-surface-variant' : 'text-path'
                    }`}
                    aria-hidden="true"
                  />
                </header>
                <div>
                  <p
                    className={`font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] tabular-nums ${
                      isSolved ? 'text-path' : 'text-on-surface'
                    }`}
                  >
                    {isSearching || isPaused
                      ? '...'
                      : isSolved
                        ? `${pathLength} steps`
                        : isNoPath
                          ? '0'
                          : '—'}
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {isSearching || isPaused
                      ? 'Computing route'
                      : isSolved
                        ? algoMeta.guaranteesShortest
                          ? 'Shortest route'
                          : 'Discovered route'
                        : isNoPath
                          ? 'No path exists'
                          : 'Steps in solution'}
                  </p>
                </div>
              </article>

              <article className="bg-surface-container border border-outline-variant rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full">
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Execution Time
                  </h3>
                  <Clock className="w-4 h-4 text-secondary" aria-hidden="true" />
                </header>
                <div>
                  <p className="font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] text-on-surface tabular-nums">
                    {executionTimeMs.toFixed(2)} ms
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {isSearching || isPaused
                      ? `${algoMeta.shortName} elapsed`
                      : isSolved || isNoPath
                        ? `${algoMeta.shortName} runtime`
                        : 'Solver runtime'}
                  </p>
                </div>
              </article>

              <article
                className={`bg-surface-container border rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-xs h-full ${
                  isSearching
                    ? 'border-secondary'
                    : isSolved
                      ? 'border-start'
                      : isNoPath
                        ? 'border-destination'
                        : 'border-outline-variant'
                }`}
              >
                <header className="flex items-center justify-between gap-gutter-sm">
                  <h3 className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Path Status
                  </h3>
                  {isSearching ? (
                    <Radar className="w-4 h-4 text-secondary" aria-hidden="true" />
                  ) : isNoPath ? (
                    <AlertCircle className="w-4 h-4 text-destination" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4 text-start" aria-hidden="true" />
                  )}
                </header>
                <div>
                  <p
                    className={`font-mono text-[26px] leading-[32px] font-semibold tracking-[-0.5px] ${
                      isSearching
                        ? 'text-secondary'
                        : isPaused
                          ? 'text-path'
                          : isNoPath
                            ? 'text-destination'
                            : 'text-start'
                    }`}
                  >
                    {isSearching
                      ? 'Searching'
                      : isPaused
                        ? 'Paused'
                        : isSolved
                          ? 'Path Found'
                          : isNoPath
                            ? 'No Path'
                            : 'Ready'}
                  </p>
                  <p className="font-body text-[12px] leading-[18px] text-on-surface-variant">
                    {isSearching
                      ? `${algoMeta.name} active`
                      : isSolved
                        ? 'Goal reached'
                        : isNoPath
                          ? 'Target blocked'
                          : `${algoMeta.shortName} selected`}
                  </p>
                </div>
              </article>
            </div>

            {/* Thin Progress Bar */}
            <div
              className="w-full h-1.5 bg-surface-container border border-outline-variant rounded-full overflow-hidden"
              role="progressbar"
              aria-valuenow={searchProgressPct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Search progress"
            >
              <div
                style={{ width: `${searchProgressPct}%` }}
                className={`h-full rounded-full transition-[width] duration-120 ${
                  isSolved
                    ? 'bg-start'
                    : isNoPath
                      ? 'bg-destination'
                      : isSearching || isPaused
                        ? 'bg-secondary'
                        : 'bg-primary'
                }`}
              />
            </div>
          </>
        )}
      </section>
    </main>
  );
}
