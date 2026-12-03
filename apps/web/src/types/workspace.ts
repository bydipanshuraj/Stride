export type WorkspaceRole = "OWNER" | "ADMIN" | "MEMBER";

export type Workspace = {
	id: string;
	name: string;
	slug: string;
	logoUrl: string | null;
	createdAt: string;
	members: {
		role: WorkspaceRole;
	}[];
};

export interface CreateWorkspaceInput {
	name: string;
	slug: string;
	projectName: string;
	projectKey: string;
}
