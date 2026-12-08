"use client";

import IssueDialogBox from "@/components/issue/create-issue-dialog";
import { Button } from "@/components/ui/button";
import { useState } from "react";

export default function ProjectIssuesPage() {
	const [openIssueDialog, setOpenIssueDialog] = useState(false);

	return (
		<>
			<div className="flex justify-end p-4">
				<Button type="button" onClick={() => setOpenIssueDialog(true)}>
					Create issue
				</Button>
			</div>

			<IssueDialogBox
				open={openIssueDialog}
				onOpenChange={setOpenIssueDialog}
			/>
		</>
	);
}
