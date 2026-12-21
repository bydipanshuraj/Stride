"use client";

import { getMyinvitations } from "@/services/invitation.services";
import { useQuery } from "@tanstack/react-query";

export function useInvitations() {
	return useQuery({
		queryKey: ["invitations", "mine"],
		queryFn: getMyinvitations,
	});
}
