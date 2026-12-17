import type {
  AlgorithmId,
  AlgorithmMeta,
  BenchmarkEntry,
  Coord,
  GenerationResult,
  GenerationStep,
  GridSize,
  SearchResult,
  SearchStep,
} from '../types/maze';

export const ALGORITHMS: Record<AlgorithmId, AlgorithmMeta> = {
  bfs: {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    shortName: 'BFS',
    badgeLabel: 'Unweighted Shortest',
    badgeAccent: 'primary',
    dataStructure: 'Queue',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    complexityOrFormula: 'O(V + E)',
    guaranteesShortest: true,
    sidebarDescription:
      'Explores neighbors layer by layer from the start node, guaranteeing the shortest path on unweighted grids.',
    comparisonDescription:
      'Expands uniformly in concentric rings from the start cell. Always finds the shortest path on unweighted grids.',
  },
  dfs: {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    shortName: 'DFS',
    badgeLabel: 'Deep Exploration',
    badgeAccent: 'destination',
    dataStructure: 'Stack',
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    complexityOrFormula: 'O(V + E)',
    guaranteesShortest: false,
    sidebarDescription:
      'Follows each branch as deep as possible before backtracking; does not guarantee shortest path.',
    comparisonDescription:
      'Plunges down a single corridor until hitting a dead end, then backtracks. Fast memory footprint, non-optimal route.',
  },
  astar: {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A* Search',
    badgeLabel: 'Heuristic Guided',
    badgeAccent: 'secondary',
    dataStructure: 'Min-Heap + h',
    timeComplexity: 'O(E log V)',
    spaceComplexity: 'O(V)',
    complexityOrFormula: 'f(n) = g + h',
    guaranteesShortest: true,
    sidebarDescription:
      'Combines exact cost from start with Manhattan distance heuristic to steer toward the destination.',
    comparisonDescription:
      'Uses Manhattan distance heuristic to steer toward the goal, exploring significantly fewer nodes than BFS or Dijkstra.',
  },
  dijkstra: {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: "Dijkstra's",
    badgeLabel: 'Optimal Path Guaranteed',
    badgeAccent: 'start',
    dataStructure: 'Priority Queue',
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    complexityOrFormula: 'O((V+E) log V)',
    guaranteesShortest: true,
    sidebarDescription:
      'Expands nodes in order of cumulative distance from start, guaranteeing the shortest weighted or unweighted route.',
    comparisonDescription:
      'Tracks cumulative edge cost from the origin. Equivalent to BFS when all grid edges have uniform weight 1.',
  },
};

export const ALGORITHM_ORDER: AlgorithmId[] = ['bfs', 'dfs', 'astar', 'dijkstra'];

// Exact 21x21 reference maze from the MazeLab specification (1 = wall, 0 = open)
export const REFERENCE_MAZE_21: number[][] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
  [1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1],
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1],
  [1, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 0, 1],
  [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
];

export function getDefaultEndpoints(size: GridSize): { start: Coord; end: Coord } {
  return {
    start: { r: 1, c: 1 },
    end: { r: size - 2, c: size - 2 },
  };
}

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

export function createReferenceMaze(size: GridSize): number[][] {
  if (size === 21) {
    return cloneGrid(REFERENCE_MAZE_21);
  }
  const { start, end } = getDefaultEndpoints(size);
  const { finalGrid } = generateMazeSteps(size, start, end, size * 7919 + 42);
  return finalGrid;
}

export function createEmptyMaze(size: GridSize, start: Coord, end: Coord): number[][] {
  const grid: number[][] = [];
  for (let r = 0; r < size; r++) {
    const row: number[] = [];
    for (let c = 0; c < size; c++) {
      const isBorder = r === 0 || c === 0 || r === size - 1 || c === size - 1;
      row.push(isBorder ? 1 : 0);
    }
    grid.push(row);
  }
  grid[start.r][start.c] = 0;
  grid[end.r][end.c] = 0;
  return grid;
}

export function countGridStats(grid: number[][]): {
  walls: number;
  open: number;
  total: number;
  densityPct: number;
} {
  let walls = 0;
  let open = 0;
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] === 1) walls++;
      else open++;
    }
  }
  const total = walls + open;
  const densityPct = total > 0 ? (walls / total) * 100 : 0;
  return { walls, open, total, densityPct };
}

