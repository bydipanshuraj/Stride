"use client";

import {
	getProjectIssue,
	createIssue,
	updateIssueStatus,
	type CreateIssueInput,
	inviteIssueAssignee,
} from "@/services/issue.services";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import type { Issue } from "@/types/issue";

type UpdateStatusInput = {
	issueId: string;
	status: Issue["status"];
};

export function useIssues(projectId: string) {
	return useQuery({
		queryKey: ["issues", projectId],
		queryFn: () => getProjectIssue(projectId),
		enabled: Boolean(projectId),
	});
}

export function useCreateIssue(projectId: string) {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: (input: CreateIssueInput) => createIssue(projectId, input),

		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: ["issues", projectId],
			});
		},
	});
}

export function useUpdateIssueStatus(projectId: string) {
	const queryClient = useQueryClient();

	const queryKey = ["issues", projectId];

	return useMutation({
		mutationFn: ({ issueId, status }: UpdateStatusInput) =>
			updateIssueStatus(projectId, issueId, status),

		onMutate: async ({ issueId, status }) => {
			await queryClient.cancelQueries({ queryKey });

			const previousIssues = queryClient.getQueryData<Issue[]>(queryKey);

			queryClient.setQueryData<Issue[]>(queryKey, (old) =>
				old?.map((issue) =>
					issue.id === issueId ? { ...issue, status } : issue,
				),
			);

			return { previousIssues };
		},

		onError: (error, _variables, context) => {
			if (context?.previousIssues) {
				queryClient.setQueryData(queryKey, context.previousIssues);
			}

			console.error("Failed to update issue status:", error);
		},

		onSettled: () => {
			return queryClient.invalidateQueries({ queryKey });
		},
	});
}

export function useInviteIssueAssignee(projectId: string, issueId: string) {
	return useMutation({
		mutationFn: (email: string) =>
			inviteIssueAssignee(projectId, issueId, email),
	});
}
