import type { Issue } from "@/types/issue";

export async function getProjectIssue(projectId: string): Promise<Issue[]> {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/projects/${encodeURIComponent(projectId)}/getIssue`,
		{
			method: "GET",
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to get message");
	}

	return data.getIssue;
}

export async function updateIssueStatus(
	projectId: string,
	issueId: string,
	status: Issue["status"],
): Promise<Issue> {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/projects/${encodeURIComponent(projectId)}/issues/${encodeURIComponent(issueId)}`,
		{
			method: "PATCH",
			credentials: "include",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({ status }),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Failed to update issue status");
	}

	return data.issue;
}

export type CreateIssueInput = {
	title: string;
	description: string;
	type: Issue["type"];
	status: Issue["status"];
	priority: Issue["priority"];
	teamId: string;
	assigneeId: string | null;
	startDate?: string | null;
	dueDate: string | null;
	icon?: string | null;
	color?: string | null;
	labels: string[];
};

export async function createIssue(
	projectId: string,
	input: CreateIssueInput,
): Promise<Issue> {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/projects/${encodeURIComponent(projectId)}/issue`,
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
		throw new Error(data.message || "Failed to create Issue");
	}

	return data.issue;
}

export async function inviteIssueAssignee(
	projectId: string,
	issueId: string,
	email: string,
) {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/projects/${encodeURIComponent(projectId)}/issues/${encodeURIComponent(issueId)}/invitations`,
		{
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email }),
		},
	);

	const data = await response.json();
	if (!response.ok) {
		throw new Error(data.message ?? "Failed to send issue invitation");
	}

	return data.invitation;
}

export async function updateIssueAssignee(
	projectId: string,
	issueId: string,
	assigneeId: string,
) {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/projects/${encodeURIComponent(projectId)}/issues/${encodeURIComponent(issueId)}`,
		{
			method: "PATCH",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ assigneeId }),
		},
	);

	if (!response.ok) {
		const data = await response.json().catch(() => null);
		throw new Error(data?.message ?? "Failed to assign issue");
	}
}
