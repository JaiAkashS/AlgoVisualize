import React, { useState, useEffect, useRef, useCallback } from 'react';
import { getBubbleSortAnimations } from './algorithms/bubbleSort';
import { getSelectionSortAnimations } from './algorithms/selectionSort';
import { getInsertionSortAnimations } from './algorithms/insertionSort';
import { getMergeSortAnimations } from './algorithms/mergeSort';
import { getQuickSortAnimations } from './algorithms/quickSort';

// ─── Color tokens ─────────────────────────────────────────────────────────
const BAR_COLORS = {
  default:   '#6366f1',
  compare:   '#f59e0b',
  swap:      '#ef4444',
  sorted:    '#22c55e',
  pivot:     '#a855f7',
  overwrite: '#f97316',
};

const ALGORITHMS = {
  'Bubble Sort':    { fn: getBubbleSortAnimations,    complexity: 'O(n²)',      space: 'O(1)' },
  'Selection Sort': { fn: getSelectionSortAnimations, complexity: 'O(n²)',      space: 'O(1)' },
  'Insertion Sort': { fn: getInsertionSortAnimations, complexity: 'O(n²)',      space: 'O(1)' },
  'Merge Sort':     { fn: getMergeSortAnimations,     complexity: 'O(n log n)', space: 'O(n)' },
  'Quick Sort':     { fn: getQuickSortAnimations,     complexity: 'O(n log n)', space: 'O(log n)' },
};

const SPEED_MAP = { Slow: 180, Medium: 60, Fast: 10, Ludicrous: 1 };

function generateArray(size, min = 6, max = 96) {
  return Array.from({ length: size }, () =>
    Math.floor(Math.random() * (max - min + 1)) + min
  );
}

