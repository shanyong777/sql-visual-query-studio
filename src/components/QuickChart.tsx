import { useMemo, useState } from "react";
import { BarChart3, TrendingUp } from "lucide-react";
import type { SqlCell } from "../lib/sqlEngine";

interface QuickChartProps {
  columns: string[];
  rows: SqlCell[][];
}

export function QuickChart({ columns, rows }: QuickChartProps) {
  const numericIndices = useMemo(() => {
    if (!rows.length) return [];
    return columns
      .map((_, idx) => idx)
      .filter((idx) => rows.some((r) => typeof r[idx] === "number"));
  }, [columns, rows]);

  const defaultX = useMemo(() => {
    const firstNonNumeric = columns.findIndex((_, idx) => !numericIndices.includes(idx));
    return firstNonNumeric >= 0 ? firstNonNumeric : 0;
  }, [columns, numericIndices]);

  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  const [xIndex, setXIndex] = useState<number>(defaultX);
  const [yIndex, setYIndex] = useState<number>(numericIndices[0] ?? 0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const safeX = xIndex < columns.length ? xIndex : defaultX;
  const safeY = numericIndices.includes(yIndex) ? yIndex : numericIndices[0];

  const series = useMemo(() => {
    if (safeY === undefined) return [];
    return rows.slice(0, 24).map((row) => ({
      label: String(row[safeX] ?? "NULL"),
      value: Number(row[safeY] ?? 0),
    }));
  }, [rows, safeX, safeY]);

  if (numericIndices.length === 0 || series.length === 0) {
    return (
      <div className="p-10 text-center text-xs text-slate-500 dark:text-slate-400">
        Quick Chart requires at least one numeric column in the query result (e.g.{" "}
        <code className="font-mono text-indigo-500">SUM(...)</code> or{" "}
        <code className="font-mono text-indigo-500">COUNT(*)</code>).
      </div>
    );
  }

  const maxVal = Math.max(1, ...series.map((s) => s.value));
  const width = 760;
  const height = 280;
  const padLeft = 64;
  const padRight = 24;
  const padTop = 24;
  const padBottom = 52;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const stepX = plotW / Math.max(1, series.length);
  const barWidth = Math.min(48, Math.max(12, stepX * 0.62));

  const linePoints = series
    .map((pt, idx) => {
      const cx = padLeft + stepX * idx + stepX / 2;
      const cy = padTop + plotH - (pt.value / maxVal) * plotH;
      return `${cx},${cy}`;
    })
    .join(" ");

  return (
    <div className="p-5 space-y-4">
      {/* Chart Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs">
          <label className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span>X-Axis:</span>
            <select
              value={safeX}
              onChange={(e) => setXIndex(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              {columns.map((c, idx) => (
                <option key={c + idx} value={idx}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <span>Y-Metric:</span>
            <select
              value={safeY}
              onChange={(e) => setYIndex(Number(e.target.value))}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
            >
              {numericIndices.map((idx) => (
                <option key={columns[idx] + idx} value={idx}>
                  {columns[idx]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950">
          <button
            type="button"
            onClick={() => setChartType("bar")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
              chartType === "bar"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Bar
          </button>
          <button
            type="button"
            onClick={() => setChartType("line")}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium ${
              chartType === "line"
                ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            <TrendingUp className="h-3.5 w-3.5" />
            Line
          </button>
        </div>
      </div>

      {/* Hover Readout Banner */}
      <div className="flex h-6 items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <span>
          Plotting <strong className="font-mono text-indigo-500">{columns[safeY]}</strong> by{" "}
          <strong className="font-mono text-slate-700 dark:text-slate-200">{columns[safeX]}</strong>
          {rows.length > 24 ? " (showing top 24 rows)" : ""}
        </span>
        {hoveredIdx !== null && series[hoveredIdx] && (
          <span className="rounded-md bg-indigo-500/15 px-2.5 py-0.5 font-mono font-semibold text-indigo-600 dark:text-indigo-300">
            {series[hoveredIdx].label}: {series[hoveredIdx].value.toLocaleString()}
          </span>
        )}
      </div>

      {/* Responsive Interactive SVG Chart */}
      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="h-72 w-full min-w-[520px]">
          <defs>
            <linearGradient id="sqlBarGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6366f1" />
              <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.8" />
            </linearGradient>
          </defs>

          {/* Horizontal Y-Axis Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => {
            const y = padTop + plotH - tick * plotH;
            const val = Math.round(maxVal * tick);
            return (
              <g key={tick}>
                <line
                  x1={padLeft}
                  x2={width - padRight}
                  y1={y}
                  y2={y}
                  stroke="currentColor"
                  className="text-slate-200 dark:text-slate-800"
                  strokeDasharray="3 3"
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}
                </text>
              </g>
            );
          })}

          {chartType === "bar" ? (
            series.map((pt, idx) => {
              const barH = Math.max(2, (pt.value / maxVal) * plotH);
              const x = padLeft + stepX * idx + (stepX - barWidth) / 2;
              const y = padTop + plotH - barH;
              const isHovered = hoveredIdx === idx;
              return (
                <g
                  key={pt.label + idx}
                  onMouseEnter={() => setHoveredIdx(idx)}
                  onMouseLeave={() => setHoveredIdx(null)}
                  className="cursor-pointer"
                >
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={barH}
                    rx={6}
                    fill="url(#sqlBarGrad)"
                    opacity={hoveredIdx === null || isHovered ? 1 : 0.45}
                  />
                  <text
                    x={x + barWidth / 2}
                    y={height - 20}
                    textAnchor="middle"
                    className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                  >
                    {pt.label.length > 12 ? `${pt.label.slice(0, 11)}…` : pt.label}
                  </text>
                </g>
              );
            })
          ) : (
            <>
              <polyline
                fill="none"
                stroke="#6366f1"
                strokeWidth="3"
                strokeLinejoin="round"
                strokeLinecap="round"
                points={linePoints}
              />
              {series.map((pt, idx) => {
                const cx = padLeft + stepX * idx + stepX / 2;
                const cy = padTop + plotH - (pt.value / maxVal) * plotH;
                const isHovered = hoveredIdx === idx;
                return (
                  <g
                    key={pt.label + idx}
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="cursor-pointer"
                  >
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 6.5 : 4.5}
                      className="fill-indigo-500 stroke-white dark:stroke-slate-900"
                      strokeWidth={2}
                    />
                    <text
                      x={cx}
                      y={height - 20}
                      textAnchor="middle"
                      className="fill-slate-500 dark:fill-slate-400 text-[10px]"
                    >
                      {pt.label.length > 12 ? `${pt.label.slice(0, 11)}…` : pt.label}
                    </text>
                  </g>
                );
              })}
            </>
          )}
        </svg>
      </div>
    </div>
  );
}