export function generateMazeSteps(
  size: GridSize,
  start: Coord,
  end: Coord,
  seed?: number
): GenerationResult {
  const t0 = performance.now();
  const rng = seed !== undefined ? createSeededRng(seed) : Math.random;

  // Start with all walls
  const grid: number[][] = Array.from({ length: size }, () => Array(size).fill(1));
  const steps: GenerationStep[] = [];

  // Snap start to odd coordinates for recursive backtracker lattice
  const originR = start.r % 2 === 1 ? start.r : Math.max(1, Math.min(size - 2, start.r + 1));
  const originC = start.c % 2 === 1 ? start.c : Math.max(1, Math.min(size - 2, start.c + 1));

  const totalOddCells = Math.pow(Math.floor((size - 1) / 2), 2);
  let carvedOddCount = 0;

  const stack: Coord[] = [{ r: originR, c: originC }];
  grid[originR][originC] = 0;
  carvedOddCount++;

  steps.push({
    carvedCells: [{ r: originR, c: originC }],
    frontier: { r: originR, c: originC },
    progressPct: Math.min(100, Math.round((carvedOddCount / totalOddCells) * 100)),
  });

  const dirs = [
    [-2, 0],
    [2, 0],
    [0, -2],
    [0, 2],
  ];

  while (stack.length > 0) {
    const curr = stack[stack.length - 1];
    const candidates: { nr: number; nc: number; mr: number; mc: number }[] = [];

    for (const [dr, dc] of dirs) {
      const nr = curr.r + dr;
      const nc = curr.c + dc;
      if (nr > 0 && nr < size - 1 && nc > 0 && nc < size - 1 && grid[nr][nc] === 1) {
        candidates.push({
          nr,
          nc,
          mr: curr.r + dr / 2,
          mc: curr.c + dc / 2,
        });
      }
    }

    if (candidates.length > 0) {
      const pick = candidates[Math.floor(rng() * candidates.length)];
      grid[pick.mr][pick.mc] = 0;
      grid[pick.nr][pick.nc] = 0;
      carvedOddCount++;
      stack.push({ r: pick.nr, c: pick.nc });

      steps.push({
        carvedCells: [
          { r: pick.mr, c: pick.mc },
          { r: pick.nr, c: pick.nc },
        ],
        frontier: { r: pick.nr, c: pick.nc },
        progressPct: Math.min(96, Math.round((carvedOddCount / totalOddCells) * 96)),
      });
    } else {
      stack.pop();
    }
  }

  // Braid ~7% of interior walls adjacent to open corridors so algorithms (DFS vs BFS vs A*) show distinct branching trade-offs
  const braidChanges: Coord[] = [];
  for (let r = 1; r < size - 1; r++) {
    for (let c = 1; c < size - 1; c++) {
      if (grid[r][c] === 1) {
        const horizOpen = grid[r][c - 1] === 0 && grid[r][c + 1] === 0 && grid[r - 1][c] === 1 && grid[r + 1][c] === 1;
        const vertOpen = grid[r - 1][c] === 0 && grid[r + 1][c] === 0 && grid[r][c - 1] === 1 && grid[r][c + 1] === 1;
        if ((horizOpen || vertOpen) && rng() < 0.08) {
          grid[r][c] = 0;
          braidChanges.push({ r, c });
        }
      }
    }
  }

  // Guarantee start and end cells and at least one neighbor are open
  const ensureEndpointOpen = (pt: Coord) => {
    if (grid[pt.r][pt.c] === 1) {
      grid[pt.r][pt.c] = 0;
      braidChanges.push({ r: pt.r, c: pt.c });
    }
    const adj = [
      { r: pt.r + 1, c: pt.c },
      { r: pt.r - 1, c: pt.c },
      { r: pt.r, c: pt.c + 1 },
      { r: pt.r, c: pt.c - 1 },
    ].filter((n) => n.r > 0 && n.r < size - 1 && n.c > 0 && n.c < size - 1);
    if (adj.length > 0 && adj.every((n) => grid[n.r][n.c] === 1)) {
      const openPick = adj[0];
      grid[openPick.r][openPick.c] = 0;
      braidChanges.push(openPick);
    }
  };

  ensureEndpointOpen(start);
  ensureEndpointOpen(end);

  if (braidChanges.length > 0) {
    steps.push({
      carvedCells: braidChanges,
      frontier: null,
      progressPct: 100,
    });
  } else if (steps.length > 0) {
    steps[steps.length - 1].frontier = null;
    steps[steps.length - 1].progressPct = 100;
  }

  const computeTimeMs = Math.max(0.12, performance.now() - t0);
  return { finalGrid: grid, steps, computeTimeMs };
}

class MinHeap<T> {
  private data: { item: T; priority: number; tie: number }[] = [];

  get size(): number {
    return this.data.length;
  }

  push(item: T, priority: number, tie = 0): void {
    this.data.push({ item, priority, tie });
    this.bubbleUp(this.data.length - 1);
  }

  pop(): T | undefined {
    if (this.data.length === 0) return undefined;
    const top = this.data[0].item;
    const last = this.data.pop()!;
    if (this.data.length > 0) {
      this.data[0] = last;
      this.sinkDown(0);
    }
    return top;
  }

