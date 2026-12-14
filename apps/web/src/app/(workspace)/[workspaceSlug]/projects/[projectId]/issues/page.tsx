"use client";

import IssueDialogBox from "@/components/issue/create-issue-dialog";
import IssueList from "@/components/issue/issue-list";
import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { Button } from "@/components/ui/button";
import { useIssues } from "@/hooks/use-issues";
import { useUser } from "@/hooks/use-user";
import { cn } from "cn";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import { useState } from "react";
import { RiAddLine, RiEqualizer2Line, RiFilter3Line } from "react-icons/ri";

const views = [
	{ value: "assigned", label: "Assigned" },
	{ value: "created", label: "Created" },
	{ value: "activity", label: "Activity" },
] as const;

const messageClassName = "px-4 py-6 text-sm text-muted-foreground";

function IssueContent() {
	const { projectId } = useParams<{ projectId: string }>();
	const searchParams = useSearchParams();
	const selectedView = searchParams.get("view");
	const view =
		selectedView === "created" || selectedView === "activity"
			? selectedView
			: "assigned";

	const issuesQuery = useIssues(projectId);
	const userQuery = useUser();
	const user = userQuery.data;
	const issues = issuesQuery.data ?? [];

	const visibleIssues = user
		? issues.filter((issue) =>
				view === "created"
					? issue.createdBy?.id === user.id
					: issue.assigneeId === user.id,
			)
		: [];

	return (
		<>
			<div>
				<nav>
					{views.map(({ value, label }) => (
						<Link
							key={value}
							href={`?view=${value}`}
							scroll={false}
							aria-current={view === value ? "page" : undefined}
							className={cn(
								"inline-flex h-7 items-center rounde-xl",
								view === value && "bg-accent text-foreground",
							)}
						>
							{label}
						</Link>
					))}
				</nav>


				<div className="ml-auto flex items-center gap-2">
					<Button type="button" variant="ghost" size="icon-sm" aria-label="Add filter" disabled>
						<RiFilter3Line aria-hidden="true" />
					</Button>
					<Button type="button" variant="ghost" size="icon-sm" aria-label="Display options" disabled>
						<RiEqualizer2Line aria-hidden="true" />
					</Button>
				</div>

				<div>
					{view === "activity" ? (
					<p className={messageClassName}>Activity feed coming later</p>
					) : issuesQuery.isError || userQuery.isError ? (
					<p className={messageClassName} role="alert">Couldn't load issues</p>
						) : issuesQuery.isPending || userQuery.isPending ? (
						<p className={messageClassName} role="status">Loading issues...</p>
							) : !user ? (
							<p className={messageClassName}>Sign in to see your issues.</p>

								) : (
										<IssueList issues={visibleIssues} emptyMessage={view ==="created" ?  "You haven’t created any issues in this project."
																		: "No issues in this project are assigned to you."} />
					)}

				</div>
			</div>

		</>
	);
}
export default function ProjectIssuesPage() {
	const [openIssueDialog, setOpenIssueDialog] = useState(false);

	return (
		<>
			<WorkspacePageHeader
				title="Issues"
				actions={
					<Button
						type="button"
						variant="ghost"
						onClick={() => setOpenIssueDialog(true)}
						className="text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground"
					>
						<RiAddLine className="size-4" aria-hidden="true" />
						Create issue
					</Button>
				}
			/>

			<div className="flex p-5  justify-between">
				<div className="gap-2 flex">
					<Link
						href="?view=assigned"
						className="inline-flex h-6 items-center rounded-xl bg-accent px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
					>
						Assigned
					</Link>
					<Link
						href="?view=created"
						className="inline-flex h-6 items-center rounded-xl bg-accent px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
					>
						Created
					</Link>
					<Link
						href="?view=activity"
						className="inline-flex h-6 items-center rounded-xl bg-accent px-3 text-sm text-muted-foreground hover:bg-accent hover:text-foreground"
					>
						Acitvity
					</Link>
				</div>
				<div>
					<Button variant="ghost">
						<RiFilter3Line />
					</Button>
					<Button variant="ghost">
						<RiEqualizer2Line />
					</Button>
				</div>
			</div>

			<IssueDialogBox
				open={openIssueDialog}
				onOpenChange={setOpenIssueDialog}
			/>
		</>
	);
}
