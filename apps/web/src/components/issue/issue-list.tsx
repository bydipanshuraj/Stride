"use client";

import type { Issue } from "@/types/issue";
import { AnimatedStatusIcon } from "../shared/animated-status-icon";
import { StatusGroup, type StatusGroupTone } from "../shared/status-group";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { priorityConfig } from "@/constants/priority-config";
import { RiUserLine } from "react-icons/ri";
import { IssueAssignPopover } from "./issue-assign-popover";

const statusGroups: {
	status: Issue["status"];
	title: string;
	tone?: StatusGroupTone;
}[] = [
	{ status: "BACKLOG", title: "Backlog", tone: "planned" },
	{ status: "TO_DO", title: "To Do", tone: "planned" },
	{ status: "IN_PROGRESS", title: "In Progress", tone: "active" },
	{ status: "REVIEW", title: "Review" },
	{ status: "DONE", title: "Done", tone: "completed" },
];
type IssueListProps = {
	issues: Issue[];
	emptyMessage?:
		| "You haven’t created any issues in this project."
		| "No issues in this project are assigned to you.";
	onCreateIssue: (status: Issue["status"]) => void;
};

const issueDateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	timeZone: "UTC",
});

export default function IssueList({
	issues,
	emptyMessage,
	onCreateIssue,
}: IssueListProps) {
	if (issues.length === 0) {
		return (
			<p className="px-4 py-6 text-sm text-muted-foreground">
				{emptyMessage}
			</p>
		);
	}

	return (
		<div>
			{statusGroups.map(({ status: groupStatus, title, tone }) => {
				const groupIssues = issues.filter(
					(issue) => issue.status === groupStatus,
				);
				if (groupIssues.length === 0) return null;

				return (
					<StatusGroup
						key={groupStatus}
						title={title}
						count={groupIssues.length}
						tone={tone}
						onCreateIssue={() => onCreateIssue(groupStatus)}
						icon={
							<AnimatedStatusIcon
								status={groupStatus}
								size={16}
								decorative
							/>
						}
					>
						<ul>
							{groupIssues.map((issue) => {
								const {
									id,
									title,
									status,
									assignee,
									priority,
									createdAt,
									number,
									team,
								} = issue;
								const { Icon: PriorityIcon, label } =
									priorityConfig[priority];
								const issueCode =
									team && number !== null
										? `${team.identifier}-${number}`
										: "—";

								return (
									<li
										key={id}
										className="group grid h-10 grid-cols-[1.75rem_1rem_max-content_1rem_minmax(0,1fr)_1.5rem_4.5rem] items-center gap-2 rounded-lg px-2 hover:bg-accent sm:grid-cols-[1.75rem_1rem_max-content_1rem_minmax(0,1fr)_1.5rem_6rem] sm:pr-4"
									>
										<input
											type="checkbox"
											aria-label={`Select ${title}`}
											className="size-4 justify-self-center accent-primary opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 checked:opacity-100"
										/>
										<PriorityIcon
											className="size-4 text-muted-foreground"
											role="img"
											aria-label={`${label} priority`}
										/>
										<span
											className="max-w-24 truncate text-xs tabular-nums text-muted-foreground"
											title={issueCode}
										>
											{issueCode}
										</span>
										<AnimatedStatusIcon
											status={status}
											size={16}
										/>
										<span className="min-w-0 truncate">
											{title}
										</span>
										{assignee ? (
											<Avatar
												size="xs"
												title={assignee.name}
											>
												<AvatarImage
													src={
														assignee.imageUrl ??
														undefined
													}
													alt={assignee.name}
												/>
												<AvatarFallback>
													<span aria-hidden="true">
														{assignee.name
															.slice(0, 1)
															.toUpperCase()}
													</span>
													<span className="sr-only">
														{assignee.name}
													</span>
												</AvatarFallback>
											</Avatar>
										) : (
											<IssueAssignPopover issue={issue}>
												<button
													type="button"
													aria-label="Assign issue"
													className="cursor-pointer rounded-full"
												>
													<Avatar
														size="xs"
														title="Unassigned"
														className="items-center justify-center border border-dashed border-muted-foreground text-muted-foreground"
													>
														<RiUserLine
															className="size-3.5"
															aria-hidden="true"
														/>
													</Avatar>
												</button>
											</IssueAssignPopover>
										)}
										<time
											dateTime={createdAt}
											className="whitespace-nowrap text-xs tabular-nums text-muted-foreground"
										>
											{issueDateFormatter.format(
												new Date(createdAt),
											)}
										</time>
									</li>
								);
							})}
						</ul>
					</StatusGroup>
				);
			})}
		</div>
	);
}
