import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";

export default function WorkspaceLoading() {
	return (
		<div className="flex min-h-0 flex-1 flex-col">
			<WorkspacePageHeader
				title={
					<>
						<span className="sr-only">Loading workspace</span>
						<span
							className="block h-4 w-32 animate-pulse rounded bg-muted"
							aria-hidden="true"
						/>
					</>
				}
			/>

			<div className="p-6" role="status" aria-label="Loading project">
				<div className="max-w-2xl animate-pulse space-y-4 rounded-xl bg-card p-5">
					<div className="h-5 w-48 rounded bg-muted" />
					<div className="h-3 w-full rounded bg-muted" />
					<div className="h-3 w-2/3 rounded bg-muted" />
				</div>
			</div>
		</div>
	);
}
