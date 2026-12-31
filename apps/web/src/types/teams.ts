export type TeamRole = "ADMIN" | "MEMBER";

export interface Team {
	id: string;
	name: string;
	identifier: string;
	projectId: string;
	icon: string | null;
	color: string | null;
	createdAt: string;
	updatedAt: string;
}

export interface TeamWithMembership extends Team {
	member: {
		role: TeamRole;
	}[];
}

export interface TeamMember {
	role: TeamRole;
	presence: "ACTIVE" | "IDLE" | "OFFLINE";
	createdAt: string;
	user: {
		id: string;
		lastSeenAt: string | null;
		name: string;
		email: string | null;
		imageUrl: string | null;
	};
}
