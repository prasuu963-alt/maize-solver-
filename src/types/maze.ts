export type GridSize = 21 | 31 | 41;

export type AlgorithmId = 'bfs' | 'dfs' | 'astar' | 'dijkstra';

export type SpeedPreset = 'slow' | 'normal' | 'fast' | 'instant';

export type EditTool = 'wall' | 'start' | 'end' | 'eraser';

export type WorkspaceView = 'visualizer' | 'comparison';

export type SimulationStatus =
  | 'ready'
  | 'generating'
  | 'searching'
  | 'paused'
  | 'solved'
  | 'no-path';

export interface Coord {
  r: number;
  c: number;
}

export interface SearchStep {
  visitedCell: Coord;
  frontierAdded: Coord[];
  frontierRemoved: Coord[];
  exploredCount: number;
}

export interface SearchResult {
  algorithm: AlgorithmId;
  found: boolean;
  steps: SearchStep[];
  path: Coord[];
  exploredCount: number;
  pathLength: number;
  computeTimeMs: number;
  optimal: boolean;
}

export interface GenerationStep {
  carvedCells: Coord[];
  frontier: Coord | null;
  progressPct: number;
}

export interface GenerationResult {
  finalGrid: number[][];
  steps: GenerationStep[];
  computeTimeMs: number;
}

export interface AlgorithmMeta {
  id: AlgorithmId;
  name: string;
  shortName: string;
  badgeLabel: string;
  badgeAccent: 'primary' | 'secondary' | 'start' | 'destination' | 'path';
  dataStructure: string;
  timeComplexity: string;
  spaceComplexity: string;
  complexityOrFormula: string;
  guaranteesShortest: boolean;
  sidebarDescription: string;
  comparisonDescription: string;
}

export interface BenchmarkEntry {
  algorithm: AlgorithmId;
  exploredCount: number;
  pathLength: number;
  found: boolean;
  runtimeMs: number;
}
