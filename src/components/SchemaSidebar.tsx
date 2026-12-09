import { useState } from "react";
import { ChevronDown, ChevronRight, Database, KeyRound, Play, Table2 } from "lucide-react";
import type { TableSchema } from "../lib/sqlEngine";

interface SchemaSidebarProps {
  schemas: TableSchema[];
  onPreviewTable: (tableName: string) => void;
  onInsertIdentifier: (ident: string) => void;
}

export function SchemaSidebar({
  schemas,
  onPreviewTable,
  onInsertIdentifier,
}: SchemaSidebarProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    users: true,
    orders: true,
    products: true,
    assets: false,
  });

  const toggle = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <aside className="flex flex-col rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900 overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-indigo-500" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
            Schema Explorer
          </h2>
        </div>
        <span className="rounded-full bg-indigo-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">
          {schemas.length} tables
        </span>
      </div>

      <div className="flex-1 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-800/80">
        {schemas.map((table) => {
          const isOpen = expanded[table.name] ?? true;
          return (
            <div key={table.name} className="p-2">
              <div className="flex items-center justify-between gap-1 rounded-lg px-2 py-1.5 hover:bg-slate-100 dark:hover:bg-slate-800/70">
                <button
                  type="button"
                  onClick={() => toggle(table.name)}
                  className="flex flex-1 items-center gap-1.5 text-left"
                >
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                  )}
                  <Table2 className="h-3.5 w-3.5 text-indigo-500" />
                  <span className="font-mono text-xs font-semibold text-slate-800 dark:text-slate-100">
                    {table.name}
                  </span>
                </button>

                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-[10px] text-slate-400">
                    {table.rowCount}r
                  </span>
                  <button
                    type="button"
                    onClick={() => onPreviewTable(table.name)}
                    title={`SELECT * FROM ${table.name} LIMIT 25`}
                    className="rounded-md p-1 text-slate-400 hover:bg-indigo-500/15 hover:text-indigo-500"
                  >
                    <Play className="h-3 w-3 fill-current" />
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="mt-1 space-y-0.5 pl-6 pr-2 pb-1">
                  {table.columns.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => onInsertIdentifier(col.name)}
                      title="Click to insert column name into editor"
                      className="flex w-full items-center justify-between gap-2 rounded-md px-2 py-1 text-left hover:bg-slate-100 dark:hover:bg-slate-800/60"
                    >
                      <span className="flex items-center gap-1.5 truncate font-mono text-[11px] text-slate-700 dark:text-slate-300">
                        {col.pk && <KeyRound className="h-3 w-3 shrink-0 text-amber-500" />}
                        <span className="truncate">{col.name}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[10px] uppercase text-slate-400">
                        {col.type}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-[11px] text-slate-500 dark:border-slate-800 dark:bg-slate-950/50 dark:text-slate-400">
        Click ▶ on a table to preview rows, or click any column to insert it.
      </div>
    </aside>
  );
}
