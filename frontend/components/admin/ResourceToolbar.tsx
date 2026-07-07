"use client";

import * as React from "react";
import { Search, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** 资源页顶部：搜索框 + 右侧操作（新建等）。 */
export function ResourceToolbar({
  search,
  onSearch,
  onNew,
  placeholder = "搜索…",
  children,
}: {
  search?: string;
  onSearch?: (v: string) => void;
  onNew?: () => void;
  placeholder?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-2">
      {onSearch && (
        <div className="flex h-9 min-w-[200px] flex-1 items-center gap-2 rounded-md border border-border bg-surface px-3">
          <Search className="size-4 shrink-0 text-fg-faint" />
          <input
            value={search ?? ""}
            onChange={(e) => onSearch(e.target.value)}
            placeholder={placeholder}
            className="h-full w-full bg-transparent text-sm text-fg placeholder:text-fg-faint focus:outline-none"
          />
        </div>
      )}
      {children}
      {onNew && (
        <Button size="sm" onClick={onNew}>
          <Plus className="size-4" />
          新建
        </Button>
      )}
    </div>
  );
}
