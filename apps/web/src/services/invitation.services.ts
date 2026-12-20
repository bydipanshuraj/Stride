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
