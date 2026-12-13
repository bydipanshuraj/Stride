"use client";

import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { useParams } from "next/navigation";
import { useProject } from "@/hooks/use-project";

export default function ProjectPage() {
	const { projectId } = useParams<{ projectId: string }>();
	const { data: project, isPending, isError } = useProject(projectId);

	return (
		<>
			<WorkspacePageHeader title="Overview" />
			<div className="min-h-0 flex-1 overflow-y-auto p-6">
				{isPending ? (
					<div role="status" aria-label="Loading project">
						<div className="h-6 w-48 animate-pulse rounded bg-muted" />
					</div>
				) : isError || !project ? (
					<p className="text-sm">Couldn’t load this project.</p>
				) : (
					<h2 className="text-xl font-semibold">{project.name}</h2>
				)}
			</div>
		</>
	);
}