function App() {
  const [arraySize, setArraySize]     = useState(60);
  const [array, setArray]             = useState(() => generateArray(60));
  const [barColors, setBarColors]     = useState({});
  const [algorithm, setAlgorithm]     = useState('Bubble Sort');
  const [speed, setSpeed]             = useState('Medium');
  const [isSorting, setIsSorting]     = useState(false);
  const [isSorted, setIsSorted]       = useState(false);
  const [stepCount, setStepCount]     = useState(0);
  const [comparisons, setComparisons] = useState(0);
  const timeouts = useRef([]);

  const clearTimeouts = useCallback(() => {
    timeouts.current.forEach(clearTimeout);
    timeouts.current = [];
  }, []);

  const resetArray = useCallback((size = arraySize) => {
    clearTimeouts();
    setIsSorting(false);
    setIsSorted(false);
    setBarColors({});
    setStepCount(0);
    setComparisons(0);
    setArray(generateArray(size));
  }, [arraySize, clearTimeouts]);

  useEffect(() => {
    resetArray(arraySize);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [arraySize]);

  const runSort = useCallback(() => {
    if (isSorting) return;
    clearTimeouts();
    setIsSorting(true);
    setIsSorted(false);
    setStepCount(0);
    setComparisons(0);

    const { fn } = ALGORITHMS[algorithm];
    const animations = fn(array);
    const delay = SPEED_MAP[speed];
    let cmpCount = 0;

    animations.forEach((anim, i) => {
      const t = setTimeout(() => {
        const [type, a, b] = anim;

        if (type === 'compare') {
          cmpCount++;
          setComparisons(cmpCount);
          setBarColors(prev => ({ ...prev, [a]: 'compare', [b]: 'compare' }));
          setStepCount(s => s + 1);
        } else if (type === 'revert') {
          setBarColors(prev => {
            const next = { ...prev };
            if (next[a] !== 'sorted') delete next[a];
            if (next[b] !== 'sorted') delete next[b];
            return next;
          });
        } else if (type === 'swap') {
          setArray(prev => {
            const next = [...prev];
            [next[a], next[b]] = [next[b], next[a]];
            return next;
          });
          setBarColors(prev => ({ ...prev, [a]: 'swap', [b]: 'swap' }));
          setStepCount(s => s + 1);
        } else if (type === 'overwrite') {
          setArray(prev => {
            const next = [...prev];
            next[a] = b;
            return next;
          });
          setBarColors(prev => ({ ...prev, [a]: 'overwrite' }));
          setStepCount(s => s + 1);
        } else if (type === 'sorted') {
          setBarColors(prev => ({ ...prev, [a]: 'sorted' }));
        } else if (type === 'pivot') {
          setBarColors(prev => ({ ...prev, [a]: 'pivot' }));
        } else if (type === 'unpivot') {
          setBarColors(prev => {
            const next = { ...prev };
            delete next[a];
            return next;
          });
        }

        if (i === animations.length - 1) {
          setTimeout(() => {
            setBarColors(
              Object.fromEntries(
                Array.from({ length: array.length }, (_, idx) => [idx, 'sorted'])
              )
            );
            setIsSorted(true);
            setIsSorting(false);
          }, delay + 80);
        }
      }, i * delay);
      timeouts.current.push(t);
    });
  }, [algorithm, array, clearTimeouts, isSorting, speed]);

  const barWidth = Math.max(2, Math.floor(Math.min(900, window.innerWidth - 320) / arraySize) - 1);

  return (
    <div className="min-h-screen bg-[#0f0f13] text-white flex flex-col font-mono">

      {/* ── Navbar ─────────────────────────────────────────────────── */}
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between bg-[#12121a] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-sm font-bold select-none">
            AV
          </div>
          <span className="text-lg font-bold tracking-tight">AlgoVisualize</span>
          <span className="text-xs text-white/30 hidden sm:inline">/ sorting</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40">
          <span className="w-2 h-2 rounded-full bg-green-500 inline-block animate-pulse" />
          Sorting Algorithms
        </div>
      </header>

      <div className="flex flex-col lg:flex-row flex-1 overflow-hidden">

        {/* ── Sidebar ──────────────────────────────────────────────── */}
        <aside className="w-full lg:w-72 bg-[#12121a] border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col gap-5 shrink-0 overflow-y-auto">

          {/* Algorithm Picker */}
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest mb-2">
              Algorithm
            </p>
            {Object.keys(ALGORITHMS).map(name => (
              <button
                key={name}
                onClick={() => { if (!isSorting) { setAlgorithm(name); resetArray(); } }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm mb-1 transition-all
                  ${algorithm === name
                    ? 'bg-indigo-600 text-white font-semibold'
                    : 'text-white/60 hover:bg-white/5 hover:text-white'}
                  ${isSorting ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                {name}
              </button>
            ))}
          </div>

          {/* Complexity */}
          <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-xs space-y-1.5">
            <p className="text-white/40 uppercase tracking-widest text-[10px] mb-1">Complexity</p>
            <div className="flex justify-between">
              <span className="text-white/50">Time</span>
              <span className="text-amber-400 font-semibold">{ALGORITHMS[algorithm].complexity}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Space</span>
              <span className="text-cyan-400 font-semibold">{ALGORITHMS[algorithm].space}</span>
            </div>
          </div>

          {/* Array Size */}
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest mb-2">
              Array Size — <span className="text-indigo-400">{arraySize}</span>
            </p>
            <input
              type="range" min="10" max="150" value={arraySize}
              onChange={e => setArraySize(Number(e.target.value))}
              disabled={isSorting}
              className="w-full accent-indigo-500 disabled:opacity-40 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-white/30 mt-0.5">
              <span>10</span><span>150</span>
            </div>
          </div>

          {/* Speed */}
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest mb-2">
              Speed
            </p>
            <div className="grid grid-cols-2 gap-1">
              {Object.keys(SPEED_MAP).map(s => (
                <button
                  key={s}
                  onClick={() => !isSorting && setSpeed(s)}
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-all
                    ${speed === s ? 'bg-indigo-600 text-white' : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'}
                    ${isSorting ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Stats */}
          <div className="rounded-lg bg-white/5 border border-white/10 p-3 text-xs space-y-1.5">
            <p className="text-white/40 uppercase tracking-widest text-[10px] mb-1">Live Stats</p>
            <div className="flex justify-between">
              <span className="text-white/50">Steps</span>
              <span className="text-white tabular-nums font-bold">{stepCount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Comparisons</span>
              <span className="text-white tabular-nums font-bold">{comparisons.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-white/50">Status</span>
              <span className={
                isSorted ? 'text-green-400 font-bold'
                : isSorting ? 'text-amber-400 font-bold'
                : 'text-white/30'
              }>
                {isSorted ? 'Sorted ✓' : isSorting ? 'Sorting…' : 'Idle'}
              </span>
            </div>
          </div>

          {/* Legend */}
          <div>
            <p className="text-[10px] font-semibold text-white/40 uppercase tracking-widest mb-2">Legend</p>
            <div className="space-y-1.5">
              {[
                { label: 'Default',   color: BAR_COLORS.default },
                { label: 'Comparing', color: BAR_COLORS.compare },
                { label: 'Swapping',  color: BAR_COLORS.swap },
                { label: 'Sorted',    color: BAR_COLORS.sorted },
                { label: 'Pivot',     color: BAR_COLORS.pivot },
              ].map(({ label, color }) => (
                <div key={label} className="flex items-center gap-2 text-xs text-white/60">
                  <span className="w-3 h-3 rounded-sm shrink-0" style={{ backgroundColor: color }} />
                  {label}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1" />

          {/* Buttons */}
          <div className="space-y-2">
            <button
              onClick={runSort}
              disabled={isSorting || isSorted}
              className="w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700
                         text-white font-bold text-sm transition-all shadow-lg shadow-indigo-900/50
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {isSorting ? '⏳ Sorting…' : '▶ Sort'}
            </button>
            <button
              onClick={() => resetArray()}
              disabled={isSorting}
              className="w-full py-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10
                         text-white/70 hover:text-white font-semibold text-sm transition-all
                         disabled:opacity-40 disabled:cursor-not-allowed"
            >
              ↺ New Array
            </button>
          </div>
        </aside>

        {/* ── Visualizer ───────────────────────────────────────────── */}
        <main className="flex-1 flex flex-col items-center justify-end pb-10 pt-6 px-6 overflow-hidden">

          {/* Header row */}
          <div className="w-full max-w-5xl mb-5 flex items-start justify-between">
            <div>
              <h1 className="text-2xl font-bold">{algorithm}</h1>
              <p className="text-xs text-white/30 mt-0.5">
                {arraySize} elements · {speed} speed · {ALGORITHMS[algorithm].complexity}
              </p>
            </div>
            {isSorted && (
              <span className="text-xs px-3 py-1 rounded-full bg-green-500/20 border border-green-500/30 text-green-400 font-semibold mt-1">
                Sorted ✓
              </span>
            )}
          </div>

          {/* Bars */}
          <div
            className="w-full max-w-5xl flex items-end justify-center"
            style={{ height: '420px', gap: '1px' }}
          >
            {array.map((value, idx) => {
              const colorKey = barColors[idx] || 'default';
              return (
                <div
                  key={idx}
                  style={{
                    height: `${(value / 100) * 100}%`,
                    width: `${barWidth}px`,
                    minWidth: '2px',
                    backgroundColor: BAR_COLORS[colorKey],
                    borderRadius: '2px 2px 0 0',
                    transition: colorKey === 'sorted' ? 'background-color 0.25s ease' : undefined,
                  }}
                />
              );
            })}
          </div>

          {/* Axis */}
          <div className="w-full max-w-5xl h-px bg-white/10" />

          {!isSorting && !isSorted && (
            <p className="mt-8 text-xs text-white/20 text-center">
              Choose an algorithm and press <span className="text-white/40 font-bold">Sort</span> to visualize.
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

export default App
