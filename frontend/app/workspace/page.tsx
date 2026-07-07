import { WorkspaceClient } from "@/components/workspace/WorkspaceClient";

export const metadata = { title: "工作台" };

// 用户工作台（双端）。跟随全局主题。免登录直接进演示用户，随 Header 角色切视角。
export default function WorkspacePage() {
  return <WorkspaceClient />;
}
