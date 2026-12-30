"use client";

import {
	Suspense,
	createContext,
	useContext,
	useState,
	type ReactNode,
} from "react";
import { Sidebar } from "./sidebar";
import { WorkspaceRail } from "./workspace-rail";
import { usePathname } from "next/navigation";
import { usePresence } from "@/hooks/use-presence";

interface AppShellProps {
	children: ReactNode;
}

const SidebarContext = createContext<{
	sidebarOpen: boolean;
	toggleSidebar: () => void;
} | null>(null);

export function useAppSidebar() {
	const sidebar = useContext(SidebarContext);

	if (!sidebar) {
		throw new Error("useAppSidebar must be used inside AppShell");
	}

	return sidebar;
}

export function AppShell({ children }: AppShellProps) {
	usePresence();
	const [sidebarOpen, setSidebarOpen] = useState(true);

	const isInvitationsPage = usePathname() === "/invitations";

	function toggleSidebar() {
		setSidebarOpen((open) => !open);
	}

	return (
		<SidebarContext.Provider value={{ sidebarOpen, toggleSidebar }}>
			<div className="flex h-dvh w-full overflow-hidden bg-background">
				<Suspense
					fallback={
						<aside
							aria-hidden="true"
							className="w-16 shrink-0 border-r border-sidebar-border bg-workspace-rail"
						/>
					}
				>
					<WorkspaceRail isInvitationsActive={isInvitationsPage} />
				</Suspense>

				{!isInvitationsPage && (
					<div
						id="workspace-sidebar"
						hidden={!sidebarOpen}
						className="shrink-0"
					>
						<Suspense
							fallback={
								<aside
									aria-hidden="true"
									className="h-full w-60 border-r border-sidebar-border bg-sidebar"
								/>
							}
						>
							<Sidebar />
						</Suspense>
					</div>
				)}

				<main className="flex min-w-0 flex-1 flex-col overflow-hidden">
					{children}
				</main>
			</div>
		</SidebarContext.Provider>
	);
}
