"use client";

import * as React from "react";
import { useReducedMotion } from "framer-motion";
import { Container } from "@/components/common/Container";
import { InquiryDrawer } from "@/components/discover/InquiryDrawer";
import { MatchPrompt } from "./MatchPrompt";
import { MatchAnalyzing } from "./MatchAnalyzing";
import { MatchResults } from "./MatchResults";
import { RfqForm } from "./RfqForm";
import { SupplyDemands } from "./SupplyDemands";
import { matchQuery, type MatchOutput } from "@/lib/matcher";
import { useAppStore } from "@/lib/store";
import type { Supplier, Product } from "@/lib/types";

type Phase = "idle" | "analyzing" | "results";

/** /match 编排：买家「货找人」全流程；卖家切「需求找货」。 */
export function MatchClient({ initialQ }: { initialQ?: string }) {
  const role = useAppStore((s) => s.role);
  const reduced = !!useReducedMotion();

  const [query, setQuery] = React.useState(initialQ ?? "");
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [output, setOutput] = React.useState<MatchOutput | null>(null);
  const [inq, setInq] = React.useState<{
    open: boolean;
    supplier?: Supplier;
    product?: Product;
  }>({ open: false });
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );

  const run = React.useCallback(
    (text: string) => {
      const out = matchQuery(text);
      setOutput(out);
      clearTimeout(timer.current);
      if (reduced) {
        setPhase("results");
        return;
      }
      setPhase("analyzing");
      timer.current = setTimeout(() => setPhase("results"), 1200);
    },
    [reduced],
  );

  // ?q 预填则自动跑一次
  React.useEffect(() => {
    if (initialQ && initialQ.trim()) run(initialQ);
    return () => clearTimeout(timer.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 卖家态：需求找货
  if (role === "supply") {
    return (
      <Container className="py-12">
        <SupplyDemands />
      </Container>
    );
  }

  return (
    <Container className="py-12">
      <MatchPrompt
        value={query}
        onChange={setQuery}
        onSubmit={() => query.trim() && run(query)}
      />

      {phase === "analyzing" && output && (
        <div className="mt-10">
          <MatchAnalyzing parsed={output.parsed} />
        </div>
      )}
      {phase === "results" && output && (
        <div className="mt-10">
          <MatchResults
            output={output}
            onInquiry={(supplier, product) =>
              setInq({ open: true, supplier, product })
            }
          />
        </div>
      )}

      <RfqForm />

      <InquiryDrawer
        supplier={inq.supplier}
        product={inq.product}
        open={inq.open}
        onOpenChange={(o) => setInq((s) => ({ ...s, open: o }))}
      />
    </Container>
  );
}
