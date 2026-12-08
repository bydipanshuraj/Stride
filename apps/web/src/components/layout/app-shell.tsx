import { Suspense, type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { WorkspaceRail } from "./workspace-rail";

interface AppShellProps {
	children: ReactNode;
}

export function AppShell({ children }: AppShellProps) {
	return (
		<div className="flex h-dvh w-full overflow-hidden bg-background">
			<Suspense
				fallback={
					<aside
						aria-hidden="true"
						className="w-16 shrink-0 border-r border-sidebar-border bg-workspace-rail"
					/>
				}
			>
				<WorkspaceRail />
			</Suspense>
			<Suspense
				fallback={
					<aside
						aria-hidden="true"
						className="w-60 shrink-0 border-r border-sidebar-border bg-sidebar"
					/>
				}
			>
				<Sidebar />
			</Suspense>

			<main className="flex min-w-0 flex-1 flex-col overflow-hidden">
				{children}
			</main>
		</div>
	);
}
