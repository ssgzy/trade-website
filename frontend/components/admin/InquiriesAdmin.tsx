"use client";

import * as React from "react";
import { Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AdminTable, Pagination, type Column } from "./AdminTable";
import { admin, type InquiryDto } from "@/lib/api";

const STATUS_VARIANT: Record<string, "accent" | "magenta" | "outline"> = {
  CONVERTED: "accent",
  REPLIED: "magenta",
  PENDING: "outline",
  CLOSED: "outline",
};

/** 询盘只读监管。 */
export function InquiriesAdmin() {
  const [rows, setRows] = React.useState<InquiryDto[]>([]);
  const [page, setPage] = React.useState(0);
  const [totalPages, setTotalPages] = React.useState(1);
  const [total, setTotal] = React.useState(0);
  const [loading, setLoading] = React.useState(true);
  const [detail, setDetail] = React.useState<InquiryDto | null>(null);

  React.useEffect(() => {
    setLoading(true);
    admin
      .listAdminInquiries({ page })
      .then((p) => {
        setRows(p.content);
        setTotalPages(p.totalPages);
        setTotal(p.total);
      })
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [page]);

  const columns: Column<InquiryDto>[] = [
    { header: "商品", cell: (r) => <span className="font-medium">{r.productId ?? "—"}</span> },
    { header: "买家", cell: (r) => r.buyerId ?? "—", className: "text-fg-muted" },
    { header: "供应商", cell: (r) => r.supplierId ?? "—", className: "text-fg-muted" },
    { header: "数量", cell: (r) => r.qty ?? "—" },
    { header: "目标价", cell: (r) => r.targetPrice ?? "—" },
    {
      header: "状态",
      cell: (r) => <Badge variant={STATUS_VARIANT[r.status ?? ""] ?? "outline"}>{r.status}</Badge>,
    },
    {
      header: "",
      className: "w-10",
      cell: (r) => (
        <button
          onClick={() => setDetail(r)}
          className="inline-flex size-7 items-center justify-center rounded-md border border-border hover:bg-elevated"
          aria-label="详情"
        >
          <Eye className="size-3.5" />
        </button>
      ),
    },
  ];

  return (
    <div>
      <AdminTable columns={columns} rows={rows} rowKey={(r) => r.id} loading={loading} empty="暂无询盘" />
      <Pagination page={page} totalPages={totalPages} total={total} onPage={setPage} />

      <Sheet open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetTitle>询盘详情</SheetTitle>
          {detail && (
            <div className="mt-4 space-y-3 text-sm">
              <Row k="买家" v={detail.buyerId ?? "—"} />
              <Row k="供应商" v={detail.supplierId ?? "—"} />
              <Row k="商品" v={detail.productId ?? "—"} />
              <Row k="买家国家" v={detail.buyerCountry ?? "—"} />
              <Row k="数量" v={detail.qty ?? "—"} />
              <Row k="目标价" v={detail.targetPrice ?? "—"} />
              <Row k="状态" v={detail.status ?? "—"} />
              {detail.message && (
                <div>
                  <h4 className="mb-1 text-xs font-semibold text-fg-faint">留言</h4>
                  <p className="rounded-md bg-surface px-2.5 py-2 text-xs text-fg-muted">{detail.message}</p>
                </div>
              )}
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between gap-3 border-b border-border pb-1.5">
      <span className="text-fg-faint">{k}</span>
      <span className="text-right text-fg">{v}</span>
    </div>
  );
}
