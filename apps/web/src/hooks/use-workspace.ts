import {
	createUserWorkspace,
	getUserWorkspaces,
	getWorkspaceBySlug,
	getWorkspaceMembers,
} from "@/services/workspace.services";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useWorkspace(slug: string) {
	return useQuery({
		queryKey: ["workspace", slug],
		queryFn: () => getWorkspaceBySlug(slug),
		enabled: !!slug,
	});
}

export function useWorkspaces() {
	return useQuery({
		queryKey: ["workspaces"],
		queryFn: getUserWorkspaces,
	});
}

export function useCreateWorkspace() {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: createUserWorkspace,

		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["workspaces"],
			});
		},
	});
}

export function useWorkspaceMembers(slug: string, enabled: boolean) {
	return useQuery({
		queryKey: ["workspace-members", slug],
		queryFn: () => getWorkspaceMembers(slug),
		enabled: enabled && Boolean(slug),
	});
}
