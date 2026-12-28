"use client";

import type { ReactNode } from "react";
import { TbLayoutSidebarLeftCollapse, TbLayoutSidebarLeftExpand } from "react-icons/tb";
import { Button } from "@/components/ui/button";
import { useAppSidebar } from "./app-shell";

export function WorkspacePageHeader({
	title,
	actions,
}: {
	title: ReactNode;
	actions?: ReactNode;
}) {
	const { sidebarOpen, toggleSidebar } = useAppSidebar();
	const SidebarIcon = sidebarOpen ? TbLayoutSidebarLeftCollapse : TbLayoutSidebarLeftExpand;

	return (
		<header className="flex h-12 shrink-0 items-center justify-between gap-2 border-b border-border px-4">
			<div className="flex min-w-0 items-center gap-2">
				<Button
					type="button"
					variant="ghost"
					size="icon"
					aria-label={
						sidebarOpen ? "Collapse sidebar" : "Expand sidebar"
					}
					aria-expanded={sidebarOpen}
					aria-controls="workspace-sidebar"
					onClick={toggleSidebar}
					className="text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
				>
					<SidebarIcon className="size-4" aria-hidden="true" />
				</Button>
				<h1 className="min-w-0 truncate text-sm font-medium">
					{title}
				</h1>
			</div>
			{actions}
		</header>
	);
}
