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
import { Field, SelectField } from "./fields";
import { admin, type VideoDto } from "@/lib/api";

type Form = {
  supplierId: string;
  productId: string;
  title: string;
  industry: string;
  countryCode: string;
  category: string;
  cover: string;
  src: string;
  likes: string;
  live: boolean;
  liveViewers: string;
};

const blank: Form = {
  supplierId: "",
  productId: "",
  title: "",
  industry: "",
  countryCode: "",
  category: "FACTORY",
  cover: "",
  src: "",
  likes: "",
  live: false,
  liveViewers: "",
};

const CATS = [
  { value: "FACTORY", label: "验厂 FACTORY" },
  { value: "LINE", label: "产线 LINE" },
  { value: "TEST", label: "质检 TEST" },
  { value: "LIVE", label: "直播 LIVE" },
];

export function VideosAdmin() {
  const [rows, setRows] = React.useState<VideoDto[]>([]);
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
      .listVideosRaw({ page })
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
  const openEdit = (r: VideoDto) => {
    setEditId(r.id);
    setForm({
      supplierId: r.supplierId ?? "",
      productId: r.productId ?? "",
      title: r.title,
      industry: r.industry ?? "",
      countryCode: r.countryCode ?? "",
      category: r.category ?? "FACTORY",
      cover: r.cover ?? "",
      src: r.src ?? "",
      likes: String(r.likes ?? 0),
      live: r.live,
      liveViewers: r.liveViewers != null ? String(r.liveViewers) : "",
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.supplierId.trim() || !form.title.trim()) {
      toast("供应商 ID 与标题必填", "info");
      return;
    }
    const body = {
      supplierId: form.supplierId,
      productId: form.productId || null,
      title: form.title,
      industry: form.industry || null,
      countryCode: form.countryCode || null,
      category: form.category,
      cover: form.cover || null,
      src: form.src || null,
      likes: form.likes ? Number(form.likes) : 0,
      live: form.live,
      liveViewers: form.liveViewers ? Number(form.liveViewers) : null,
    };
    setBusy(true);
    try {
      if (editId) await admin.updateVideo(editId, body);
      else await admin.createVideo(body);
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
      await admin.deleteVideo(delId);
      toast("已删除", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const columns: Column<VideoDto>[] = [
    { header: "标题", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "供应商", cell: (r) => r.supplierId ?? "—", className: "text-fg-muted" },
    { header: "分类", cell: (r) => r.category ?? "—" },
    {
      header: "直播",
      cell: (r) => (r.live ? <Badge variant="magenta">LIVE</Badge> : "—"),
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
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无视频" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <FormDrawer open={open} onOpenChange={setOpen} title={editId ? "编辑视频" : "新建视频"} busy={busy} onSubmit={submit}>
        <Field label="供应商 ID" required>
          <Input value={form.supplierId} onChange={(e) => set("supplierId", e.target.value)} />
        </Field>
        <Field label="关联商品 ID">
          <Input value={form.productId} onChange={(e) => set("productId", e.target.value)} />
        </Field>
        <Field label="标题" required>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="行业">
            <Input value={form.industry} onChange={(e) => set("industry", e.target.value)} />
          </Field>
          <Field label="国家(ISO2)">
            <Input value={form.countryCode} onChange={(e) => set("countryCode", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="分类">
            <SelectField value={form.category} onChange={(v) => set("category", v)} options={CATS} />
          </Field>
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={form.live}
              onChange={(e) => set("live", e.target.checked)}
              className="size-4 accent-magenta-bright"
            />
            直播中
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="点赞数">
            <Input value={form.likes} onChange={(e) => set("likes", e.target.value)} />
          </Field>
          <Field label="直播在线数">
            <Input value={form.liveViewers} onChange={(e) => set("liveViewers", e.target.value)} />
          </Field>
        </div>
        <Field label="封面 URL">
          <Input value={form.cover} onChange={(e) => set("cover", e.target.value)} />
        </Field>
        <Field label="视频 URL (src)">
          <Input value={form.src} onChange={(e) => set("src", e.target.value)} />
        </Field>
      </FormDrawer>

      <ConfirmDialog
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        title="删除该视频？"
        desc="此操作不可撤销。"
        confirmLabel="删除"
        onConfirm={doDelete}
      />
    </div>
  );
}
