import { Suspense } from "react";
import { WorkspaceSwitcher } from "./workspace-switcher";
import { Input } from "../ui/input";
import { RiInbox2Line, RiSearchLine } from "react-icons/ri";
import { Button } from "../ui/button";
import { IconType } from "react-icons/lib";

export function Sidebar() {
  return (
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-2 gap-3">
      <div className="mb-2">
        <Suspense fallback={null}>
          <WorkspaceSwitcher />
        </Suspense>
      </div>
      <div className="relative mb-3">
        <RiSearchLine className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

        <Input
          placeholder="Search..."
          className="h-8 bg-secondary pl-9 text-sm focus-visible:ring-0 focus-visible:border-muted-foreground/40"
        />
      </div>

      <div>
        <nav className="flex flex-col gap-0.5">
          <SidebarItem icon={RiInbox2Line} label="Inbox" />

        </nav>
      </div>




    </aside>
  );
}



function SidebarItem({
  icon: Icon,
  label,
}: {
  icon: IconType;
  label: string;
  }) {

  return (
    <Button type="button" variant="ghost" className="" >
      
      
    </Button>
  )
}
