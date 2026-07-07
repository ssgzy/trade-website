"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/components/ui/toast";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { ResourceToolbar } from "./ResourceToolbar";
import { FormDrawer } from "./FormDrawer";
import { ConfirmDialog } from "./ConfirmDialog";
import { Field, SelectField, JsonField, parseJsonField, stringifyJson } from "./fields";
import { admin, type EventDto } from "@/lib/api";

type Form = {
  title: string;
  city: string;
  countryCode: string;
  startDate: string;
  endDate: string;
  industry: string;
  status: string;
  lat: string;
  lng: string;
  organizer: string;
  venue: string;
  scale: string;
  intro: string;
  industriesJson: string;
  agendaJson: string;
  cover: string;
};

const blank: Form = {
  title: "",
  city: "",
  countryCode: "",
  startDate: "",
  endDate: "",
  industry: "",
  status: "OPEN",
  lat: "",
  lng: "",
  organizer: "",
  venue: "",
  scale: "",
  intro: "",
  industriesJson: "",
  agendaJson: "",
  cover: "",
};

const STATUS = [
  { value: "OPEN", label: "报名中 OPEN" },
  { value: "SOON", label: "即将开始 SOON" },
  { value: "ENDED", label: "已结束 ENDED" },
];

export function EventsAdmin() {
  const [rows, setRows] = React.useState<EventDto[]>([]);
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
      .listEventsRaw({ page })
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
  const openEdit = (r: EventDto) => {
    setEditId(r.id);
    setForm({
      title: r.title,
      city: r.city ?? "",
      countryCode: r.countryCode ?? "",
      startDate: r.startDate ?? "",
      endDate: r.endDate ?? "",
      industry: r.industry ?? "",
      status: r.status ?? "OPEN",
      lat: r.lat != null ? String(r.lat) : "",
      lng: r.lng != null ? String(r.lng) : "",
      organizer: r.organizer ?? "",
      venue: r.venue ?? "",
      scale: r.scale ?? "",
      intro: r.intro ?? "",
      industriesJson: stringifyJson(r.industries),
      agendaJson: stringifyJson(r.agenda),
      cover: r.cover ?? "",
    });
    setOpen(true);
  };

  const submit = async () => {
    if (!form.title.trim()) {
      toast("标题必填", "info");
      return;
    }
    let industries: string[];
    let agenda: unknown[];
    try {
      industries = parseJsonField<string[]>(form.industriesJson, []);
      agenda = parseJsonField<unknown[]>(form.agendaJson, []);
    } catch {
      toast("industries / agenda JSON 格式错误", "info");
      return;
    }
    const body = {
      title: form.title,
      city: form.city || null,
      countryCode: form.countryCode || null,
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      industry: form.industry || null,
      status: form.status,
      lat: form.lat ? Number(form.lat) : null,
      lng: form.lng ? Number(form.lng) : null,
      organizer: form.organizer || null,
      venue: form.venue || null,
      scale: form.scale || null,
      intro: form.intro || null,
      industries,
      agenda,
      cover: form.cover || null,
    };
    setBusy(true);
    try {
      if (editId) await admin.updateEvent(editId, body);
      else await admin.createEvent(body);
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
      await admin.deleteEvent(delId);
      toast("已删除", "success");
      reload();
    } catch {
      /* ignore */
    }
  };

  const columns: Column<EventDto>[] = [
    { header: "名称", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "城市/国家", cell: (r) => `${r.city ?? "—"} · ${r.countryCode ?? "—"}` },
    { header: "起止", cell: (r) => `${r.startDate ?? "—"}${r.endDate ? " ~ " + r.endDate : ""}` },
    { header: "状态", cell: (r) => <Badge variant="outline">{r.status}</Badge> },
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
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无展会" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <FormDrawer open={open} onOpenChange={setOpen} title={editId ? "编辑展会" : "新建展会"} busy={busy} onSubmit={submit}>
        <Field label="名称" required>
          <Input value={form.title} onChange={(e) => set("title", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="城市">
            <Input value={form.city} onChange={(e) => set("city", e.target.value)} />
          </Field>
          <Field label="国家(ISO2)">
            <Input value={form.countryCode} onChange={(e) => set("countryCode", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="开始日期" hint="YYYY-MM-DD">
            <Input value={form.startDate} onChange={(e) => set("startDate", e.target.value)} />
          </Field>
          <Field label="结束日期" hint="可空">
            <Input value={form.endDate} onChange={(e) => set("endDate", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="状态">
            <SelectField value={form.status} onChange={(v) => set("status", v)} options={STATUS} />
          </Field>
          <Field label="行业">
            <Input value={form.industry} onChange={(e) => set("industry", e.target.value)} />
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="纬度 lat">
            <Input value={form.lat} onChange={(e) => set("lat", e.target.value)} />
          </Field>
          <Field label="经度 lng">
            <Input value={form.lng} onChange={(e) => set("lng", e.target.value)} />
          </Field>
        </div>
        <Field label="主办方">
          <Input value={form.organizer} onChange={(e) => set("organizer", e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="场馆">
            <Input value={form.venue} onChange={(e) => set("venue", e.target.value)} />
          </Field>
          <Field label="规模">
            <Input value={form.scale} onChange={(e) => set("scale", e.target.value)} />
          </Field>
        </div>
        <Field label="简介">
          <Textarea value={form.intro} onChange={(e) => set("intro", e.target.value)} />
        </Field>
        <Field label="行业标签 industries（JSON 数组）">
          <JsonField value={form.industriesJson} onChange={(v) => set("industriesJson", v)} rows={2} />
        </Field>
        <Field label="议程 agenda（JSON 数组）" hint='[{"date":"2026-09-12","time":"09:30","topic":"开幕式"}]'>
          <JsonField value={form.agendaJson} onChange={(v) => set("agendaJson", v)} />
        </Field>
        <Field label="封面 URL">
          <Input value={form.cover} onChange={(e) => set("cover", e.target.value)} />
        </Field>
      </FormDrawer>

      <ConfirmDialog
        open={!!delId}
        onOpenChange={(o) => !o && setDelId(null)}
        title="删除该展会？"
        desc="此操作不可撤销。"
        confirmLabel="删除"
        onConfirm={doDelete}
      />
    </div>
  );
}
