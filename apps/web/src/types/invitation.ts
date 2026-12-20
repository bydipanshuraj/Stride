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
	} | null;

	team: {
		id: string;
		name: string;
	} | null;

	issue: {
		id: string;
		title: string;
		number: number | null;
	} | null;
	
	invitedBy: {
		id: string;
		name: string;
		imageUrl: string | null;
	};


};