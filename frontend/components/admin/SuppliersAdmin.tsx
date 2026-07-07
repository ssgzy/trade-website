"use client";

import * as React from "react";
import { Pencil, BadgeCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { ResourceToolbar } from "./ResourceToolbar";
import { FormDrawer } from "./FormDrawer";
import { Field, JsonField, parseJsonField, stringifyJson } from "./fields";
import { admin, type SupplierDto } from "@/lib/api";

type Form = {
  name: string;
  countryCode: string;
  rating: string;
  since: string;
  banner: string;
  intro: string;
  industriesJson: string;
};

export function SuppliersAdmin() {
  const [rows, setRows] = React.useState<SupplierDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);

  const [open, setOpen] = React.useState(false);
  const [editId, setEditId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState<Form>({
    name: "",
    countryCode: "",
    rating: "",
    since: "",
    banner: "",
    intro: "",
    industriesJson: "",
  });
  const [busy, setBusy] = React.useState(false);

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  const reload = React.useCallback(() => {
    setLoading(true);
    admin
      .listSuppliersRaw({ page })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page]);

  React.useEffect(() => reload(), [reload]);

  const openEdit = (r: SupplierDto) => {
    setEditId(r.id);
    setForm({
      name: r.name,
      countryCode: r.countryCode ?? "",
      rating: r.rating != null ? String(r.rating) : "",
      since: r.since != null ? String(r.since) : "",
      banner: r.banner ?? "",
      intro: r.intro ?? "",
      industriesJson: stringifyJson(r.industries),
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!editId) return;
    let industries: string[];
    try {
      industries = parseJsonField<string[]>(form.industriesJson, []);
    } catch {
      toast("industries JSON 格式错误", "info");
      return;
    }
    setBusy(true);
    try {
      await admin.updateSupplier(editId, {
        name: form.name,
        countryCode: form.countryCode || null,
        rating: form.rating ? Number(form.rating) : null,
        since: form.since ? Number(form.since) : null,
        banner: form.banner || null,
        intro: form.intro || null,
        industries,
      });
      toast("已保存", "success");
      setOpen(false);
      reload();
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
    }
  };

  const verify = async (id: string) => {
    try {
      await admin.verifySupplier(id);
      toast("已认证", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const columns: Column<SupplierDto>[] = [
    { header: "名称", cell: (r) => <span className="font-medium">{r.name}</span> },
    { header: "国家", cell: (r) => r.countryCode ?? "—" },
    {
      header: "认证",
      cell: (r) =>
        r.verified ? (
          <Badge variant="accent">已认证</Badge>
        ) : (
          <Button size="sm" variant="outline" onClick={() => verify(r.id)}>
            <BadgeCheck className="size-3.5" />
            认证
          </Button>
        ),
    },
    { header: "评分", cell: (r) => (r.rating != null ? r.rating : "—") },
    {
      header: "操作",
      className: "w-16",
      cell: (r) => (
        <button
          onClick={() => openEdit(r)}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated"
          aria-label="编辑"
        >
          <Pencil className="size-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <ResourceToolbar />
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无供应商" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <FormDrawer open={open} onOpenChange={setOpen} title="编辑供应商档案" busy={busy} onSubmit={submit}>
        <Field label="名称" required>
          <Input value={form.name} onChange={(e) => set("name", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="国家(ISO2)">
            <Input value={form.countryCode} onChange={(e) => set("countryCode", e.target.value)} />
          </Field>
          <Field label="评分">
            <Input value={form.rating} onChange={(e) => set("rating", e.target.value)} />
          </Field>
        </div>
        <Field label="成立年">
          <Input value={form.since} onChange={(e) => set("since", e.target.value)} />
        </Field>
        <Field label="行业 industries（JSON 数组）" hint='如 ["建材","物流"]'>
          <JsonField value={form.industriesJson} onChange={(v) => set("industriesJson", v)} rows={3} />
        </Field>
        <Field label="Banner URL">
          <Input value={form.banner} onChange={(e) => set("banner", e.target.value)} />
        </Field>
        <Field label="简介">
          <Textarea value={form.intro} onChange={(e) => set("intro", e.target.value)} />
        </Field>
      </FormDrawer>
    </div>
  );
}
