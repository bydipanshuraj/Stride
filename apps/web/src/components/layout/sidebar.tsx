import { Suspense, type ReactNode } from "react";

import { WorkspaceSwitcher } from "./workspace-switcher";
import { SidebarItem } from "./sidebar-item";
import { SidebarProfile } from "./sidebar-profile";
import { SidebarTeams } from "./sidebar-teams";

import {
  RiInbox2Line,
  RiCheckboxCircleLine,
  RiStackLine,
  RiCircleLine,
  RiTeamLine,
  RiGroupLine,
  RiQuestionLine,
  RiArrowRightSLine,
  RiAddLine,
} from "react-icons/ri";

type SidebarProps = {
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

export function Sidebar({ counts }: SidebarProps) {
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

            <SidebarItem
              icon={<RiTeamLine />}
              label="Teams"
              href="/teams"
            />

            <SidebarItem
              icon={<RiGroupLine />}
              label="Members"
              href="/members"
            />
          </SidebarSection>

          <SidebarSection title="Your teams">
            <SidebarTeams />

            <SidebarItem
              icon={<RiAddLine />}
              label="Create team"
              href="/settings/teams/new"
              
            />
          </SidebarSection>
        </div>

        <div className="flex shrink-0 flex-col gap-0.5 pt-3">
          <SidebarItem
            icon={<RiQuestionLine />}
            label="Support"
            href="/support"
          />

          <SidebarProfile />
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
      <summary className="flex h-8 cursor-pointer list-none select-none items-center gap-1 rounded-md px-2 text-[15px] text-muted-foreground transition-colors hover:text-sidebar-foreground hover:bg-sidebar-accent/60 [&::-webkit-details-marker]:hidden">
        <span>{title}</span>

        <RiArrowRightSLine className="size-4 shrink-0 transition-transform duration-150 group-open/section:rotate-90 motion-reduce:transition-none" />
      </summary>

      <nav aria-label={title} className="mt-1 flex flex-col gap-0.5">
        {children}
      </nav>
    </details>
  );
}