"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useWorkspaces } from "@/hooks/use-workspace";
import { Avatar, AvatarImage, AvatarFallback } from "../ui/avatar";
import { CreateWorkspaceDialog } from "@/components/workspace/create-workspace-dialog";
import { RiAddLine, RiMailLine } from "react-icons/ri";
import { cn } from "@/lib/utils";

interface WorkspaceRailProps {
	isInvitationsActive: boolean;
}

export function WorkspaceRail({
	isInvitationsActive,
}: WorkspaceRailProps) {
	const { workspaceSlug } = useParams<{
		workspaceSlug?: string;
	}>();

	const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);

	const { data: workspaces = [], isLoading, isError } = useWorkspaces();

	return (
		<>
			<aside className="flex w-16 shrink-0 flex-col items-center border-r border-sidebar-border bg-workspace-rail py-3">
				<nav className="flex w-full flex-col items-center gap-2.5">
					{isLoading &&
						Array.from({ length: 3 }).map((_, index) => (
							<div
								key={index}
								className="size-10 animate-pulse rounded-xl bg-sidebar-accent"
							/>
						))}

					{isError && (
						<span className="text-xs text-muted-foreground">
							Failed
						</span>
					)}

					{workspaces.map((workspace) => {
						const isActive = workspace.slug === workspaceSlug;

						return (
							<div
								key={workspace.id}
								className="relative flex w-full items-center justify-center"
							>
								{isActive && (
									<span className="absolute left-0 h-7 w-0.5 rounded-full bg-primary" />
								)}

								<Link
									href={`/${encodeURIComponent(workspace.slug)}`}
									title={workspace.name}
									aria-label={workspace.name}
									aria-current={isActive ? "page" : undefined}
									className={cn(
										"flex size-10 items-center justify-center rounded-xl transition-colors",
										isActive
											? "bg-sidebar-accent"
											: "hover:bg-sidebar-accent/60",
									)}
								>
									<Avatar className="size-10 rounded-xl">
										<AvatarImage
											src={workspace.logoUrl ?? undefined}
											alt={workspace.name}
											className="object-cover"
										/>

										<AvatarFallback className="rounded-xl bg-sidebar-accent text-sm font-medium">
											{workspace.name
												.charAt(0)
												.toUpperCase()}
										</AvatarFallback>
									</Avatar>
								</Link>
							</div>
						);
					})}

					{/*<div className="my-1 h-px w-8 bg-sidebar-border" />*/}

					<button
						type="button"
						title="Create workspace"
						aria-label="Create workspace"
						onClick={() => setCreateWorkspaceOpen(true)}
						className="flex size-10 items-center justify-center rounded-xl border border-sidebar-border text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
					>
						<RiAddLine className="size-5" />
					</button>

					<div className="my-1 h-px w-8 bg-sidebar-border" />

					<div className="relative flex w-full items-center justify-center">
						{isInvitationsActive && (
							<span className="absolute left-0 h-7 w-0.5 rounded-full bg-primary" />
						)}

						<Link
							href="/invitations"
							title="Invitations"
							aria-label="Invitations"
							aria-current={
								isInvitationsActive ? "page" : undefined
							}
							className={cn(
								"flex size-10 items-center justify-center rounded-xl transition-colors",
								isInvitationsActive
									? "bg-sidebar-accent text-foreground"
									: "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-foreground",
							)}
						>
							<RiMailLine className="size-5" />
						</Link>
					</div>
				</nav>
			</aside>

			<CreateWorkspaceDialog
				open={createWorkspaceOpen}
				onOpenChange={setCreateWorkspaceOpen}
			/>
		</>
	);
}