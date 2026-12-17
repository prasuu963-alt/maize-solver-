import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlgorithmComparisonView } from './components/AlgorithmComparisonView';
import { ControlSidebar } from './components/ControlSidebar';
import { MazeCanvasCard } from './components/MazeCanvasCard';
import { TopBar } from './components/TopBar';
import type {
  AlgorithmId,
  Coord,
  EditTool,
  GenerationResult,
  GridSize,
  SearchResult,
  SimulationStatus,
  SpeedPreset,
  WorkspaceView,
} from './types/maze';
import {
  cloneGrid,
  createEmptyMaze,
  createReferenceMaze,
  generateMazeSteps,
  getDefaultEndpoints,
  runBenchmarkSuite,
  runPathfinding,
} from './utils/mazeEngine';

const SPEED_CONFIG: Record<SpeedPreset, { delayMs: number; batchSize: number }> = {
  slow: { delayMs: 70, batchSize: 1 },
  normal: { delayMs: 26, batchSize: 1 },
  fast: { delayMs: 12, batchSize: 3 },
  instant: { delayMs: 0, batchSize: 99999 },
};

export default function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('visualizer');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [gridSize, setGridSize] = useState<GridSize>(21);
  const [grid, setGrid] = useState<number[][]>(() => createReferenceMaze(21));
  const [start, setStart] = useState<Coord>(() => getDefaultEndpoints(21).start);
  const [end, setEnd] = useState<Coord>(() => getDefaultEndpoints(21).end);

  const [algorithm, setAlgorithm] = useState<AlgorithmId>('bfs');
  const [speed, setSpeed] = useState<SpeedPreset>('normal');
  const [editTool, setEditTool] = useState<EditTool>('wall');
  const [status, setStatus] = useState<SimulationStatus>('ready');

  // Visualization overlays
  const [visitedSet, setVisitedSet] = useState<Set<string>>(() => new Set());
  const [frontierSet, setFrontierSet] = useState<Set<string>>(() => new Set());
  const [pathSet, setPathSet] = useState<Set<string>>(() => new Set());
  const [genFrontier, setGenFrontier] = useState<Coord | null>(null);

  // Telemetry state
  const [stepCount, setStepCount] = useState(0);
  const [exploredCount, setExploredCount] = useState(0);
  const [pathLength, setPathLength] = useState(0);
  const [executionTimeMs, setExecutionTimeMs] = useState(0);
  const [generationProgressPct, setGenerationProgressPct] = useState(0);
  const [searchProgressPct, setSearchProgressPct] = useState(0);
  const [benchmarkNonce, setBenchmarkNonce] = useState(0);

  // Mutable animation refs
  const timerRef = useRef<number | null>(null);
  const speedRef = useRef<SpeedPreset>(speed);
  const searchPlanRef = useRef<SearchResult | null>(null);
  const searchStepIdxRef = useRef(0);
  const pathStepIdxRef = useRef(0);
  const phaseRef = useRef<'search' | 'path'>('search');
  const visitedWorkRef = useRef<Set<string>>(new Set());
  const frontierWorkRef = useRef<Set<string>>(new Set());
  const pathWorkRef = useRef<Set<string>>(new Set());

  const genPlanRef = useRef<GenerationResult | null>(null);
  const genStepIdxRef = useRef(0);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  const stopAnimationTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => stopAnimationTimer();
  }, [stopAnimationTimer]);

  const clearVisualizationState = useCallback(() => {
    stopAnimationTimer();
    searchPlanRef.current = null;
    searchStepIdxRef.current = 0;
    pathStepIdxRef.current = 0;
    phaseRef.current = 'search';
    visitedWorkRef.current = new Set();
    frontierWorkRef.current = new Set();
    pathWorkRef.current = new Set();
    genPlanRef.current = null;
    genStepIdxRef.current = 0;

    setVisitedSet(new Set());
    setFrontierSet(new Set());
    setPathSet(new Set());
    setGenFrontier(null);
    setStepCount(0);
    setExploredCount(0);
    setPathLength(0);
    setExecutionTimeMs(0);
    setGenerationProgressPct(0);
    setSearchProgressPct(0);
    setStatus('ready');
  }, [stopAnimationTimer]);

  const applySolvedImmediately = useCallback(
    (plan: SearchResult) => {
      stopAnimationTimer();
      const allVisited = new Set<string>();
      for (const s of plan.steps) {
        allVisited.add(`${s.visitedCell.r},${s.visitedCell.c}`);
      }
      const fullPath = new Set<string>();
      for (const pt of plan.path) {
        fullPath.add(`${pt.r},${pt.c}`);
      }
      visitedWorkRef.current = allVisited;
      frontierWorkRef.current = new Set();
      pathWorkRef.current = fullPath;

      setVisitedSet(allVisited);
      setFrontierSet(new Set());
      setPathSet(fullPath);
      setStepCount(plan.steps.length);
      setExploredCount(plan.exploredCount);
      setPathLength(plan.pathLength);
      setExecutionTimeMs(plan.computeTimeMs);
      setSearchProgressPct(100);
      setStatus(plan.found ? 'solved' : 'no-path');
    },
    [stopAnimationTimer]
  );

  const tickSearchAnimation = useCallback(() => {
    const plan = searchPlanRef.current;
    if (!plan) return;

    const currentSpeed = speedRef.current;
    if (currentSpeed === 'instant') {
      applySolvedImmediately(plan);
      return;
    }

    const { delayMs, batchSize } = SPEED_CONFIG[currentSpeed];

    if (phaseRef.current === 'search') {
      const totalSteps = plan.steps.length;
      const limit = Math.min(totalSteps, searchStepIdxRef.current + batchSize);

      for (let i = searchStepIdxRef.current; i < limit; i++) {
        const step = plan.steps[i];
        const vKey = `${step.visitedCell.r},${step.visitedCell.c}`;
        visitedWorkRef.current.add(vKey);
        for (const rem of step.frontierRemoved) {
          frontierWorkRef.current.delete(`${rem.r},${rem.c}`);
        }
        for (const add of step.frontierAdded) {
          const aKey = `${add.r},${add.c}`;
          if (!visitedWorkRef.current.has(aKey)) {
            frontierWorkRef.current.add(aKey);
          }
        }
      }

      searchStepIdxRef.current = limit;
      const lastStep = plan.steps[limit - 1];
      const progress =
        totalSteps > 0
          ? Math.min(plan.found ? 88 : 100, Math.round((limit / totalSteps) * (plan.found ? 88 : 100)))
          : 100;

      setVisitedSet(new Set(visitedWorkRef.current));
      setFrontierSet(new Set(frontierWorkRef.current));
      setStepCount(limit);
      setExploredCount(lastStep ? lastStep.exploredCount : 0);
      setExecutionTimeMs(
        Number(((plan.computeTimeMs * limit) / Math.max(1, totalSteps)).toFixed(2))
      );
      setSearchProgressPct(progress);

      if (limit >= totalSteps) {
        frontierWorkRef.current.clear();
        setFrontierSet(new Set());
        if (plan.found && plan.path.length > 0) {
          phaseRef.current = 'path';
          pathStepIdxRef.current = 0;
          timerRef.current = window.setTimeout(tickSearchAnimation, delayMs);
        } else {
          setPathLength(0);
          setExecutionTimeMs(plan.computeTimeMs);
          setSearchProgressPct(100);
          setStatus('no-path');
        }
        return;
      }

      timerRef.current = window.setTimeout(tickSearchAnimation, delayMs);
    } else {
      // Animate shortest path cells
      const totalPath = plan.path.length;
      const pathBatch = Math.max(1, batchSize);
      const limit = Math.min(totalPath, pathStepIdxRef.current + pathBatch);

      for (let i = pathStepIdxRef.current; i < limit; i++) {
        const pt = plan.path[i];
        pathWorkRef.current.add(`${pt.r},${pt.c}`);
      }
      pathStepIdxRef.current = limit;

      setPathSet(new Set(pathWorkRef.current));
      setSearchProgressPct(88 + Math.round((limit / Math.max(1, totalPath)) * 12));

      if (limit >= totalPath) {
        setPathLength(plan.pathLength);
        setExecutionTimeMs(plan.computeTimeMs);
        setSearchProgressPct(100);
        setStatus('solved');
        return;
      }

      timerRef.current = window.setTimeout(tickSearchAnimation, Math.max(14, delayMs));
    }
  }, [applySolvedImmediately]);

  const startFreshSearch = useCallback(
    (algoOverride?: AlgorithmId) => {
      const activeAlgo = algoOverride ?? algorithm;
      clearVisualizationState();
      const plan = runPathfinding(activeAlgo, grid, start, end);
      searchPlanRef.current = plan;
      searchStepIdxRef.current = 0;
      pathStepIdxRef.current = 0;
      phaseRef.current = 'search';

      if (speedRef.current === 'instant') {
        applySolvedImmediately(plan);
        return;
      }

      setStatus('searching');
      const { delayMs } = SPEED_CONFIG[speedRef.current];
      timerRef.current = window.setTimeout(tickSearchAnimation, delayMs);
    },
    [algorithm, applySolvedImmediately, clearVisualizationState, end, grid, start, tickSearchAnimation]
  );

  const handleStartOrToggleSearch = useCallback(() => {
    if (status === 'generating') return;
    if (status === 'searching') {
      stopAnimationTimer();
      setStatus('paused');
      return;
    }
    if (status === 'paused') {
      if (speedRef.current === 'instant' && searchPlanRef.current) {
        applySolvedImmediately(searchPlanRef.current);
        return;
      }
      setStatus('searching');
      const { delayMs } = SPEED_CONFIG[speedRef.current];
      timerRef.current = window.setTimeout(tickSearchAnimation, delayMs);
      return;
    }
    startFreshSearch();
  }, [applySolvedImmediately, startFreshSearch, status, stopAnimationTimer, tickSearchAnimation]);

  const handleCompleteInstantly = useCallback(() => {
    if (status === 'generating') return;
    if ((status === 'searching' || status === 'paused') && searchPlanRef.current) {
      applySolvedImmediately(searchPlanRef.current);
      return;
    }
    const plan = runPathfinding(algorithm, grid, start, end);
    searchPlanRef.current = plan;
    applySolvedImmediately(plan);
  }, [algorithm, applySolvedImmediately, end, grid, start, status]);

  const tickGenerationAnimation = useCallback(() => {
    const genPlan = genPlanRef.current;
    if (!genPlan) return;

    const currentSpeed = speedRef.current;
    if (currentSpeed === 'instant') {
      stopAnimationTimer();
      setGrid(cloneGrid(genPlan.finalGrid));
      setGenFrontier(null);
      setGenerationProgressPct(100);
      setExecutionTimeMs(genPlan.computeTimeMs);
      setStatus('ready');
      return;
    }

    const totalSteps = genPlan.steps.length;
    const batch =
      currentSpeed === 'slow' ? 1 : currentSpeed === 'normal' ? 3 : 7;
    const delayMs =
      currentSpeed === 'slow' ? 38 : currentSpeed === 'normal' ? 18 : 10;

    const limit = Math.min(totalSteps, genStepIdxRef.current + batch);

    setGrid((prev) => {
      const next = cloneGrid(prev);
      for (let i = genStepIdxRef.current; i < limit; i++) {
        for (const cell of genPlan.steps[i].carvedCells) {
          next[cell.r][cell.c] = 0;
        }
      }
      return next;
    });

    genStepIdxRef.current = limit;
    const currentStep = genPlan.steps[limit - 1];
    setGenFrontier(currentStep?.frontier ?? null);
    setGenerationProgressPct(currentStep?.progressPct ?? 100);
    setExecutionTimeMs(
      Number(((genPlan.computeTimeMs * limit) / Math.max(1, totalSteps)).toFixed(2))
    );

    if (limit >= totalSteps) {
      setGrid(cloneGrid(genPlan.finalGrid));
      setGenFrontier(null);
      setGenerationProgressPct(100);
      setStatus('ready');
      return;
    }

    timerRef.current = window.setTimeout(tickGenerationAnimation, delayMs);
  }, [stopAnimationTimer]);

  const handleGenerateMaze = useCallback(() => {
    clearVisualizationState();
    const genPlan = generateMazeSteps(gridSize, start, end);
    genPlanRef.current = genPlan;
    genStepIdxRef.current = 0;

    if (speedRef.current === 'instant') {
      setGrid(cloneGrid(genPlan.finalGrid));
      setStatus('ready');
      return;
    }

    // Start with solid walls except start/end markers
    const blankWalls = Array.from({ length: gridSize }, () => Array(gridSize).fill(1));
    blankWalls[start.r][start.c] = 0;
    blankWalls[end.r][end.c] = 0;
    setGrid(blankWalls);
    setStatus('generating');
    timerRef.current = window.setTimeout(tickGenerationAnimation, 16);
  }, [clearVisualizationState, end, gridSize, start, tickGenerationAnimation]);

  const handleChangeGridSize = useCallback(
    (nextSize: GridSize) => {
      clearVisualizationState();
      const endpoints = getDefaultEndpoints(nextSize);
      setGridSize(nextSize);
      setStart(endpoints.start);
      setEnd(endpoints.end);
      setGrid(createReferenceMaze(nextSize));
    },
    [clearVisualizationState]
  );

  const handleClearBoard = useCallback(() => {
    clearVisualizationState();
    setGrid(createEmptyMaze(gridSize, start, end));
  }, [clearVisualizationState, end, gridSize, start]);

  const handleResetMaze = useCallback(() => {
    clearVisualizationState();
    const endpoints = getDefaultEndpoints(gridSize);
    setStart(endpoints.start);
    setEnd(endpoints.end);
    setGrid(createReferenceMaze(gridSize));
  }, [clearVisualizationState, gridSize]);

  const handleChangeAlgorithm = useCallback(
    (nextAlgo: AlgorithmId) => {
      clearVisualizationState();
      setAlgorithm(nextAlgo);
    },
    [clearVisualizationState]
  );

  const handleChangeSpeed = useCallback(
    (nextSpeed: SpeedPreset) => {
      setSpeed(nextSpeed);
      speedRef.current = nextSpeed;
      if (nextSpeed === 'instant' && status === 'searching' && searchPlanRef.current) {
        applySolvedImmediately(searchPlanRef.current);
      } else if (nextSpeed === 'instant' && status === 'generating' && genPlanRef.current) {
        stopAnimationTimer();
        setGrid(cloneGrid(genPlanRef.current.finalGrid));
        setGenFrontier(null);
        setGenerationProgressPct(100);
        setStatus('ready');
      }
    },
    [applySolvedImmediately, status, stopAnimationTimer]
  );

  const handleCellInteract = useCallback(
    (r: number, c: number, isInitialPress: boolean) => {
      if (status === 'searching' || status === 'generating' || status === 'paused') return;

      // Editing clears any prior path overlay so grid remains clean
      if (status === 'solved' || status === 'no-path') {
        clearVisualizationState();
      }

      const isStart = r === start.r && c === start.c;
      const isEnd = r === end.r && c === end.c;

      if (editTool === 'start') {
        if (isEnd) return;
        setStart({ r, c });
        setGrid((prev) => {
          if (prev[r][c] === 0) return prev;
          const next = cloneGrid(prev);
          next[r][c] = 0;
          return next;
        });
        return;
      }

      if (editTool === 'end') {
        if (isStart) return;
        setEnd({ r, c });
        setGrid((prev) => {
          if (prev[r][c] === 0) return prev;
          const next = cloneGrid(prev);
          next[r][c] = 0;
          return next;
        });
        return;
      }

      if (isStart || isEnd) return;

      setGrid((prev) => {
        const next = cloneGrid(prev);
        if (editTool === 'eraser') {
          if (next[r][c] === 0) return prev;
          next[r][c] = 0;
        } else {
          // Wall brush: toggle on single click, paint walls while dragging
          next[r][c] = isInitialPress ? (prev[r][c] === 1 ? 0 : 1) : 1;
        }
        return next;
      });
    },
    [clearVisualizationState, editTool, end.c, end.r, start.c, start.r, status]
  );

  const handleExportMaze = useCallback(() => {
    const payload = {
      name: 'MazeLab Export',
      gridSize,
      start,
      end,
      algorithm,
      grid,
      solutionPath:
        status === 'solved' && searchPlanRef.current ? searchPlanRef.current.path : [],
      exportedAt: new Date().toISOString(),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `mazelab-${gridSize}x${gridSize}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }, [algorithm, end, grid, gridSize, start, status]);

  const benchmarks = useMemo(() => {
    void benchmarkNonce;
    return runBenchmarkSuite(grid, start, end);
  }, [benchmarkNonce, end, grid, start]);

  const handleSelectAndVisualizeFromComparison = useCallback(
    (selectedAlgo: AlgorithmId) => {
      setAlgorithm(selectedAlgo);
      setActiveView('visualizer');
      clearVisualizationState();
      const plan = runPathfinding(selectedAlgo, grid, start, end);
      searchPlanRef.current = plan;
      searchStepIdxRef.current = 0;
      pathStepIdxRef.current = 0;
      phaseRef.current = 'search';

      if (speedRef.current === 'instant') {
        applySolvedImmediately(plan);
      } else {
        setStatus('searching');
        const { delayMs } = SPEED_CONFIG[speedRef.current];
        timerRef.current = window.setTimeout(tickSearchAnimation, delayMs);
      }
    },
    [applySolvedImmediately, clearVisualizationState, end, grid, start, tickSearchAnimation]
  );

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body">
      <TopBar
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          setMobileSidebarOpen(false);
        }}
        status={status}
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
        showSidebarToggle={activeView === 'visualizer'}
      />

      {activeView === 'visualizer' ? (
        <div className="flex-1 flex flex-col lg:flex-row">
          <ControlSidebar
            gridSize={gridSize}
            onChangeGridSize={handleChangeGridSize}
            onGenerateMaze={handleGenerateMaze}
            onClearBoard={handleClearBoard}
            onResetMaze={handleResetMaze}
            algorithm={algorithm}
            onChangeAlgorithm={handleChangeAlgorithm}
            speed={speed}
            onChangeSpeed={handleChangeSpeed}
            onStartOrToggleSearch={handleStartOrToggleSearch}
            onCompleteInstantly={handleCompleteInstantly}
            editTool={editTool}
            onChangeEditTool={setEditTool}
            status={status}
            frontierCount={frontierSet.size}
            visitedCount={visitedSet.size}
            mobileOpen={mobileSidebarOpen}
            onCloseMobile={() => setMobileSidebarOpen(false)}
          />

          <MazeCanvasCard
            gridSize={gridSize}
            grid={grid}
            start={start}
            end={end}
            visitedSet={visitedSet}
            frontierSet={frontierSet}
            pathSet={pathSet}
            genFrontier={genFrontier}
            status={status}
            algorithm={algorithm}
            editTool={editTool}
            stepCount={stepCount}
            exploredCount={exploredCount}
            pathLength={pathLength}
            executionTimeMs={executionTimeMs}
            generationProgressPct={generationProgressPct}
            searchProgressPct={searchProgressPct}
            onCellInteract={handleCellInteract}
            onExportMaze={handleExportMaze}
            onResetVisualization={clearVisualizationState}
          />
        </div>
      ) : (
        <AlgorithmComparisonView
          gridSize={gridSize}
          selectedAlgorithm={algorithm}
          benchmarks={benchmarks}
          onSelectAndVisualize={handleSelectAndVisualizeFromComparison}
          onRerunBenchmark={() => setBenchmarkNonce((n) => n + 1)}
          onBackToVisualizer={() => setActiveView('visualizer')}
        />
      )}
    </div>
  );
}
