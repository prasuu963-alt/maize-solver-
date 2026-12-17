import { Play, RefreshCw } from 'lucide-react';
import type { AlgorithmId, BenchmarkEntry, GridSize } from '../types/maze';
import { ALGORITHMS, ALGORITHM_ORDER } from '../utils/mazeEngine';

interface AlgorithmComparisonViewProps {
  gridSize: GridSize;
  selectedAlgorithm: AlgorithmId;
  benchmarks: BenchmarkEntry[];
  onSelectAndVisualize: (algo: AlgorithmId) => void;
  onRerunBenchmark: () => void;
  onBackToVisualizer: () => void;
}

export function AlgorithmComparisonView({
  gridSize,
  selectedAlgorithm,
  benchmarks,
  onSelectAndVisualize,
  onRerunBenchmark,
  onBackToVisualizer,
}: AlgorithmComparisonViewProps) {
  const benchmarkById = new Map(benchmarks.map((b) => [b.algorithm, b]));

  // Find fewest nodes explored among optimal algorithms (or any found path)
  const solvedEntries = benchmarks.filter((b) => b.found);
  const minExplored =
    solvedEntries.length > 0
      ? Math.min(...solvedEntries.map((b) => b.exploredCount))
      : null;

  return (
    <main className="flex-1 p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-xl max-w-6xl mx-auto w-full">
      <div className="flex flex-wrap items-center justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-[28px] leading-[34px] md:text-[22px] md:leading-[28px] font-semibold tracking-[-0.3px] text-on-surface">
            Algorithm Information &amp; Comparison
          </h1>
          <p className="font-body text-[13px] leading-[20px] text-on-surface-variant max-w-prose">
            Compare traversal strategies, time and space complexity, and live benchmark results on your active {gridSize} × {gridSize} maze.
          </p>
        </div>

        <div className="flex items-center gap-gutter-sm">
          <button
            type="button"
            onClick={onRerunBenchmark}
            className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-surface-container-high text-on-surface border border-outline-variant hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-[13px] leading-[18px] font-medium transition-colors duration-150 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className="w-4 h-4 text-secondary" aria-hidden="true" />
            <span>Re-run Benchmark</span>
          </button>
          <button
            type="button"
            onClick={onBackToVisualizer}
            className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded bg-primary text-on-primary font-label text-[14px] leading-[20px] font-medium hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary transition-opacity duration-150 whitespace-nowrap cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>Open Visualizer</span>
          </button>
        </div>
      </div>

      {/* 4 Algorithm Summary Cards */}
      <section
        aria-label="Algorithm summaries"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch"
      >
        {ALGORITHM_ORDER.map((algoId) => {
          const meta = ALGORITHMS[algoId];
          const isHighlighted =
            algoId === 'astar' || selectedAlgorithm === algoId;
          const badgeColorClass =
            algoId === 'bfs'
              ? 'text-primary'
              : algoId === 'dfs'
                ? 'text-destination'
                : algoId === 'astar'
                  ? 'text-secondary'
                  : 'text-path';

          return (
            <button
              key={algoId}
              type="button"
              onClick={() => onSelectAndVisualize(algoId)}
              className={`text-left bg-surface-container border rounded-xl p-gutter-lg flex flex-col justify-between gap-gutter-md h-full transition-colors duration-150 hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary cursor-pointer ${
                selectedAlgorithm === algoId
                  ? 'border-primary'
                  : isHighlighted
                    ? 'border-secondary'
                    : 'border-outline-variant'
              }`}
            >
              <div className="flex flex-col gap-gutter-sm w-full">
                <div className="flex items-center justify-between gap-gutter-sm">
                  <span className="font-headline text-[15px] leading-[20px] font-semibold tracking-[-0.1px] text-on-surface">
                    {meta.shortName}
                  </span>
                  <span
                    className={`font-mono text-[11px] leading-[16px] font-medium bg-surface-container-high px-gutter-sm py-gutter-xs rounded-sm border border-outline-variant whitespace-nowrap ${badgeColorClass}`}
                  >
                    {meta.dataStructure}
                  </span>
                </div>
                <p className="font-body text-[12px] leading-[18px] text-on-surface-variant text-pretty">
                  {meta.comparisonDescription}
                </p>
              </div>

              <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between w-full">
                <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                  Shortest Path
                </span>
                <span
                  className={`font-label text-[12px] leading-[16px] font-medium ${
                    meta.guaranteesShortest ? 'text-start' : 'text-destination'
                  }`}
                >
                  {meta.guaranteesShortest ? 'Guaranteed' : 'Not Guaranteed'}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {/* Complexity & Benchmark Comparison Table */}
      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <h2 className="font-headline text-[18px] leading-[24px] font-semibold tracking-[-0.2px] text-on-surface">
            Complexity &amp; Benchmark Matrix ({gridSize} × {gridSize} Active Maze)
          </h2>
          <span className="font-mono text-[11px] leading-[16px] font-medium text-on-surface-variant">
            Click any algorithm row to launch in Visualizer
          </span>
        </div>

        <div className="w-full overflow-x-auto bg-surface-container border border-outline-variant rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Algorithm
                  </span>
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Time Complexity
                  </span>
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Space Complexity
                  </span>
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Nodes Explored
                  </span>
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Path Length
                  </span>
                </th>
                <th scope="col" className="px-gutter-lg py-gutter-md">
                  <span className="font-label text-[12px] leading-[16px] font-medium text-on-surface-variant">
                    Runtime
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {ALGORITHM_ORDER.map((algoId) => {
                const meta = ALGORITHMS[algoId];
                const result = benchmarkById.get(algoId);
                const isFewestNodes =
                  result?.found &&
                  minExplored !== null &&
                  result.exploredCount === minExplored;
                const isActiveRow = algoId === 'astar' || algoId === selectedAlgorithm;

                return (
                  <tr
                    key={algoId}
                    onClick={() => onSelectAndVisualize(algoId)}
                    className={`transition-colors duration-150 cursor-pointer ${
                      isActiveRow
                        ? 'bg-surface-container-high/80 hover:bg-surface-container-high'
                        : 'hover:bg-surface-container-high'
                    }`}
                  >
                    <td className="px-gutter-lg py-gutter-md">
                      <div className="flex items-center gap-gutter-sm">
                        <span className="font-label text-[14px] leading-[20px] font-medium text-on-surface whitespace-nowrap">
                          {meta.name}
                        </span>
                        {isFewestNodes && (
                          <span className="font-label text-[11px] leading-[14px] font-semibold text-on-secondary bg-secondary px-gutter-sm py-gutter-xs rounded-sm whitespace-nowrap">
                            Fewest Nodes
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`font-mono text-[13px] leading-[18px] font-medium whitespace-nowrap ${
                          algoId === 'astar' ? 'text-secondary' : 'text-primary'
                        }`}
                      >
                        {meta.timeComplexity}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span className="font-mono text-[13px] leading-[18px] font-medium text-on-surface-variant whitespace-nowrap">
                        {meta.spaceComplexity}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`font-mono text-[13px] leading-[18px] font-medium tabular-nums ${
                          isFewestNodes ? 'text-secondary' : 'text-on-surface'
                        }`}
                      >
                        {result ? result.exploredCount : '—'}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`font-mono text-[13px] leading-[18px] font-medium tabular-nums whitespace-nowrap ${
                          !result?.found
                            ? 'text-destination'
                            : meta.guaranteesShortest
                              ? 'text-start'
                              : 'text-destination'
                        }`}
                      >
                        {result
                          ? result.found
                            ? `${result.pathLength} steps`
                            : 'No path'
                          : '—'}
                      </span>
                    </td>
                    <td className="px-gutter-lg py-gutter-md">
                      <span
                        className={`font-mono text-[13px] leading-[18px] font-medium tabular-nums whitespace-nowrap ${
                          isFewestNodes ? 'text-secondary' : 'text-on-surface-variant'
                        }`}
                      >
                        {result ? `${result.runtimeMs.toFixed(2)} ms` : '—'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
