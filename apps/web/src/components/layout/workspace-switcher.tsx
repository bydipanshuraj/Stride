"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useWorkspace, useWorkspaces } from "@/hooks/use-workspace";
import { CreateWorkspaceDialog } from "@/components/workspace/create-workspace-dialog";

import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "../ui/dropdown-menu";

import {
  RiArrowDownSLine,
  RiSearchLine,
  RiSideBarLine,
  RiSettings3Line,
  RiUserAddLine,
  RiArrowLeftRightLine,
  RiAddLine,
  RiCheckLine,
  RiLogoutBoxRLine,
} from "react-icons/ri";
import { useLogout, useUser } from "@/hooks/use-user";

export function WorkspaceSwitcher() {
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();

  const { data: workspace, isLoading } = useWorkspace(workspaceSlug);
  const { data: workspaces } = useWorkspaces();
  const { data: user } = useUser();
  const logout = useLogout();

  const [createWorkspaceOpen, setCreateWorkspaceOpen] = useState(false);

  if (isLoading) {
    return <div className="h-9 animate-pulse rounded-md bg-muted" />;
  }

  if (!workspace) return null;

  return (
    <div className="flex h-9 items-center gap-1">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="h-8 min-w-0 max-w-37 justify-start gap-2 hover:bg-sidebar-accent/60 data-open:bg-sidebar-accent focus-visible:ring-0 focus-visible:border-transparent focus-visible:outline-none"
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
        </DropdownMenuTrigger>

        <DropdownMenuContent align="start" className="w-56">
          <DropdownMenuItem asChild>
            <Link href={`/${workspaceSlug}/settings`}>
              <RiSettings3Line />
              Settings
            </Link>
          </DropdownMenuItem>

          <DropdownMenuItem>
            <RiUserAddLine />
            Invite members
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuSub>
            <DropdownMenuSubTrigger>
              <RiArrowLeftRightLine />
              Switch workspace
            </DropdownMenuSubTrigger>

            <DropdownMenuSubContent className="w-56">
              <DropdownMenuLabel>
                {user?.email ?? "My account"}
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              {workspaces?.map((item) => (
                <DropdownMenuItem key={item.id} asChild>
                  <Link href={`/${item.slug}`}>
                    <Avatar className="size-5 shrink-0 rounded-md">
                      <AvatarImage
                        src={item.logoUrl ?? undefined}
                        alt={item.name}
                        className="rounded-md object-cover"
                      />

                      <AvatarFallback className="rounded-md bg-primary text-[10px] text-primary-foreground">
                        {item.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>

                    <span className="min-w-0 truncate">
                      {item.name}
                    </span>

                    {item.slug === workspaceSlug && (
                      <RiCheckLine className="ml-auto shrink-0" />
                    )}
                  </Link>
                </DropdownMenuItem>
              ))}

              <DropdownMenuItem
                onSelect={() => setCreateWorkspaceOpen(true)}
              >
                <RiAddLine />
                Create workspace
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuSub>

          <DropdownMenuItem disabled={logout.isPending}
            onSelect={() => logout.mutate()}>
            <RiLogoutBoxRLine />
            {logout.isPending ? "Logging out..." : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CreateWorkspaceDialog
        open={createWorkspaceOpen}
        onOpenChange={setCreateWorkspaceOpen}
      />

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