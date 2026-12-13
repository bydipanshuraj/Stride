import { Issue } from "next/dist/build/swc/types"





type IssueListProps = {
	issues:Issue[],
	emptyMessage?:"No Issues to show",
}


export default function IssueList({ issue, emptyMessage }: IssueListProps) {


	if (issue.length === 0) {
		return (
			<p className="px-4 py-6 text-sm text-muted-foreground">
				{emptyMessage}
			</p>
		)
	}

	return (
		<div>
			
			
		</div>
	)
	
}
