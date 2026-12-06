import { ArrowDown, ArrowUp, CircleAlert, Minus } from "lucide-react";
import {
	CircleCheck,
	CircleDashed,
	CirclePause,
	CirclePlay,
	CircleX,
} from "lucide-react";

export const statusConfig = {
	PLANNED: {
		label: "Planned",
		Icon: CircleDashed,
		buttonClassName: "bg-background text-muted-foreground hover:bg-card",
	},
	ACTIVE: {
		label: "Active",
		Icon: CirclePlay,
		buttonClassName: "bg-chart-4/8 text-chart-4 hover:bg-chart-4/15",
	},
	ON_HOLD: {
		label: "On hold",
		Icon: CirclePause,
		buttonClassName: "bg-warning/8 text-warning hover:bg-warning/15",
	},
	COMPLETED: {
		label: "Completed",
		Icon: CircleCheck,
		buttonClassName: "bg-success/8 text-success hover:bg-success/15",
	},
	CANCELLED: {
		label: "Cancelled",
		Icon: CircleX,
		buttonClassName:
			"bg-destructive/8 text-destructive hover:bg-destructive/15",
	},
};

export const priorityConfig = {
	LOW: {
		label: "Low",
		Icon: ArrowDown,
		buttonClassName: "bg-background text-muted-foreground hover:bg-card",
	},
	MEDIUM: {
		label: "Medium",
		Icon: Minus,
		buttonClassName: "bg-chart-4/8 text-chart-4 hover:bg-chart-4/15",
	},
	HIGH: {
		label: "High",
		Icon: ArrowUp,
		buttonClassName: "bg-warning/8 text-warning hover:bg-warning/15",
	},
	URGENT: {
		label: "Urgent",
		Icon: CircleAlert,
		buttonClassName:
			"bg-destructive/8 text-destructive hover:bg-destructive/15",
	},
};

export type ProjectStatus = keyof typeof statusConfig;
export type ProjectPriority = keyof typeof priorityConfig;
