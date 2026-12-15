export type Issue = {
	id: string;
	title: string;
	description: string;
	status: "BACKLOG" | "TO_DO" | "IN_PROGRESS" | "REVIEW" | "DONE";
	priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
	type: "TASK" | "BUG" | "FEATURE" | "IMPROVEMENT";
	labels: string[];
	number: number | null;
	projectId: string;
	teamId: string | null;
	assigneeId: string | null;
	assignee: {
		id: string;
		name: string;
		imageUrl: string | null;
	} | null;
	createdBy: {
		id: string;
		name: string;
	} | null;
	startDate: string | null;
	dueDate: string | null;
	icon: string | null;
	color: string | null;
	createdAt: string;
	updatedAt: string;
	team: {
		identifier: string;
	} | null;
};
