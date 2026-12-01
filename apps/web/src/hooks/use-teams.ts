import {
  addTeamMembers,
  createTeam,
  deleteTeam,
  getTeamById,
  getTeamMembers,
  getUserTeams,
  getWorkspaceTeams,
  joinTeam,
  leaveTeam,
  removeTeamMembers,
  updateTeam,
  updateTeamMemberRole,
} from "@/services/teams.services";
import { TeamRole } from "@/types/teams";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useTeams(workspaceId: string) {
  return useQuery({
    queryKey: ["teams", workspaceId],
    queryFn: () => getWorkspaceTeams(workspaceId),
    enabled: !!workspaceId,
  });
}

export function useUserTeams(workspaceId: string) {
  return useQuery({
    queryKey: ["teams", workspaceId, "me"],
    queryFn: () => getUserTeams(workspaceId),
    enabled: !!workspaceId,
  });
}

export function useTeam(workspaceId: string, teamId: string) {
  return useQuery({
    queryKey: ["teams", workspaceId, teamId],
    queryFn: () => getTeamById(workspaceId, teamId),
    enabled: !!workspaceId && !!teamId,
  });
}

export function useTeamMembers(workspaceId: string, teamId: string) {
  return useQuery({
    queryKey: ["teams", workspaceId, teamId, "members"],
    queryFn: () => getTeamMembers(workspaceId, teamId),
    enabled: !!workspaceId && !!teamId,
  });
}

export function useCreateTeam(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: {
      name: string;
      identifier: string;
      icon?: string;
      color?: string;
    }) => createTeam(workspaceId, input),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}

export function useJoinTeam(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teamId: string) => joinTeam(workspaceId, teamId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}

export function useLeaveTeam(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teamId: string) => leaveTeam(workspaceId, teamId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}

export function useUpdateTeam(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      input,
    }: {
      teamId: string;
      input: {
        name?: string;
        identifier?: string;
        icon?: string | null;
        color?: string | null;
      };
    }) => updateTeam(workspaceId, teamId, input),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}

export function useDeleteTeam(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (teamId: string) => deleteTeam(workspaceId, teamId),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}

export function useAddTeamMembers(
  workspaceId: string,
) {
  const queryClient = useQueryClient();

  
  return useMutation({
    mutationFn: ({
      teamId,
      targetedUserIds,
    }: {
      teamId: string;
      targetedUserIds: string[];
      }) => addTeamMembers(workspaceId, teamId, targetedUserIds),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey:["teams",workspaceId]
      })
    }
  });
}

export function useRemoveTeamMembers(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      targetedUserIds,
    }: {
      teamId: string;
      targetedUserIds: string[];
    }) => removeTeamMembers(workspaceId, teamId, targetedUserIds),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}


export function useUpdateTeamMemberRole(workspaceId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      teamId,
      targetedUserId,
      role,
    }: {
      teamId: string;
      targetedUserId: string;
      role: TeamRole;
    }) =>
      updateTeamMemberRole(
        workspaceId,
        teamId,
        targetedUserId,
        role,
      ),

    onSuccess: () => {
      return queryClient.invalidateQueries({
        queryKey: ["teams", workspaceId],
      });
    },
  });
}
