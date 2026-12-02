import { createUserWorkspace, getUserWorkspaces, getWorkspaceBySlug } from "@/services/workspace.services";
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
        queryKey:["workspace"]
      })
    }
  })
}
