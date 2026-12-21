"use client";

import { Suspense } from "react";
import { cn } from "cn";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
	RiBuilding2Line,
	RiMailLine,
	RiStackLine,
	RiTaskLine,
	RiTeamLine,
} from "react-icons/ri";
import { useInvitations } from "@/hooks/use-invitations";
import { InvitationCard } from "@/components/invitations/invitation-card";
import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { StatusGroup } from "@/components/shared/status-group";

const views = [
	{ value: "pending", label: "Pending" },
	{ value: "history", label: "History" },
] as const;

function InvitationTabs() {
	const searchParams = useSearchParams();

	const selectedView = searchParams.get("view");

	const {
		data: invitations = [],
		isPending,
		isError,
		error,
	} = useInvitations();

	const view =
		selectedView === "pending" || selectedView === "history"
			? selectedView
			: "pending";
	const visibleInvitations = invitations.filter(({ status }) =>
		view === "pending"
			? status === "PENDING"
			: status === "ACCEPTED" || status === "REJECTED",
	);

	const groups = [
		{
			scope: "PROJECT",
			title: "Project",
			tone: "planned",
			icon: RiStackLine,
		},
		{ scope: "TEAM", title: "Team", tone: "active", icon: RiTeamLine },
		{ scope: "ISSUE", title: "Issue", tone: "completed", icon: RiTaskLine },
		{
			scope: "WORKSPACE",
			title: "Workspace",
			tone: "default",
			icon: RiBuilding2Line,
		},
	] as const;
	return (
		<>
			<div className="mt-2 flex shrink-0 items-center gap-2 px-1">
				{views.map(({ value, label }) => (
					<Link
						key={value}
						href={`?view=${value}`}
						scroll={false}
						aria-current={view === value ? "page" : undefined}
						className={cn(
							"inline-flex h-7  items-center rounded-lg px-3 text-sm bg-accent text-muted-foreground hover:bg-popover-accent hover:text-foreground",
							view === value && "bg-input text-foreground",
						)}
					>
						{label}
					</Link>
				))}
			</div>
			<div className="min-h-0 flex-1 overflow-y-auto px-1 pb-4">
				<div className="w-full">
					{isPending ? (
						<p role="status">Loading invitations…</p>
					) : isError ? (
						<p role="alert" className="text-destructive">
							{error.message}
						</p>
					) : visibleInvitations.length === 0 ? (
						<p className="text-muted-foreground">
							{view === "pending"
								? "No pending invitations."
								: "No invitation history."}
						</p>
					) : (
						<div>
							{groups.map(
								({ scope, title, tone, icon: Icon }) => {
									const matches = visibleInvitations.filter(
										(invitation) =>
											invitation.scope === scope,
									);

									if (matches.length === 0) return null;

									return (
										<StatusGroup
											key={scope}
											title={title}
											count={matches.length}
											tone={tone}
											icon={
												<Icon
													className="size-4"
													aria-hidden="true"
												/>
											}
										>
											<ul>
												{matches.map((invitation) => (
													<InvitationCard
														key={invitation.id}
														invitation={invitation}
													/>
												))}
											</ul>
										</StatusGroup>
									);
								},
							)}
						</div>
					)}
				</div>
			</div>
		</>
	);
}

export default function InvitationsPage() {
	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<WorkspacePageHeader
				title={
					<span className="flex items-center gap-2">
						<RiMailLine
							aria-hidden="true"
							className="size-4 text-muted-foreground"
						/>
						Invitations
					</span>
				}
			/>
			<Suspense fallback={null}>
				<InvitationTabs />
			</Suspense>
		</div>
	);
}
