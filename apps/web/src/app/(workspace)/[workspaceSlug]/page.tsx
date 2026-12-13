import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";

export default function WorkspacePage() {
	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<WorkspacePageHeader title="Overview" />

			<div className="flex-1 overflow-y-auto p-6">
				<h2 className="text-xl font-semibold">Workspace overview</h2>
			</div>
		</div>
	);
}
