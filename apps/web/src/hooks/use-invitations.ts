"use client";

import {
	acceptInvitation,
	getMyinvitations,
	rejectInvitation,
} from "@/services/invitation.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useInvitations() {
	return useQuery({
		queryKey: ["invitations", "mine"],
		queryFn: getMyinvitations,
	});
}

export function useAcceptInvitation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: acceptInvitation,
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: ["invitations", "mine"],
				}),
				queryClient.invalidateQueries({ queryKey: ["workspaces"] }),
				queryClient.invalidateQueries({
					queryKey: ["workspace-projects"],
				}),
				queryClient.invalidateQueries({ queryKey: ["teams"] }),
				queryClient.invalidateQueries({ queryKey: ["issues"] }),
			]);
		},
	});
}

export function useRejectInvitation() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: rejectInvitation,
		onSuccess: () =>
			queryClient.invalidateQueries({
				queryKey: ["invitations", "mine"],
			}),
	});
}
