import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  Clock,
  Database,
  Download,
  History,
  Loader2,
  Moon,
  RotateCcw,
  Sparkles,
  Sun,
  Table2,
} from "lucide-react";
import type { Database as SqlJsDatabase } from "sql.js";
import { QuickChart } from "./components/QuickChart";
import { ResultsTable } from "./components/ResultsTable";
import { SchemaSidebar } from "./components/SchemaSidebar";
import { SqlEditor } from "./components/SqlEditor";
import { QUERY_PRESETS } from "./data/seedDatabase";
import {
  createSeededDatabase,
  executeQuery,
  exportResultToCsv,
  extractSchema,
  type QueryResult,
  type TableSchema,
} from "./lib/sqlEngine";

interface HistoryEntry {
  id: string;
  sql: string;
  ms: number;
  rows: number;
}

export default function App() {
  const dbRef = useRef<SqlJsDatabase | null>(null);
  const [ready, setReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);

  const [schemas, setSchemas] = useState<TableSchema[]>([]);
  const [sql, setSql] = useState<string>(QUERY_PRESETS[0].sql);
  const [result, setResult] = useState<QueryResult | null>(null);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [outputTab, setOutputTab] = useState<"table" | "chart">("table");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = window.localStorage.getItem("sql_studio_theme");
    return saved ? saved === "dark" : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("sql_studio_theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const runSql = useCallback((queryText: string, preferredTab?: "table" | "chart") => {
    const db = dbRef.current;
    if (!db) return;
    setQueryError(null);
    try {
      const res = executeQuery(db, queryText);
      setResult(res);
      setSchemas(extractSchema(db));
      if (preferredTab) {
        setOutputTab(preferredTab);
      }
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          sql: queryText.trim(),
          ms: res.executionMs,
          rows: res.rows.length,
        },
        ...prev.slice(0, 9),
      ]);
    } catch (err) {
      setQueryError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  const initializeDb = useCallback(async () => {
    setReady(false);
    setInitError(null);
    try {
      if (dbRef.current) {
        dbRef.current.close();
      }
      const db = await createSeededDatabase();
      dbRef.current = db;
      setSchemas(extractSchema(db));
      setReady(true);
      const initialSql = QUERY_PRESETS[0].sql;
      setSql(initialSql);
      const initialRes = executeQuery(db, initialSql);
      setResult(initialRes);
      setQueryError(null);
    } catch (err) {
      setInitError(err instanceof Error ? err.message : "Failed to load SQLite WebAssembly engine.");
    }
  }, []);

  useEffect(() => {
    void initializeDb();
    return () => {
      dbRef.current?.close();
    };
  }, [initializeDb]);

  const handleExportCsv = () => {
    if (!result || result.columns.length === 0) return;
    const csv = exportResultToCsv(result.columns, result.rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `query-result-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePreviewTable = (tableName: string) => {
    const previewSql = `SELECT * FROM "${tableName}" LIMIT 25;`;
    setSql(previewSql);
    setOutputTab("table");
    runSql(previewSql, "table");
  };

  const handleInsertIdentifier = (ident: string) => {
    setSql((prev) => (prev.endsWith(" ") || prev.endsWith("\n") || !prev ? `${prev}${ident}` : `${prev} ${ident}`));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/85">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 text-white shadow-md shadow-indigo-500/25">
              <Database className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  SQL Visual Query Studio
                </h1>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">
                  SQLite WASM · Local
                </span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                100% in-browser relational SQL engine & instant chart visualizer
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void initializeDb()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset DB
            </button>
            <button
              type="button"
              disabled={!result || result.columns.length === 0}
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => setDarkMode((d) => !d)}
              aria-label="Toggle color theme"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-indigo-600" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-[1600px] px-4 py-5 sm:px-6">
        {!ready && !initError ? (
          <div className="flex h-96 flex-col items-center justify-center gap-3 text-sm text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-indigo-500" />
            <span>Initializing SQLite WebAssembly engine & seeding relational dataset...</span>
          </div>
        ) : initError ? (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm text-rose-600 dark:text-rose-400">
            <strong>Engine Error:</strong> {initError}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-start">
            {/* Left Sidebar: Schema Explorer + History */}
            <div className="lg:col-span-3 space-y-4">
              <SchemaSidebar
                schemas={schemas}
                onPreviewTable={handlePreviewTable}
                onInsertIdentifier={handleInsertIdentifier}
              />

              {history.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="mb-2.5 flex items-center gap-2">
                    <History className="h-3.5 w-3.5 text-indigo-500" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      Recent Queries
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    {history.slice(0, 5).map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setSql(item.sql);
                          runSql(item.sql);
                        }}
                        className="block w-full rounded-lg border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-left hover:border-indigo-400 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500"
                      >
                        <div className="truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                          {item.sql.replace(/\s+/g, " ")}
                        </div>
                        <div className="mt-1 flex items-center justify-between font-mono text-[10px] text-slate-400">
                          <span>{item.rows} rows</span>
                          <span>{item.ms} ms</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Workbench: Presets + Editor + Results/Chart */}
            <div className="lg:col-span-9 space-y-4">
              {/* Sample Query Presets */}
              <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-2.5 flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-500" />
                  One-Click Query Presets
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
                  {QUERY_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        setSql(preset.sql);
                        runSql(preset.sql, preset.defaultView);
                      }}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 text-left hover:border-indigo-500 hover:bg-indigo-500/5 dark:border-slate-800 dark:bg-slate-950/60 dark:hover:border-indigo-500 transition-all"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                          {preset.title}
                        </span>
                        <span className="shrink-0 rounded-md bg-indigo-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-indigo-600 dark:text-indigo-300">
                          {preset.tag}
                        </span>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {preset.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* SQL Editor */}
              <SqlEditor value={sql} onChange={setSql} onRun={() => runSql(sql)} />

              {/* Error Banner */}
              {queryError && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-700 dark:text-rose-300">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <div>
                    <div className="font-semibold">SQL Execution Error</div>
                    <div className="mt-0.5 font-mono">{queryError}</div>
                  </div>
                </div>
              )}

              {/* Results & Quick Chart Container */}
              {result && !queryError && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-2.5 py-0.5 font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                        <Clock className="h-3 w-3" />
                        {result.executionMs} ms
                      </span>
                      <span className="font-mono text-slate-600 dark:text-slate-300">
                        {result.statementType === "select"
                          ? `${result.rows.length} row(s) · ${result.columns.length} column(s)`
                          : `Mutation completed (${result.rowsModified} row(s) affected)`}
                      </span>
                    </div>

                    <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 dark:border-slate-800 dark:bg-slate-950">
                      <button
                        type="button"
                        onClick={() => setOutputTab("table")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                          outputTab === "table"
                            ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <Table2 className="h-3.5 w-3.5" />
                        Result Table
                      </button>
                      <button
                        type="button"
                        onClick={() => setOutputTab("chart")}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                          outputTab === "chart"
                            ? "bg-white text-slate-900 shadow-sm dark:bg-slate-800 dark:text-white"
                            : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                        }`}
                      >
                        <BarChart3 className="h-3.5 w-3.5" />
                        Quick Chart
                      </button>
                    </div>
                  </div>

                  {outputTab === "table" ? (
                    <ResultsTable columns={result.columns} rows={result.rows} />
                  ) : (
                    <QuickChart columns={result.columns} rows={result.rows} />
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
