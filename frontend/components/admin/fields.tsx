"use client";

import * as React from "react";

/** 表单字段壳（标签 + 必填星 + 内容）。 */
export function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium text-fg">
        {label}
        {required && <span className="ml-0.5 text-magenta-bright">*</span>}
      </span>
      {children}
      {hint && <span className="block text-xs text-fg-faint">{hint}</span>}
    </label>
  );
}

/** 原生 select 字段（管理端用，避免引入 shadcn Select）。 */
export function SelectField({
  value,
  onChange,
  options,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
  className?: string;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={
        "flex h-10 w-full rounded-md border border-border bg-surface px-3 text-sm text-fg focus:outline-none " +
        (className ?? "")
      }
    >
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

/**
 * JSON 字段：textarea 编辑结构化数据（specs/priceTiers/agenda/body/industries）。
 * 受控字符串；父级提交时用 parseJsonField 解析。
 */
export function JsonField({
  value,
  onChange,
  rows = 5,
}: {
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      rows={rows}
      spellCheck={false}
      className="flex w-full rounded-md border border-border bg-surface px-3 py-2 font-mono text-xs text-fg focus:outline-none"
    />
  );
}

/** 把表单里的 JSON 字符串解析为对象；空串→fallback；非法→抛错（调用方 toast）。 */
export function parseJsonField<T>(raw: string, fallback: T): T {
  const s = raw.trim();
  if (!s) return fallback;
  return JSON.parse(s) as T;
}

/** 对象/数组 → 美化 JSON 字符串（编辑回填用）。 */
export function stringifyJson(v: unknown): string {
  if (v === null || v === undefined) return "";
  return JSON.stringify(v, null, 2);
}
