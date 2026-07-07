"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/components/ui/toast";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { ResourceToolbar } from "./ResourceToolbar";
import { FormDrawer } from "./FormDrawer";
import { ConfirmDialog } from "./ConfirmDialog";
import { Field, SelectField, JsonField, parseJsonField, stringifyJson } from "./fields";
import { admin, type ProductDto } from "@/lib/api";

type Form = {
  supplierId: string;
  title: string;
  industry: string;
  countryCode: string;
  priceRange: string;
  moq: string;
  hasVideo: boolean;
  cover: string;
  status: string;
  specsJson: string;
  priceTiersJson: string;
};

const blank: Form = {
  supplierId: "",
  title: "",
  industry: "",
  countryCode: "",
  priceRange: "",
  moq: "",
  hasVideo: false,
  cover: "",
  status: "ON",
  specsJson: "",
  priceTiersJson: "",
};

export function ProductsAdmin() {
  const [rows, setRows] = React.useState<ProductDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [q, setQ] = React.useState("");

  const [open, setOpen] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<Form>(blank);
  const [busy, setBusy] = React.useState(false);
  const [delId, setDelId] = React.useState<string | null>(null);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const reload = React.useCallback(() => {
    setLoading(true);
    admin
      .listProductsRaw({ page, q })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page, q]);

  React.useEffect(() => {
    reload();
  }, [reload]);

  const openNew = () => {
    setEditId(null);
    setForm(blank);
    setOpen(true);
  };
  const openEdit = (r: ProductDto) => {
    setEditId(r.id);
    setForm({
      supplierId: r.supplierId ?? "",
      title: r.title,
      industry: r.industry ?? "",
      countryCode: r.countryCode ?? "",
      priceRange: r.priceRange ?? "",
      moq: r.moq ?? "",
      hasVideo: r.hasVideo,
      cover: r.cover ?? "",
      status: r.status ?? "ON",
      specsJson: stringifyJson(r.specs),
      priceTiersJson: stringifyJson(r.priceTiers),
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.supplierId.trim() || !form.title.trim()) {
      toast("供应商 ID 与标题必填", "info");
      return;
    }
    let specs: Record<string, string>;
    let priceTiers: unknown[];
    try {
      specs = parseJsonField<Record<string, string>>(form.specsJson, {});
      priceTiers = parseJsonField<unknown[]>(form.priceTiersJson, []);
    } catch {
      toast("specs / priceTiers JSON 格式错误", "info");
      return;
    }
    const body = {
      supplierId: form.supplierId,
      title: form.title,
      industry: form.industry || null,
      countryCode: form.countryCode || null,
      priceRange: form.priceRange || null,
      moq: form.moq || null,
      hasVideo: form.hasVideo,
      cover: form.cover || null,
      status: form.status,
      specs,
      priceTiers,
    };
    setBusy(true);
    try {
      if (editId) await admin.updateProduct(editId, body);
      else await admin.createProduct(body);
      toast(editId ? "已保存" : "已创建", "success");
      setOpen(false);
      reload();
    } catch {
      /* http 层已提示 */
    } finally {
      setBusy(false);
    }
  };

  const doDelete = async () => {
    if (!delId) return;
    try {
      await admin.deleteProduct(delId);
      toast("已删除", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const columns: Column<ProductDto>[] = [
    { header: "标题", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "供应商", cell: (r) => r.supplierId ?? "—", className: "text-fg-muted" },
    { header: "行业", cell: (r) => r.industry ?? "—" },
    { header: "国家", cell: (r) => r.countryCode ?? "—" },
    { header: "价格", cell: (r) => <span className="text-accent">{r.priceRange ?? "—"}</span> },
    {
      header: "状态",
      cell: (r) => (
        <Badge variant={r.status === "ON" ? "accent" : "outline"}>{r.status}</Badge>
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
      <ResourceToolbar
        search={q}
        onSearch={(v) => {
          setPage(0);
          setQ(v);
        }}
        onNew={openNew}
        placeholder="搜索商品标题…"
      />
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无商品" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <FormDrawer
        open={open}
        onOpenChange={setOpen}
        title={editId ? "编辑商品" : "新建商品"}
        busy={busy}
        onSubmit={submit}
      >
        <Field label="供应商 ID" required>
          <Input value={form.supplierId} onChange={(e) => set("supplierId", e.target.value)} />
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
          <Field label="价格区间">
            <Input value={form.priceRange} onChange={(e) => set("priceRange", e.target.value)} />
          </Field>
          <Field label="起订量 MOQ">
            <Input value={form.moq} onChange={(e) => set("moq", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="上下架">
            <SelectField
              value={form.status}
              onChange={(v) => set("status", v)}
              options={[
                { value: "ON", label: "上架 ON" },
                { value: "OFF", label: "下架 OFF" },
              ]}
            />
          </Field>
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input
              type="checkbox"
              checked={form.hasVideo}
              onChange={(e) => set("hasVideo", e.target.checked)}
              className="size-4 accent-magenta-bright"
            />
            有视频
          </label>
        </div>
        <Field label="封面 URL">
          <Input value={form.cover} onChange={(e) => set("cover", e.target.value)} />
        </Field>
        <Field label="规格 specs（JSON 键值对）" hint='如 {"材质":"PP","认证":"ISO9001"}'>
          <JsonField value={form.specsJson} onChange={(v) => set("specsJson", v)} />
        </Field>
        <Field label="价格阶梯 priceTiers（JSON 数组）" hint='如 [{"minQty":5000,"price":"¥4.8/件"}]'>
          <JsonField value={form.priceTiersJson} onChange={(v) => set("priceTiersJson", v)} />
        </Field>
      </FormDrawer>

      <ConfirmDialog
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        title="删除该商品？"
        desc="此操作不可撤销，将从数据库删除。"
        confirmLabel="删除"
        onConfirm={doDelete}
      />
    </div>
  );
}
