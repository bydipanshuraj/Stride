import type { AnimatedStatus } from "@/components/shared/animated-status-icon";
import type { priorityConfig } from "./priority-config";

export const statusConfig = {
	BACKLOG: {
		label: "Backlog",
		iconStatus: "BACKLOG",
		buttonClassName: "bg-background text-muted-foreground hover:bg-card",
	},
	PLANNED: {
		label: "Planned",
		iconStatus: "TO_DO",
		buttonClassName: "bg-background text-muted-foreground hover:bg-card",
	},
	IN_PROGRESS: {
		label: "In progress",
		iconStatus: "IN_PROGRESS",
		buttonClassName: "bg-chart-4/8 text-chart-4 hover:bg-chart-4/15",
	},
	COMPLETED: {
		label: "Completed",
		iconStatus: "DONE",
		buttonClassName: "bg-success/8 text-success hover:bg-success/15",
	},
	CANCELLED: {
		label: "Cancelled",
		iconStatus: "CANCELLED",
		buttonClassName:
			"bg-destructive/8 text-destructive hover:bg-destructive/15",
	},
} satisfies Record<
	string,
	{ label: string; iconStatus: AnimatedStatus; buttonClassName: string }
>;

export type ProjectStatus = keyof typeof statusConfig;
export type ProjectPriority = keyof typeof priorityConfig;
