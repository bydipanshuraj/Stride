import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";

export default function NewTeamSettingsPage() {
	return (
		<>
			<WorkspacePageHeader title="Create team" />
			<p className="p-6 text-sm text-muted-foreground">
				Open a project and choose Create team in the sidebar.
			</p>
		</>
	);
}
