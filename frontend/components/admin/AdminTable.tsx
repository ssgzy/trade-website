"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

export interface Column<T> {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
}

/** 管理端数据表格（深色高密度）。空态显示提示行。 */
export function AdminTable<T>({
  columns,
  rows,
  rowKey,
  onRowClick,
  empty = "暂无数据",
  loading,
}: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  empty?: string;
  loading?: boolean;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-border bg-elevated/40 text-left text-xs text-fg-muted">
            {columns.map((c, i) => (
              <th key={i} className={"px-3 py-2.5 font-medium " + (c.className ?? "")}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <tr key={i} className="border-b border-border last:border-0">
                {columns.map((_, j) => (
                  <td key={j} className="px-3 py-3">
                    <div className="h-4 w-full max-w-[160px] animate-pulse rounded bg-elevated" />
                  </td>
                ))}
              </tr>
            ))
          ) : rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="px-3 py-10 text-center text-fg-muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={
                  "border-b border-border last:border-0 transition-colors hover:bg-elevated/40 " +
                  (onRowClick ? "cursor-pointer" : "")
                }
              >
                {columns.map((c, i) => (
                  <td key={i} className={"px-3 py-2.5 align-middle text-fg " + (c.className ?? "")}>
                    {c.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/** 简单分页（基于后端 totalPages，page 0 起）。 */
export function Pagination({
  page,
  totalPages,
  total,
  onPage,
}: {
  page: number;
  totalPages: number;
  total: number;
  onPage: (p: number) => void;
}) {
  if (totalPages <= 1) {
    return <p className="mt-3 text-xs text-fg-faint">共 {total} 条</p>;
  }
  return (
    <div className="mt-3 flex items-center justify-between text-xs text-fg-muted">
      <span>共 {total} 条</span>
      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={page <= 0}
          onClick={() => onPage(page - 1)}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated disabled:opacity-40"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="px-2">
          {page + 1} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages - 1}
          onClick={() => onPage(page + 1)}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated disabled:opacity-40"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
    </div>
  );
}
