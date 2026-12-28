import type { Invitation } from "@/types/invitation";

export async function getMyinvitations(): Promise<Invitation[]> {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/workspaces/invitation/mine`,
		{
			method: "GET",
			credentials: "include",
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message ?? "Failed to fetch invitations");
	}

	return data.invitations;
}

export async function acceptInvitation(invitationId: string) {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/workspaces/accept`,
		{
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ invitationId }),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message ?? "Failed to respond to invitation");
	}

	return data;
}

export async function rejectInvitation(invitationId: string) {
	const response = await fetch(
		`${process.env.NEXT_PUBLIC_API_URL}/workspaces/reject`,
		{
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ invitationId }),
		},
	);

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message ?? "Failed to respond to invitation");
	}

	return data;
}
