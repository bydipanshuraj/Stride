"use client";

import { useWorkspace } from "@/hooks/use-workspace";
import { useParams } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { RiExpandUpDownLine } from "react-icons/ri";
import { Button } from "../ui/button";

export function WorkspaceSwitcher() {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();

  const { data: workspace, isLoading } = useWorkspace(workspaceSlug);

  if (isLoading) {
    return <div className="h-9 animate-pulse rounded-md bg-muted" />;
  }
  if (!workspace) return null;

  return (
    <Button
      type="button"
      variant="ghost"
      className="h-9 w-full justify-start gap-2 px-2 "
    >
      <Avatar className="size-6 rounded-md">
        <AvatarImage
          src={workspace.logoUrl ?? undefined}
          alt={workspace.name}
        />
        <AvatarFallback className="rounded-md">
          {workspace.name.charAt(0).toUpperCase()}
        </AvatarFallback>
      </Avatar>
    
      <span className="flex-1 truncate text-left text-sm font-medium">
        {workspace.name}
      </span>
    
      <RiExpandUpDownLine className="size-4 shrink-0 text-muted-foreground" />
    </Button>
  );
}
