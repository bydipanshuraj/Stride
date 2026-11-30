import { Suspense, type ReactNode } from "react";

import { WorkspaceSwitcher } from "./workspace-switcher";
import { SidebarItem } from "./sidebar-item";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { cn } from "@/lib/utils";

import {
  RiInbox2Line,
  RiSearchLine,
  RiCheckboxCircleLine,
  RiStackLine,
  RiCircleLine,
  RiTeamLine,
  RiGroupLine,
  RiSettings3Line,
  RiQuestionLine,
  RiArrowRightSLine,
  RiExpandUpDownLine,
  RiAddLine,
} from "react-icons/ri";

type SidebarTeam = {
  id: string;
  name: string;
};

type SidebarProps = {
  teams?: SidebarTeam[];
  counts?: {
    inbox?: number;
    myIssues?: number;
  };
  user?: {
    name: string;
    email: string;
    image?: string | null;
  };
};

const TEAM_COLORS = [
  "bg-chart-1/15 text-chart-1",
  "bg-chart-2/15 text-chart-2",
  "bg-chart-3/15 text-chart-3",
  "bg-chart-4/15 text-chart-4",
  "bg-chart-5/15 text-chart-5",
];

function teamColor(id: string) {
  let hash = 0;

  for (const ch of id) {
    hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  }

  return TEAM_COLORS[Math.abs(hash) % TEAM_COLORS.length];
}

export function Sidebar({ teams = [], counts, user }: SidebarProps) {
  return (
    <Suspense
      fallback={
        <aside className="h-full w-60 shrink-0 border-r border-sidebar-border bg-sidebar" />
      }
    >
      <aside className="flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-2">
        <div className="mb-3">
          <Suspense fallback={null}>
            <WorkspaceSwitcher />
          </Suspense>
        </div>

        {/*<button
          type="button"
          className="mb-3 flex h-8 w-full shrink-0 items-center gap-2 rounded-md border border-sidebar-border bg-card px-2.5 text-[13px] text-muted-foreground transition-colors hover:border-input hover:text-sidebar-foreground"
        >
          <RiSearchLine className="size-4 shrink-0" />

          <span>Search</span>

          <kbd className="ml-auto rounded border border-sidebar-border bg-sidebar px-1.5 font-mono text-[10px] text-muted-foreground">
            Ctrl K
          </kbd>
        </button>*/}

        <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto">
          <nav
            aria-label="Personal navigation"
            className="flex flex-col gap-0.5"
          >
            <SidebarItem
              icon={<RiInbox2Line />}
              label="Inbox"
              href="/inbox"
              count={counts?.inbox}
            />

            <SidebarItem
              icon={<RiCheckboxCircleLine />}
              label="My issues"
              href="/my-issues"
              count={counts?.myIssues}
            />
          </nav>

          <SidebarSection title="Workspace">
            <SidebarItem
              icon={<RiStackLine />}
              label="Projects"
              href="/projects"
            />

            <SidebarItem
              icon={<RiCircleLine />}
              label="Issues"
              href="/issues"
            />

            <SidebarItem icon={<RiTeamLine />} label="Teams" href="/teams" />

            <SidebarItem
              icon={<RiGroupLine />}
              label="Members"
              href="/members"
            />
          </SidebarSection>

          <SidebarSection title="Your teams">
            {teams.map((team) => (
              <SidebarTeamItem key={team.id} team={team} />
            ))}

            <SidebarItem
              icon={<RiAddLine />}
              label="Create team"
              href="/teams/new"
            />
          </SidebarSection>
        </div>

        <div className="flex shrink-0 flex-col gap-0.5 pt-3">
          <SidebarItem
            icon={<RiSettings3Line />}
            label="Settings"
            href="/settings"
          />

          <SidebarItem
            icon={<RiQuestionLine />}
            label="Support"
            href="/support"
          />

          <div className="mt-2 border-t border-sidebar-border pt-2">
            <Button
              type="button"
              variant="ghost"
              className="h-12 w-full justify-start gap-2.5 px-2"
            >
              <Avatar className="size-8">
                <AvatarImage
                  src={user?.image ?? undefined}
                  alt={user?.name ?? "User"}
                />

                <AvatarFallback className="bg-muted text-xs">
                  {user?.name?.charAt(0).toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>

              <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-left">
                <span className="truncate text-xs font-medium text-sidebar-foreground">
                  {user?.name ?? "Your profile"}
                </span>

                <span className="truncate text-[11px] text-muted-foreground">
                  {user?.email ?? "My account"}
                </span>
              </div>

              <RiExpandUpDownLine className="size-4 shrink-0 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </aside>
    </Suspense>
  );
}


function SidebarSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <details open className="sidebar-collapse group/section shrink-0">
      <summary className="flex h-7 cursor-pointer list-none select-none items-center gap-1 rounded-md px-2 text-xs font-medium text-muted-foreground transition-colors hover:text-sidebar-foreground [&::-webkit-details-marker]:hidden hover:bg-sidebar-accent/60">
        <span>{title}</span>

        <RiArrowRightSLine className="size-3.5 shrink-0 transition-transform duration-150 group-open/section:rotate-90 motion-reduce:transition-none" />
      </summary>

      <nav aria-label={title} className="mt-1 flex flex-col gap-0.5">
        {children}
      </nav>
    </details>
  );
}


function SidebarTeamItem({ team }: { team: SidebarTeam }) {
  return (
    <details className="sidebar-collapse group/team">
      <summary className="flex h-8 cursor-pointer list-none select-none items-center gap-2 rounded-md px-2 text-[13px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground [&::-webkit-details-marker]:hidden">
        <RiArrowRightSLine className="size-3.5 shrink-0 text-muted-foreground transition-transform duration-150 group-open/team:rotate-90 motion-reduce:transition-none" />

        <span
          className={cn(
            "flex size-5 shrink-0 items-center justify-center rounded text-[11px] font-semibold",
            teamColor(team.id),
          )}
        >
          {team.name.charAt(0).toUpperCase()}
        </span>

        <span className="truncate">{team.name}</span>
      </summary>

      <div className="ml-4 mt-0.5 flex flex-col gap-0.5 border-l border-sidebar-border pl-3">
        <SidebarItem
          icon={<RiCircleLine />}
          label="Issues"
          href={`/teams/${team.id}/issues`}
        />

        <SidebarItem
          icon={<RiStackLine />}
          label="Projects"
          href={`/teams/${team.id}/projects`}
        />
      </div>
    </details>
  );
}