  private bubbleUp(idx: number): void {
    const node = this.data[idx];
    while (idx > 0) {
      const parentIdx = (idx - 1) >> 1;
      const parent = this.data[parentIdx];
      if (
        node.priority < parent.priority ||
        (node.priority === parent.priority && node.tie < parent.tie)
      ) {
        this.data[idx] = parent;
        idx = parentIdx;
      } else {
        break;
      }
    }
    this.data[idx] = node;
  }

  private sinkDown(idx: number): void {
    const len = this.data.length;
    const node = this.data[idx];
    while (true) {
      const left = (idx << 1) + 1;
      const right = left + 1;
      let smallest = idx;

      if (left < len && this.compare(this.data[left], this.data[smallest]) < 0) {
        smallest = left;
      }
      if (right < len && this.compare(this.data[right], this.data[smallest]) < 0) {
        smallest = right;
      }
      if (smallest === idx) break;
      this.data[idx] = this.data[smallest];
      idx = smallest;
    }
    this.data[idx] = node;
  }

  private compare(
    a: { priority: number; tie: number },
    b: { priority: number; tie: number }
  ): number {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.tie - b.tie;
  }
}

const CARDINAL_DIRS: readonly [number, number][] = [
  [0, 1],
  [1, 0],
  [0, -1],
  [-1, 0],
];

