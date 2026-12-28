"use client"

import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { MemberTable } from "@/components/shared/member-table";
import { useTeamMembers } from "@/hooks/use-teams";
import { useWorkspace } from "@/hooks/use-workspace";
import { useParams } from "next/navigation";
import { Suspense } from "react";

function TeamMemberContent() {
	const { workspaceSlug, teamId } = useParams<{
		workspaceSlug: string;
		teamId: string;
	}>();

	const workspace = useWorkspace(workspaceSlug);
	const members = useTeamMembers(workspace.data?.id ?? "", teamId);

	if (workspace.isError || members.isError) {
		return <p role="alert">Couldn’t load team members.</p>;
	}

	if (workspace.isPending || members.isPending) {
		return <p role="status">Loading members…</p>;
	}

	return <MemberTable members={members.data} />;
}


export default function TeamMembers() {
	return (
		<div>
			<WorkspacePageHeader title="Members" />
			<Suspense fallback={<p role="status">Loading members</p>}>
				<TeamMemberContent/>
			</Suspense>
		</div>
	);
}
