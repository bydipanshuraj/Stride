"use client";

import { useParams } from "next/navigation";
import { useWorkspace } from "@/hooks/use-workspace";
import { useUserTeams } from "@/hooks/use-teams";
import { SidebarItem } from "./sidebar-item";
import { cn } from "@/lib/utils";

import { TbChevronRight, TbCircleDot, TbStack2, TbUsers } from "react-icons/tb";
import { Team } from "@/types/teams";

const TEAM_COLORS = [
	"bg-chart-1/15 text-chart-1",
	"bg-chart-2/15 text-chart-2",
	"bg-chart-3/15 text-chart-3",
	"bg-chart-4/15 text-chart-4",
	"bg-chart-5/15 text-chart-5",
];



function teamColor(id: string) {
	let hash = 0;

	for (const ch of id) {
		hash = (hash * 31 + ch.charCodeAt(0)) | 0;
	}

	return TEAM_COLORS[Math.abs(hash) % TEAM_COLORS.length];
}

export function SidebarTeams() {
	const { workspaceSlug } = useParams<{
		workspaceSlug: string;
	}>();

	const {
		data: workspace,
		isLoading: isWorkspaceLoading,
		isError: isWorkspaceError,
	} = useWorkspace(workspaceSlug);

	const {
		data: teams = [],
		isLoading,
		isError,
	} = useUserTeams(workspace?.id ?? "");

	console.log("Workspace ID:", workspace?.id);
	console.log("User teams:", teams);
	console.log("Teams error:", isError);

	if (isWorkspaceLoading || isLoading) {
		return (
			<div className="flex h-8 items-center gap-2 px-2">
				<div className="size-4 shrink-0 animate-pulse rounded bg-sidebar-accent" />
				<div className="size-5 shrink-0 animate-pulse rounded bg-sidebar-accent" />
				<div className="h-3.5 w-24 animate-pulse rounded bg-sidebar-accent" />
			</div>
		);
	}

	if (isWorkspaceError || isError) {
		return (
			<p className="px-2 py-1 text-xs text-muted-foreground">
				Failed to load teams
			</p>
		);
	}

	if (!workspace) return null;

	return (
		<>
			{teams.map((team) => (
				<SidebarTeamItem key={team.id} team={team} />
			))}
		</>
	);
}

function SidebarTeamItem({ team }: { team: Team }) {

	const teamPath = `/projects/${encodeURIComponent(team.projectId)}/teams/${encodeURIComponent(team.id)}`;

	return (
		<details className="sidebar-collapse group/team">
			<summary className="flex h-8 cursor-pointer list-none select-none items-center gap-4 rounded-md px-2 text-[15px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground [&::-webkit-details-marker]:hidden">
				<span
					className={cn(
						"flex size-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold",
						teamColor(team.id),
					)}
				>
					{team.name.charAt(0).toUpperCase()}
				</span>

				<span className="truncate">{team.name}</span>
				<TbChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open/team:rotate-90 motion-reduce:transition-none" />
			</summary>

			<div className="ml-4 mt-0.5 flex flex-col gap-0.5  pl-3">
				<SidebarItem
					icon={<TbCircleDot />}
					label="Issues"
					href={`${teamPath}/issues`}
				/>

				<SidebarItem
					icon={<TbStack2 />}
					label="Projects"
					href={`${teamPath}/projects`}
				/>
				<SidebarItem
					icon={<TbUsers/>}
					label="Members"
					href={`${teamPath}/members`}
				/>

			</div>
		</details>
	);
}
