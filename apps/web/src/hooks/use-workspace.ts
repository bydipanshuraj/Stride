import { getUserWorkspaces, getWorkspaceBySlug } from "@/services/workspace";
import { useQuery } from "@tanstack/react-query";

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
