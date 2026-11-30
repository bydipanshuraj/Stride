"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type SidebarItemProps = {
  icon: ReactNode;
  label: string;
  href: string;
  count?: number;
};

export function SidebarItem({
  icon,
  label,
  href,
  count,
}: SidebarItemProps) {
  const pathname = usePathname();

  const { workspaceSlug } = useParams<{
    workspaceSlug: string;
  }>();

  const fullHref = `/${workspaceSlug}${href}`;

  const active =
    pathname === fullHref ||
    pathname.startsWith(`${fullHref}/`);

  return (
    <Link
      href={fullHref}
      aria-current={pathname === fullHref ? "page" : undefined}
      className={cn(
        "group flex h-8 items-center gap-1.5 rounded-md px-2 text-[15px] text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
        active && "bg-sidebar-accent text-sidebar-foreground"
      )}
    >
      <span
        className={cn(
          "flex size-5 shrink-0 items-center justify-center text-muted-foreground transition-colors group-hover:text-sidebar-foreground [&>svg]:size-4",
          active && "text-sidebar-foreground"
        )}
      >
        {icon}
      </span>

      <span className="min-w-0 truncate">{label}</span>

      {count !== undefined && count > 0 && (
        <span className="ml-auto shrink-0 text-[11px] tabular-nums text-muted-foreground">
          {count}
        </span>
      )}
    </Link>
  );
}