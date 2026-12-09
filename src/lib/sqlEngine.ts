import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { SEED_DATABASE_SQL } from "../data/seedDatabase";

export interface ColumnInfo {
  name: string;
  type: string;
  notnull: boolean;
  pk: boolean;
}

export interface TableSchema {
  name: string;
  rowCount: number;
  columns: ColumnInfo[];
}

export type SqlCell = string | number | Uint8Array | null;

export interface QueryResult {
  columns: string[];
  rows: SqlCell[][];
  executionMs: number;
  rowsModified: number;
  statementType: "select" | "mutation";
}

let sqlJsPromise: Promise<SqlJsStatic> | null = null;

export async function getSqlJs(): Promise<SqlJsStatic> {
  if (!sqlJsPromise) {
    sqlJsPromise = initSqlJs({
      locateFile: () => "./sql-wasm.wasm",
    });
  }
  return sqlJsPromise;
}

export async function createSeededDatabase(): Promise<Database> {
  const SQL = await getSqlJs();
  const db = new SQL.Database();
  db.run(SEED_DATABASE_SQL);
  return db;
}

export function extractSchema(db: Database): TableSchema[] {
  const tablesRes = db.exec(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
  );
  if (!tablesRes.length) return [];

  const schemas: TableSchema[] = [];
  for (const row of tablesRes[0].values) {
    const tableName = String(row[0]);
    const safeIdent = `"${tableName.replace(/"/g, '""')}"`;

    const colRes = db.exec(`PRAGMA table_info(${safeIdent});`);
    const columns: ColumnInfo[] = colRes.length
      ? colRes[0].values.map((c) => ({
          name: String(c[1]),
          type: String(c[2] || "ANY"),
          notnull: Boolean(c[3]),
          pk: Boolean(c[5]),
        }))
      : [];

    const countRes = db.exec(`SELECT COUNT(*) FROM ${safeIdent};`);
    const rowCount = countRes.length ? Number(countRes[0].values[0][0]) : 0;

    schemas.push({ name: tableName, rowCount, columns });
  }
  return schemas;
}

export function executeQuery(db: Database, sql: string): QueryResult {
  const trimmed = sql.trim();
  if (!trimmed) {
    throw new Error("Enter a SQL statement before running.");
  }

  const start = performance.now();
  const results = db.exec(trimmed);
  const executionMs = Math.max(0.01, Number((performance.now() - start).toFixed(2)));
  const rowsModified = db.getRowsModified();

  if (results.length > 0) {
    const last = results[results.length - 1];
    return {
      columns: last.columns,
      rows: last.values as SqlCell[][],
      executionMs,
      rowsModified,
      statementType: "select",
    };
  }

  return {
    columns: [],
    rows: [],
    executionMs,
    rowsModified,
    statementType: "mutation",
  };
}

export function exportResultToCsv(columns: string[], rows: SqlCell[][]): string {
  const escapeCsv = (val: SqlCell): string => {
    if (val === null || val === undefined) return "";
    const str = val instanceof Uint8Array ? `[BLOB ${val.byteLength}B]` : String(val);
    if (/[",\r\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [
    columns.map((c) => escapeCsv(c)).join(","),
    ...rows.map((r) => r.map((cell) => escapeCsv(cell)).join(",")),
  ];
  return lines.join("\r\n");
}
