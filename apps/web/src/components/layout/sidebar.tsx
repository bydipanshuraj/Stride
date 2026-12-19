"use client";
import { useParams } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";

import { SidebarItem } from "./sidebar-item";
import { SidebarProfile } from "./sidebar-profile";
import { SidebarTeams } from "./sidebar-teams";

import {
	RiInbox2Line,
	RiCheckboxCircleLine,
	RiCircleLine,
	RiTeamLine,
	RiQuestionLine,
	RiArrowRightSLine,
	RiAddLine,
	RiWechat2Fill,
	RiDashboardLine,
} from "react-icons/ri";
import ProjectSwitcher from "../project/project-switcher";
import { Button } from "../ui/button";
import { CreateTeamDialog } from "../team/create-team-dialog";

type SidebarProps = {
	counts?: {
		inbox?: number;
		myIssues?: number;
		chats?: number;
	};
	user?: {
		name: string;
		email: string;
		image?: string | null;
	};
};

export function Sidebar({ counts }: SidebarProps) {
	const { projectId } = useParams<{ projectId?: string }>();
	const [openTeams, setOpenTeams] = useState(false);

	return (
		<Suspense
			fallback={
				<aside className="h-full w-60 shrink-0 border-r border-sidebar-border bg-sidebar" />
			}
		>
			<aside className="flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-2">
				<div className="mb-3">
					<Suspense fallback={null}>
						<ProjectSwitcher />
					</Suspense>
				</div>

				<div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
					<nav
						aria-label="Personal navigation"
						className="flex flex-col gap-0.5"
					>
						<SidebarItem
							icon={<RiInbox2Line />}
							label="Inbox"
							href="/inbox"
							count={counts?.inbox}
						/>

						<SidebarItem
							icon={<RiCheckboxCircleLine />}
							label="My issues"
							href="/my-issues"
							count={counts?.myIssues}
						/>

						<SidebarItem
							icon={<RiWechat2Fill />}
							label="Chats"
							href="/chat"
							count={counts?.chats}
						/>
					</nav>

					<SidebarSection title="project">
						<SidebarItem
							icon={<RiDashboardLine />}
							label="Overview"
							href={
								projectId
									? `/projects/${encodeURIComponent(projectId)}`
									: ""
							}
							exact
						/>
						{projectId && (
							<SidebarItem
								icon={<RiCircleLine />}
								label="Issues"
								href={`/projects/${encodeURIComponent(projectId)}/issues`}
							/>
						)}

						{projectId && (
							<SidebarItem
								icon={<RiTeamLine />}
								label="Members"
								href={`/projects/${encodeURIComponent(projectId)}/members`}
							/>
						)}
					</SidebarSection>

					<SidebarSection title="Your teams">
						<SidebarTeams />

						<Button
							type="button"
							variant="ghost"
							disabled={!projectId}
							onClick={() => setOpenTeams(true)}
							className="h-8 w-full justify-start gap-1.5 px-2 text-[15px] font-normal text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
						>
							<RiAddLine className="size-4" />
							Create team
						</Button>
					</SidebarSection>
				</div>

				<div className="flex shrink-0 flex-col gap-0.5 pt-3">
					<SidebarItem
						icon={<RiQuestionLine />}
						label="Support"
						href="/support"
					/>

					<SidebarProfile />
				</div>
			</aside>
			{openTeams && projectId && (
				<CreateTeamDialog
					key={projectId}
					open={openTeams}
					onOpenChange={setOpenTeams}
				/>
			)}
		</Suspense>
	);
}

function SidebarSection({
	title,
	children,
}: {
	title: string;
	children: ReactNode;
}) {
	return (
		<details open className="sidebar-collapse group/section shrink-0">
			<summary className="flex h-8 cursor-pointer list-none select-none items-center gap-1 rounded-md px-2 text-[15px] text-muted-foreground transition-colors hover:text-sidebar-foreground hover:bg-sidebar-accent/60 [&::-webkit-details-marker]:hidden">
				<span>{title}</span>

				<RiArrowRightSLine className="size-4 shrink-0 transition-transform duration-150 group-open/section:rotate-90 motion-reduce:transition-none" />
			</summary>

			<nav aria-label={title} className="mt-1 flex flex-col gap-0.5">
				{children}
			</nav>
		</details>
	);
}
