"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { ResourceToolbar } from "./ResourceToolbar";
import { FormDrawer } from "./FormDrawer";
import { ConfirmDialog } from "./ConfirmDialog";
import { Field, SelectField, JsonField, parseJsonField, stringifyJson } from "./fields";
import { admin, type ArticleDto } from "@/lib/api";

type Form = {
  category: string;
  title: string;
  summary: string;
  date: string;
  top: boolean;
  hot: boolean;
  cover: string;
  bodyJson: string;
};

const blank: Form = {
  category: "ANNOUNCEMENT",
  title: "",
  summary: "",
  date: "",
  top: false,
  hot: false,
  cover: "",
  bodyJson: "",
};

const CATS = [
  { value: "ANNOUNCEMENT", label: "公告 ANNOUNCEMENT" },
  { value: "POLICY", label: "政策 POLICY" },
  { value: "NEWS", label: "资讯 NEWS" },
  { value: "ACTIVITY", label: "活动 ACTIVITY" },
];

export function ArticlesAdmin() {
  const [rows, setRows] = React.useState<ArticleDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  const [open, setOpen] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<Form>(blank);
  const [busy, setBusy] = React.useState(false);
  const [delId, setDelId] = React.useState<string | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const reload = React.useCallback(() => {
    setLoading(true);
    admin
      .listArticlesRaw({ page })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page]);

  React.useEffect(() => reload(), [reload]);

  const openNew = () => {
    setEditId(null);
    setForm(blank);
    setOpen(true);
  };
  const openEdit = (r: ArticleDto) => {
    setEditId(r.id);
    setForm({
      category: r.category ?? "ANNOUNCEMENT",
      title: r.title,
      summary: r.summary ?? "",
      date: r.date ?? "",
      top: r.top,
      hot: r.hot,
      cover: r.cover ?? "",
      bodyJson: stringifyJson(r.body),
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) {
      toast("标题必填", "info");
      return;
    }
    let body: unknown[];
    try {
      body = parseJsonField<unknown[]>(form.bodyJson, []);
    } catch {
      toast("body JSON 格式错误", "info");
      return;
    }
    const payload = {
      category: form.category,
      title: form.title,
      summary: form.summary || null,
      date: form.date || null,
      top: form.top,
      hot: form.hot,
      cover: form.cover || null,
      body,
    };
    setBusy(true);
    try {
      if (editId) await admin.updateArticle(editId, payload);
      else await admin.createArticle(payload);
      toast(editId ? "已保存" : "已创建", "success");
      setOpen(false);
      reload();
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    if (!delId) return;
    try {
      await admin.deleteArticle(delId);
      toast("已删除", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const columns: Column<ArticleDto>[] = [
    { header: "标题", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "分类", cell: (r) => r.category ?? "—" },
    { header: "日期", cell: (r) => r.date ?? "—" },
    {
      header: "标记",
      cell: (r) => (
        <div className="flex gap-1">
          {r.top && <Badge variant="accent">置顶</Badge>}
          {r.hot && <Badge variant="magenta">热门</Badge>}
          {!r.top && !r.hot && "—"}
        </div>
      ),
    },
    {
      header: "操作",
      className: "w-24",
      cell: (r) => (
        <div className="flex gap-1">
          <button
            onClick={() => openEdit(r)}
            className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated"
            aria-label="编辑"
          >
            <Pencil className="size-3.5" />
          </button>
          <button
            onClick={() => setDelId(r.id)}
            className="inline-flex size-7 items-center justify-center rounded-md border border-border text-magenta-bright hover:bg-elevated"
            aria-label="删除"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <ResourceToolbar onNew={openNew} />
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无资讯" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <FormDrawer open={open} onOpenChange={setOpen} title={editId ? "编辑资讯" : "新建资讯"} busy={busy} onSubmit={submit}>
        <div className="grid grid-cols-2 gap-3">
          <Field label="分类" required>
            <SelectField value={form.category} onChange={(v) => set("category", v)} options={CATS} />
          </Field>
          <Field label="日期" hint="YYYY-MM-DD">
            <Input value={form.date} onChange={(e) => set("date", e.target.value)} />
          </Field>
        </div>
        <Field label="标题" required>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <Field label="摘要">
          <Input value={form.summary} onChange={(e) => set("summary", e.target.value)} />
        </Field>
        <div className="flex gap-6">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.top}
              onChange={(e) => set("top", e.target.checked)}
              className="size-4 accent-magenta-bright"
            />
            置顶
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.hot}
              onChange={(e) => set("hot", e.target.checked)}
              className="size-4 accent-magenta-bright"
            />
            热门
          </label>
        </div>
        <Field label="封面 URL">
          <Input value={form.cover} onChange={(e) => set("cover", e.target.value)} />
        </Field>
        <Field
          label="正文 body（JSON 段落数组）"
          hint='[{"type":"p","text":"段落"},{"type":"h2","text":"小标题"},{"type":"ul","items":["要点1","要点2"]}]'
        >
          <JsonField value={form.bodyJson} onChange={(v) => set("bodyJson", v)} rows={8} />
        </Field>
      </FormDrawer>

      <ConfirmDialog
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        title="删除该资讯？"
        desc="此操作不可撤销。"
        confirmLabel="删除"
        onConfirm={doDelete}
      />
    </div>
  );
}
