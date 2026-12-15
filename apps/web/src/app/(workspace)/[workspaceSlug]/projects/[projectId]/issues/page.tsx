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
import { Suspense, useState } from "react";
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
			<div className="flex flex-col px-1 mt-2">
				<div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
					<nav
						aria-label="Issue views"
						className="flex items-center gap-2"
					>
						{views.map(({ value, label }) => (
							<Link
								key={value}
								href={`?view=${value}`}
								scroll={false}
								aria-current={
									view === value ? "page" : undefined
								}
								className={cn(
									"inline-flex h-7 items-center rounded-lg px-3 text-sm bg-accent text-muted-foreground hover:bg-popover-accent hover:text-foreground",
									view === value &&
										"bg-input text-foreground",
								)}
							>
								{label}
							</Link>
						))}
					</nav>

					<div className="ml-auto flex items-center gap-2 ">
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label="Add filter"
							disabled
							className="text-foreground disabled:opacity-100 rounded-xl bg-accent"
						>
							<RiFilter3Line
								aria-hidden="true"
								className="opacity-80"
							/>
						</Button>
						<Button
							type="button"
							variant="ghost"
							size="icon-sm"
							aria-label="Display options"
							disabled
							className="text-foreground disabled:opacity-100 rounded-xl bg-accent"
						>
							<RiEqualizer2Line aria-hidden="true" />
						</Button>
					</div>
				</div>
				<div className="min-h-0 flex-1 overflow-auto">
					{view === "activity" ? (
						<p className={messageClassName}>
							Activity feed coming later
						</p>
					) : issuesQuery.isError || userQuery.isError ? (
						<p className={messageClassName} role="alert">
							Couldnt load issues
						</p>
					) : issuesQuery.isPending || userQuery.isPending ? (
						<p className={messageClassName} role="status">
							Loading issues...
						</p>
					) : !user ? (
						<p className={messageClassName}>
							Sign in to see your issues.
						</p>
					) : (
						<IssueList
							issues={visibleIssues}
							emptyMessage={
								view === "created"
									? "You haven’t created any issues in this project."
									: "No issues in this project are assigned to you."
							}
						/>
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

			<Suspense
				fallback={
					<p className={messageClassName} role="status">
						Loading issues…
					</p>
				}
			>
				<IssueContent />
			</Suspense>

			<IssueDialogBox
				open={openIssueDialog}
				onOpenChange={setOpenIssueDialog}
			/>
		</>
	);
}
