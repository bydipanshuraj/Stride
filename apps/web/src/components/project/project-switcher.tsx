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
} from "react-icons/ri";
import { CreateProjectDialog } from "./create-project-dialog";
import { useState } from "react";

export default function ProjectSwitcher() {
	const { workspaceSlug, projectId } = useParams<{
		workspaceSlug: string;
		projectId?: string;
	}>();

	const [createProjectOpen, setCreateProjectOpen] = useState(false);
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const {
		data: projects = [],
		isLoading,
		isError,
	} = useProjects(workspaceSlug);

	const activeProject = projects.find((project) => project.id === projectId);

	if (isLoading) {
		return (
			<div className="h-8 min-w-0 flex-1 animate-pulse rounded-md bg-sidebar-accent" />
		);
	}

	if (isError) {
		return (
			<p className="px-2 text-xs text-muted-foreground">
				Failed to load projects
			</p>
		);
	}

	return (
		<>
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
						className="h-8 min-w-0 flex-1 justify-start gap-2 px-2 hover:bg-sidebar-accent/60 data-open:bg-sidebar-accent focus-visible:ring-0"
					>
						<EntityIcon
							icon={activeProject?.icon}
							color={activeProject?.color}
							className="size-5"
						/>

						<span className="flex-1 truncate text-left text-sm font-medium">
							{activeProject?.name ??
								(projects.length === 0
									? "No projects"
									: "Loading...")}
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
									href={`/${workspaceSlug}/projects/${project.id}`}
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
			<CreateProjectDialog
				open={createProjectOpen}
				onOpenChange={setCreateProjectOpen}
			/>
		</>
	);
}
