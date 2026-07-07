import { JoinView } from "@/components/join/JoinView";

export const metadata = { title: "入驻" };

// 双端入驻引导 + 多步表单（演示，无敏感字段）。跟随全局主题。
export default function JoinPage() {
  return <JoinView />;
}
