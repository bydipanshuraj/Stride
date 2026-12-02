import { useWorkspace, useWorkspaces } from "@/hooks/use-workspace";
import { useParams } from "next/navigation";
import { useState } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";

export function WorkspaceRail() {
  const { workspaceSlug } = useParams<{
    workspaceSlug: string;
  }>();

  const { data: workspaces = [], isLoading, isError } = useWorkspaces();

  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);

  return (
    <aside>
      <nav>
        {workspaces.map((workspace) => {
          const isActive = workspace.slug === workspaceSlug;

          return (
            <div key={workspace.id}>
              <Link>
                
              </Link>
            </div>
          );
        })}
      </nav>
    </aside>
  );
}