export function runPathfinding(
  algorithm: AlgorithmId,
  grid: number[][],
  start: Coord,
  end: Coord
): SearchResult {
  const rows = grid.length;
  const cols = grid[0]?.length ?? 0;
  const total = rows * cols;
  const idx = (r: number, c: number) => r * cols + c;
  const coordOf = (i: number): Coord => ({ r: Math.floor(i / cols), c: i % cols });

  const startIdx = idx(start.r, start.c);
  const endIdx = idx(end.r, end.c);

  const visited = new Uint8Array(total);
  const inFrontier = new Uint8Array(total);
  const parent = new Int32Array(total).fill(-1);
  const dist = new Int32Array(total).fill(1e9);

  const steps: SearchStep[] = [];
  let exploredCount = 0;
  let found = false;

  const t0 = performance.now();

  if (algorithm === 'bfs') {
    const queue: number[] = [startIdx];
    let head = 0;
    inFrontier[startIdx] = 1;
    dist[startIdx] = 0;

    while (head < queue.length) {
      const curr = queue[head++];
      if (visited[curr]) continue;
      visited[curr] = 1;
      inFrontier[curr] = 0;
      exploredCount++;

      const currCoord = coordOf(curr);
      const added: Coord[] = [];

      if (curr === endIdx) {
        found = true;
        steps.push({
          visitedCell: currCoord,
          frontierAdded: [],
          frontierRemoved: [currCoord],
          exploredCount,
        });
        break;
      }

      for (const [dr, dc] of CARDINAL_DIRS) {
        const nr = currCoord.r + dr;
        const nc = currCoord.c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === 1) continue;
        const nIdx = idx(nr, nc);
        if (!visited[nIdx] && !inFrontier[nIdx]) {
          inFrontier[nIdx] = 1;
          parent[nIdx] = curr;
          dist[nIdx] = dist[curr] + 1;
          queue.push(nIdx);
          added.push({ r: nr, c: nc });
        }
      }

      steps.push({
        visitedCell: currCoord,
        frontierAdded: added,
        frontierRemoved: [currCoord],
        exploredCount,
      });
    }
  } else if (algorithm === 'dfs') {
    const stack: number[] = [startIdx];
    inFrontier[startIdx] = 1;

    while (stack.length > 0) {
      const curr = stack.pop()!;
      if (visited[curr]) continue;
      visited[curr] = 1;
      inFrontier[curr] = 0;
      exploredCount++;

      const currCoord = coordOf(curr);
      const added: Coord[] = [];

      if (curr === endIdx) {
        found = true;
        steps.push({
          visitedCell: currCoord,
          frontierAdded: [],
          frontierRemoved: [currCoord],
          exploredCount,
        });
        break;
      }

      // Push neighbors in reverse so standard East/South/West/North feels natural
      for (let d = CARDINAL_DIRS.length - 1; d >= 0; d--) {
        const [dr, dc] = CARDINAL_DIRS[d];
        const nr = currCoord.r + dr;
        const nc = currCoord.c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === 1) continue;
        const nIdx = idx(nr, nc);
        if (!visited[nIdx]) {
          parent[nIdx] = curr;
          stack.push(nIdx);
          if (!inFrontier[nIdx]) {
            inFrontier[nIdx] = 1;
            added.push({ r: nr, c: nc });
          }
        }
      }

      steps.push({
        visitedCell: currCoord,
        frontierAdded: added,
        frontierRemoved: [currCoord],
        exploredCount,
      });
    }
  } else if (algorithm === 'astar') {
    const heap = new MinHeap<number>();
    const manhattan = (r: number, c: number) => Math.abs(end.r - r) + Math.abs(end.c - c);

    dist[startIdx] = 0;
    const h0 = manhattan(start.r, start.c);
    heap.push(startIdx, h0, h0);
    inFrontier[startIdx] = 1;

    while (heap.size > 0) {
      const curr = heap.pop()!;
      if (visited[curr]) continue;
      visited[curr] = 1;
      inFrontier[curr] = 0;
      exploredCount++;

      const currCoord = coordOf(curr);
      const added: Coord[] = [];

      if (curr === endIdx) {
        found = true;
        steps.push({
          visitedCell: currCoord,
          frontierAdded: [],
          frontierRemoved: [currCoord],
          exploredCount,
        });
        break;
      }

      for (const [dr, dc] of CARDINAL_DIRS) {
        const nr = currCoord.r + dr;
        const nc = currCoord.c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === 1) continue;
        const nIdx = idx(nr, nc);
        if (visited[nIdx]) continue;

        const tentativeG = dist[curr] + 1;
        if (tentativeG < dist[nIdx]) {
          dist[nIdx] = tentativeG;
          parent[nIdx] = curr;
          const h = manhattan(nr, nc);
          heap.push(nIdx, tentativeG + h, h);
          if (!inFrontier[nIdx]) {
            inFrontier[nIdx] = 1;
            added.push({ r: nr, c: nc });
          }
        }
      }

      steps.push({
        visitedCell: currCoord,
        frontierAdded: added,
        frontierRemoved: [currCoord],
        exploredCount,
      });
    }
  } else {
    // Dijkstra's Algorithm
    const heap = new MinHeap<number>();
    dist[startIdx] = 0;
    heap.push(startIdx, 0, 0);
    inFrontier[startIdx] = 1;

    while (heap.size > 0) {
      const curr = heap.pop()!;
      if (visited[curr]) continue;
      visited[curr] = 1;
      inFrontier[curr] = 0;
      exploredCount++;

      const currCoord = coordOf(curr);
      const added: Coord[] = [];

      if (curr === endIdx) {
        found = true;
        steps.push({
          visitedCell: currCoord,
          frontierAdded: [],
          frontierRemoved: [currCoord],
          exploredCount,
        });
        break;
      }

      for (const [dr, dc] of CARDINAL_DIRS) {
        const nr = currCoord.r + dr;
        const nc = currCoord.c + dc;
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
        if (grid[nr][nc] === 1) continue;
        const nIdx = idx(nr, nc);
        if (visited[nIdx]) continue;

        const tentativeG = dist[curr] + 1;
        if (tentativeG < dist[nIdx]) {
          dist[nIdx] = tentativeG;
          parent[nIdx] = curr;
          heap.push(nIdx, tentativeG, nIdx);
          if (!inFrontier[nIdx]) {
            inFrontier[nIdx] = 1;
            added.push({ r: nr, c: nc });
          }
        }
      }

      steps.push({
        visitedCell: currCoord,
        frontierAdded: added,
        frontierRemoved: [currCoord],
        exploredCount,
      });
    }
  }

  const elapsedMs = performance.now() - t0;

  // Reconstruct path from start to end
  const path: Coord[] = [];
  if (found) {
    let curr = endIdx;
    while (curr !== -1) {
      path.push(coordOf(curr));
      if (curr === startIdx) break;
      curr = parent[curr];
    }
    path.reverse();
  }

  // pathLength is number of steps (edges), matching Stitch design (40 steps for 21x21 reference maze)
  const pathLength = found ? Math.max(0, path.length - 1) : 0;

  return {
    algorithm,
    found,
    steps,
    path,
    exploredCount,
    pathLength,
    computeTimeMs: Math.max(0.05, Number(elapsedMs.toFixed(2))),
    optimal: ALGORITHMS[algorithm].guaranteesShortest,
  };
}

export function runBenchmarkSuite(
  grid: number[][],
  start: Coord,
  end: Coord
): BenchmarkEntry[] {
  return ALGORITHM_ORDER.map((algo) => {
    // Run multiple iterations when grid is small to obtain stable sub-millisecond timing
    const iterations = grid.length <= 21 ? 15 : 6;
    const t0 = performance.now();
    let result: SearchResult | null = null;
    for (let i = 0; i < iterations; i++) {
      result = runPathfinding(algo, grid, start, end);
    }
    const avgMs = (performance.now() - t0) / iterations;
    return {
      algorithm: algo,
      exploredCount: result!.exploredCount,
      pathLength: result!.pathLength,
      found: result!.found,
      runtimeMs: Math.max(0.02, Number(avgMs.toFixed(2))),
    };
  });
}
