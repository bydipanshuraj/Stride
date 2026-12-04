"use client"

import { useWorkspaces } from "@/hooks/use-workspace";
import { useParams } from "next/navigation";
import Link from "next/link";

export function WorkspaceRail() {
	const { workspaceSlug } = useParams<{
		workspaceSlug: string;
	}>();

	const { data: workspaces = [] } = useWorkspaces();

	return (
		<aside className="w-16">
			<nav>
				{workspaces.map((workspace) => {
				const isActive = workspace.slug === workspaceSlug;

					return (
						<div key={workspace.id}>
							<Link
								href={`/${encodeURIComponent(workspace.slug)}`}
								aria-current={isActive ? "page" : undefined}
							>
								{workspace.name}
							</Link>
						</div>
					);
				})}
			</nav>
		</aside>
	);
}
