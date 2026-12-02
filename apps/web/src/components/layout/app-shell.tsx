import type { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { WorkspaceRail } from "./workspace-rail";

interface AppShellProps {
  children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background">
      {/*<WorkspaceRail />*/}

      <Sidebar />

      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {children}
      </main>
    </div>
  );
}