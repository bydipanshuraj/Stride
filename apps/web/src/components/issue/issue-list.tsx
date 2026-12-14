import { Issue } from "@/types/issue";
import { StatusGroup } from "../shared/status-group";

type IssueListProps = {
	issues: Issue[];
	emptyMessage?: "You haven’t created any issues in this project." | "No issues in this project are assigned to you."
};

export default function IssueList({ issues, emptyMessage }: IssueListProps) {
	if (issues.length === 0) {
		return (
			<p className="px-4 py-6 text-sm text-muted-foreground">
				{emptyMessage}
			</p>
		);
	}

	return <StatusGroup key={status}></StatusGroup>;
}
