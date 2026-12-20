import {
	addProjectMembers,
	createProject,
	createProjectUpdate,
	getAvailableProjectMembers,
	getLatestProjectUpdate,
	getProjectById,
	getProjectUpdates,
	getWorkspaceProjects,
	inviteProjectMember,
} from "@/services/project.services";
import { CreateProjectInput } from "@/types/project";
import { CreateProjectUpdateInput } from "@/types/project-update";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useProject(projectId: string) {
	return useQuery({
		queryKey: ["project", projectId],
		queryFn: () => getProjectById(projectId),
		enabled: Boolean(projectId),
	});
}

export function useAvilableProjectMembers(projectId: string) {
	return useQuery({
		queryKey: ["available-project-members", projectId],
		queryFn: () => getAvailableProjectMembers(projectId),
		enabled: Boolean(projectId),
	});
}

export function useAddProjectMembers(projectId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (memberIds: string[]) =>
			addProjectMembers(projectId, memberIds),

		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["available-project-members", projectId],
			});

			queryClient.invalidateQueries({
				queryKey: ["project", projectId],
			});

			queryClient.invalidateQueries({
				queryKey: ["project-members", projectId],
			});
		},
	});
}

export function useProjectUpdates(projectId: string) {
	return useQuery({
		queryKey: ["project-updates", projectId],
		queryFn: () => getProjectUpdates(projectId),
		enabled: Boolean(projectId),
	});
}

export function useLatestProjectUpdates(projectId: string) {
	return useQuery({
		queryKey: ["latest-project-update", projectId],
		queryFn: () => getLatestProjectUpdate(projectId),
		enabled: Boolean(projectId),
	});
}

export function useCreateProjectUpdate(projectId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (data: CreateProjectUpdateInput) =>
			createProjectUpdate(projectId, data),

		onSuccess: () => {
			queryClient.invalidateQueries({
				queryKey: ["project-updates", projectId],
			});

			queryClient.invalidateQueries({
				queryKey: ["latest-project-update", projectId],
			});
		},
	});
}

export function useProjects(slug: string) {
	return useQuery({
		queryKey: ["workspace-projects", slug],
		queryFn: () => getWorkspaceProjects(slug),
		enabled: Boolean(slug),
	});
}

export function useCreateProject(workspaceSlug: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({
			workspaceId,
			input,
		}: {
			workspaceId: string;
			input: CreateProjectInput;
		}) => createProject(workspaceId, input),

		onSuccess: (_result, { workspaceId }) => {
			void queryClient.invalidateQueries({
				queryKey: ["teams", workspaceId],
			});
			queryClient.invalidateQueries({
				queryKey: ["workspace-projects", workspaceSlug],
			});
		},
	});
}

export function useInviteProjectMember(projectId: string) {
	return useMutation({
		mutationFn: (emails: string[]) => inviteProjectMember(projectId, emails),
	});
}
