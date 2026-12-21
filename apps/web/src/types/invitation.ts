import type {
	ProjectPriority,
	ProjectStatus,
} from "@/constants/project-config";

export type Invitation = {
	id: string;
	email: string;
	scope: "WORKSPACE" | "PROJECT" | "TEAM" | "ISSUE";
	status: "PENDING" | "ACCEPTED" | "REJECTED";
	createdAt: string;

	workspace: {
		id: string;
		name: string;
		slug: string;
		logoUrl: string | null;
	};

	project: {
		id: string;
		name: string;
		icon: string;
		color: string;
		priority: ProjectPriority;
		status: ProjectStatus;
	} | null;

	team: {
		id: string;
		name: string;
		icon: string;
		color: string;
	} | null;

	issue: {
		id: string;
		title: string;
		number: number | null;
		icon: string;
		color: string;
	} | null;

	invitedBy: {
		id: string;
		name: string;
		imageUrl: string | null;
	};
};
