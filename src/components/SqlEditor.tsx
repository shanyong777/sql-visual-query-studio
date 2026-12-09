import React, { useMemo, useRef } from "react";
import { Copy, Eraser, Play } from "lucide-react";

interface SqlEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun: () => void;
  isRunning?: boolean;
}

const SQL_KEYWORDS = new Set([
  "SELECT", "FROM", "WHERE", "JOIN", "LEFT", "RIGHT", "INNER", "OUTER", "FULL", "CROSS",
  "ON", "AS", "AND", "OR", "NOT", "IN", "IS", "NULL", "GROUP", "BY", "ORDER", "ASC", "DESC",
  "LIMIT", "OFFSET", "HAVING", "DISTINCT", "WITH", "OVER", "PARTITION", "CASE", "WHEN",
  "THEN", "ELSE", "END", "CREATE", "TABLE", "IF", "EXISTS", "INSERT", "INTO", "VALUES",
  "UPDATE", "SET", "DELETE", "DROP", "ALTER", "PRIMARY", "KEY", "AUTOINCREMENT", "UNIQUE",
  "REFERENCES", "PRAGMA", "UNION", "ALL", "LIKE", "BETWEEN", "INTEGER", "REAL", "TEXT", "BLOB",
]);

const SQL_FUNCTIONS = new Set([
  "COUNT", "SUM", "AVG", "MIN", "MAX", "ROUND", "COALESCE", "SUBSTR", "LENGTH", "LOWER",
  "UPPER", "ABS", "IFNULL", "NULLIF", "RANK", "DENSE_RANK", "ROW_NUMBER", "STRFTIME",
]);

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function highlightSql(code: string): string {
  const tokenRegex = /(--[^\n]*|'(?:''|[^'])*'|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  let result = "";
  let lastIndex = 0;

  for (const match of code.matchAll(tokenRegex)) {
    const idx = match.index ?? 0;
    result += escapeHtml(code.slice(lastIndex, idx));
    const token = match[0];

    if (token.startsWith("--")) {
      result += `<span class="text-slate-400 italic">${escapeHtml(token)}</span>`;
    } else if (token.startsWith("'")) {
      result += `<span class="text-emerald-600 dark:text-emerald-400">${escapeHtml(token)}</span>`;
    } else if (/^\d/.test(token)) {
      result += `<span class="text-amber-600 dark:text-amber-400">${escapeHtml(token)}</span>`;
    } else {
      const upper = token.toUpperCase();
      if (SQL_KEYWORDS.has(upper)) {
        result += `<span class="text-indigo-600 dark:text-indigo-400 font-semibold">${escapeHtml(token)}</span>`;
      } else if (SQL_FUNCTIONS.has(upper)) {
        result += `<span class="text-fuchsia-600 dark:text-fuchsia-400 font-medium">${escapeHtml(token)}</span>`;
      } else {
        result += escapeHtml(token);
      }
    }
    lastIndex = idx + token.length;
  }

  result += escapeHtml(code.slice(lastIndex));
  return result + "\n";
}

export function SqlEditor({ value, onChange, onRun, isRunning }: SqlEditorProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const lineCount = useMemo(() => Math.max(8, value.split("\n").length), [value]);
  const highlightedHtml = useMemo(() => highlightSql(value), [value]);

  const handleScroll = () => {
    if (preRef.current && textareaRef.current) {
      preRef.current.scrollTop = textareaRef.current.scrollTop;
      preRef.current.scrollLeft = textareaRef.current.scrollLeft;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      onRun();
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const updated = value.slice(0, start) + "  " + value.slice(end);
      onChange(updated);
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      {/* Editor Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-950/60">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            SQLite 3 WASM Editor
          </span>
          <span className="hidden sm:inline rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
            Ctrl + Enter to run
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(value)}
            title="Copy SQL"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy
          </button>
          <button
            type="button"
            onClick={() => onChange("")}
            title="Clear editor"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            disabled={isRunning}
            onClick={onRun}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:bg-indigo-500 disabled:opacity-50 transition-colors"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Run Query
          </button>
        </div>
      </div>

      {/* Synchronized Highlighting Area */}
      <div className="relative flex h-56 font-mono text-[13px] leading-6">
        {/* Line Numbers */}
        <div
          aria-hidden="true"
          className="select-none border-r border-slate-200 bg-slate-50/70 px-3 py-3 text-right text-xs leading-6 text-slate-400 dark:border-slate-800 dark:bg-slate-950/40"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i + 1}>{i + 1}</div>
          ))}
        </div>

        {/* Highlight Backdrop + Transparent Textarea */}
        <div className="relative flex-1 overflow-hidden">
          <pre
            ref={preRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 m-0 overflow-hidden whitespace-pre p-3 font-mono text-[13px] leading-6 text-slate-800 dark:text-slate-100"
            dangerouslySetInnerHTML={{ __html: highlightedHtml }}
          />
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onScroll={handleScroll}
            onKeyDown={handleKeyDown}
            spellCheck={false}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            placeholder="Write a SQL query (e.g. SELECT * FROM orders LIMIT 10;)"
            className="absolute inset-0 h-full w-full resize-none overflow-auto whitespace-pre bg-transparent p-3 font-mono text-[13px] leading-6 text-transparent caret-indigo-500 focus:outline-none selection:bg-indigo-500/25"
          />
        </div>
      </div>
    </div>
  );
}
