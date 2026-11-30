"use client";

import { useWorkspace } from "@/hooks/use-workspace";
import { useParams } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";

import {
  RiArrowDownSLine,
  RiSearchLine,
  RiSideBarLine,
} from "react-icons/ri";

export function WorkspaceSwitcher() {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();

  const { data: workspace, isLoading } = useWorkspace(workspaceSlug);

  if (isLoading) {
    return <div className="h-9 animate-pulse rounded-md bg-muted" />;
  }

  if (!workspace) return null;

  return (
    <div className="flex h-9 items-center gap-1">
      <Button
        type="button"
        variant="ghost"
        className="h-8 min-w-0 max-w-37 justify-start gap-2 hover:bg-sidebar-accent/60"
      >
        <Avatar className="size-6 shrink-0 rounded-md">
          <AvatarImage
            src={workspace.logoUrl ?? undefined}
            alt={workspace.name}
            className="rounded-md object-cover"
          />

          <AvatarFallback className="rounded-md bg-primary text-primary-foreground text-xs">
            {workspace.name.charAt(0).toUpperCase()}
          </AvatarFallback>
        </Avatar>

        <span className="truncate text-sm font-medium">
          {workspace.name}
        </span>

        <RiArrowDownSLine className="size-4 shrink-0 text-muted-foreground" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Search"
        className="size-8 shrink-0 text-muted-foreground hover:text-sidebar-foreground ml-auto hover:bg-sidebar-accent/60"
      >
        <RiSearchLine className="size-4" />
      </Button>

      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label="Collapse sidebar"
        className="size-8 shrink-0 text-muted-foreground hover:text-sidebar-foreground hover:bg-sidebar-accent/60"
      >
        <RiSideBarLine className="size-4" />
      </Button>
    </div>
  );
}