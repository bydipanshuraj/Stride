"use client";

import IssueDialogBox from "@/components/issue/create-issue-dialog";
import { WorkspacePageHeader } from "@/components/layout/workspace-page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Link from "next/link";
import { useState } from "react";
import { RiAddLine, RiEqualizer2Line, RiFilter3Line, RiSearchLine } from "react-icons/ri";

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
