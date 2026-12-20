import { Team, TeamMember, TeamRole, TeamWithMembership } from "@/types/teams";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export interface CreateTeamInput {
	projectId: string;
	name: string;
	identifier: string;
	leadId?: string;
	memberIds?: string[];
	icon?: string;
	color?: string;
}

interface UpdateTeamInput {
	name?: string;
	identifier?: string;
	icon?: string | null;
	color?: string | null;
}

// 1. Create team
export async function createTeam(
	workspaceId: string,
	input: CreateTeamInput,
): Promise<Team> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams`,
		{
			method: "POST",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(input),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to create team");
	}

	return data.team;
}

// 2. Get all workspace teams
export async function getWorkspaceTeams(
	workspaceId: string,
): Promise<TeamWithMembership[]> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams`,
		{
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to fetch teams");
	}

	return data.teams;
}

// 3. Get user's joined teams
export async function getUserTeams(
	workspaceId: string,
): Promise<TeamWithMembership[]> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/me`,
		{
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to fetch user teams");
	}

	return data.teams;
}

// 4. Get team by ID
export async function getTeamById(
	workspaceId: string,
	teamId: string,
): Promise<Team> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}`,
		{
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to fetch team");
	}

	return data.team;
}

// 5. Get team members
export async function getTeamMembers(
	workspaceId: string,
	teamId: string,
): Promise<TeamMember[]> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/members`,
		{
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to fetch team members");
	}

	return data.members;
}

// 6. Join team
export async function joinTeam(
	workspaceId: string,
	teamId: string,
): Promise<void> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/join`,
		{
			method: "POST",
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to join team");
	}
}

// 7. Leave team
export async function leaveTeam(
	workspaceId: string,
	teamId: string,
): Promise<void> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/leave`,
		{
			method: "POST",
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to leave team");
	}
}

// 8. Update team
export async function updateTeam(
	workspaceId: string,
	teamId: string,
	input: UpdateTeamInput,
): Promise<Team> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}`,
		{
			method: "PATCH",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify(input),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to update team");
	}

	return data.team;
}

// 9. Delete team
export async function deleteTeam(
	workspaceId: string,
	teamId: string,
): Promise<void> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}`,
		{
			method: "DELETE",
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to delete team");
	}
}

// 10. Add team members
export async function addTeamMembers(
	workspaceId: string,
	teamId: string,
	targetedUserIds: string[],
): Promise<number> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/members`,
		{
			method: "POST",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				targetedUserIds,
			}),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to add team members");
	}

	return data.count;
}

// 11. Remove team members
export async function removeTeamMembers(
	workspaceId: string,
	teamId: string,
	targetedUserIds: string[],
): Promise<number> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/members`,
		{
			method: "DELETE",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				targetedUserIds,
			}),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to remove team members");
	}

	return data.count;
}

// 12. Update team member role
export async function updateTeamMemberRole(
	workspaceId: string,
	teamId: string,
	targetedUserId: string,
	role: TeamRole,
): Promise<void> {
	const response = await fetch(
		`${BASE_URL}/workspaces/${workspaceId}/teams/${teamId}/members/${targetedUserId}/role`,
		{
			method: "PATCH",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				role,
			}),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to update team member role");
	}
}

export async function inviteTeamMember(
	workspaceId: string,
	teamId: string,
	emails: string[],
) {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/workspaces/${encodeURIComponent(workspaceId)}/teams/${encodeURIComponent(teamId)}/invitations`,
		{
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ emails }),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to invite team member");
	}

	return {
		invitations: data.invitations,
		skippedEmails: data.skippedEmails,
	};
}
