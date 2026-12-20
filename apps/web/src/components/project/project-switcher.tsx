"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useProjects } from "@/hooks/use-project";
import { EntityIcon } from "@/components/appearance/entity-icon";
import { Button } from "../ui/button";

import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuTrigger,
	DropdownMenuSeparator,
} from "../ui/dropdown-menu";

import {
	RiExpandUpDownLine,
	RiCheckLine,
	RiAddLine,
	RiSettings3Line,
	RiSearchLine,
	RiUserAddLine,
} from "react-icons/ri";
import { CreateProjectDialog } from "./create-project-dialog";
import { useState } from "react";
import { InviteProjectMemberDialog, InviteTeamMemberDialog } from "./invite-project-member-dialog";

export function ProjectSwitcherSkeleton() {
	return (
		<div
			role="status"
			aria-label="Loading projects"
			className="h-8 w-36 animate-pulse rounded-md bg-sidebar-accent"
		/>
	);
}

export default function ProjectSwitcher() {
	const { workspaceSlug, projectId } = useParams<{
		workspaceSlug: string;
		projectId: string;
	}>();

	const [createProjectOpen, setCreateProjectOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [projectInviteOpen, setProjectInviteOpen] = useState(false);

	const {
		data: projects = [],
		isLoading,
		isError,
	} = useProjects(workspaceSlug);

	const activeProject = projects.find((project) => project.id === projectId);

	if (isLoading) {
		return <ProjectSwitcherSkeleton />;
	}

	if (isError) {
		return (
			<p className="px-2 text-xs text-muted-foreground">
				Failed to load projects
			</p>
		);
	}

	return (
		<div className="flex w-full min-w-0 items-center gap-1">
			<DropdownMenu
				modal={false}
				open={dropdownOpen}
				onOpenChange={(open) => {
					if (!open && !document.hasFocus()) {
						return;
					}

					setDropdownOpen(open);
				}}
			>
				<DropdownMenuTrigger asChild>
					<Button
						type="button"
						variant="ghost"
						className="flex-1 shrink overflow-hidden h-8 min-w-0  justify-start gap-2 px-2 hover:bg-sidebar-accent/60 data-open:bg-sidebar-accent focus-visible:ring-0"
					>
						<EntityIcon
							icon={activeProject?.icon}
							color={activeProject?.color}
							className="size-5"
						/>

						<span className="min-w-0 flex-1 truncate text-left text-sm font-medium">
							{activeProject?.name ??
								(projects.length === 0
									? "No projects"
									: "Select project")}
						</span>

						<RiExpandUpDownLine className="size-4 shrink-0 text-muted-foreground" />
					</Button>
				</DropdownMenuTrigger>

				<DropdownMenuContent align="start" className="w-60">
					<DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
						Switch project
					</DropdownMenuLabel>

					{projects.map((project) => {
						const isActive = project.id === projectId;

						return (
							<DropdownMenuItem key={project.id} asChild>
								<Link
									href={`/${encodeURIComponent(workspaceSlug)}/projects/${encodeURIComponent(project.id)}`}
									aria-current={isActive ? "page" : undefined}
									className="flex items-center gap-2"
								>
									<EntityIcon
										icon={project.icon}
										color={project.color}
										className="size-4"
									/>

									<span className="flex-1 truncate">
										{project.name}
									</span>

									{isActive && (
										<RiCheckLine className="size-4 shrink-0 text-muted-foreground" />
									)}
								</Link>
							</DropdownMenuItem>
						);
					})}

					{projects.length === 0 && (
						<p className="px-2 py-2 text-xs text-muted-foreground">
							No projects yet
						</p>
					)}

					<DropdownMenuSeparator />

					<DropdownMenuItem
						onSelect={() => setCreateProjectOpen(true)}
					>
						<RiAddLine className="size-4" />
						Create Project
					</DropdownMenuItem>

					{activeProject && (
						<DropdownMenuItem disabled>
							<RiSettings3Line className="size-4" />
							<span>Project settings</span>
						</DropdownMenuItem>
					)}
				</DropdownMenuContent>
			</DropdownMenu>
			<div className="flex ml-auto gap-0.5 shrink-0 items-centere ">
				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="size-8 shrink-0 text-muted-foreground hover:text-foreground group"
					aria-label="Search"
				>
					<RiSearchLine className="size-4 transition-transform duration-700 ease-in-out group-hover:transform-[rotate3d(1,1,0,360deg)]" />
				</Button>

				<Button
					type="button"
					variant="ghost"
					size="icon"
					className="size-8 shrink-0 text-muted-foreground hover:text-foreground"
					aria-label="Invite project members"
					disabled={!activeProject}
					onClick={() => setProjectInviteOpen(true)}
				>
					<RiUserAddLine className="size-4" />
				</Button>
			</div>
			<CreateProjectDialog
				open={createProjectOpen}
				onOpenChange={setCreateProjectOpen}
			/>
			{activeProject && (
				<InviteProjectMemberDialog
					projectId={activeProject.id}
					open={projectInviteOpen}
					onOpenChange={setProjectInviteOpen}
				/>
			)}
		</div>
	);
}
