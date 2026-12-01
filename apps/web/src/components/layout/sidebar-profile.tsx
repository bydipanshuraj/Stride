"use client"
import { useUser } from "@/hooks/use-user";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { RiExpandUpDownLine } from "react-icons/ri";




export function SidebarProfile() {
  const { data: user, isLoading } = useUser();


  if (isLoading) {
    return (
         <div className="h-12 animate-pulse rounded-md bg-muted" />
       );
  }

  if (!user) {
    return null
  }

  return (
    <div className="mt-2 border-t border-sidebar-border pt-2">
      <Button
        type="button"
        variant="ghost"
        className="h-12 w-full justify-start gap-2.5 px-2"
      >
        <Avatar className="size-8">
          <AvatarImage
            src={user?.imageUrl ?? undefined}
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
  
  )
}