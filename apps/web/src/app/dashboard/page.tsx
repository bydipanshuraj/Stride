"use client";

import { useWorkspaces } from "@/hooks/use-workspace";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { CreateWorkspaceForm } from "@/components/workspace/create-workspace-form";

export default function Dashboard() {
  const router = useRouter();

  const { data: workspaces, isLoading, isError } = useWorkspaces();

  useEffect(() => {
    if (workspaces && workspaces.length > 0) {
      router.replace(`/${workspaces[0].slug}`);
    }
  }, [workspaces, router]);

  if (isLoading) {
    return <div>Loading workspaces...</div>;
  }

  if (isError) {
    return <div>Failed to fetch workspaces</div>;
  }

  if (!workspaces || workspaces.length > 0) {
    return null;
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-sm space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-normal tracking-tight">
            Create your workspace
          </h1>

          <p className="text-sm text-muted-foreground">
            A shared space for your teams, projects and issues.
          </p>
        </div>

        <CreateWorkspaceForm
          onSuccess={(slug) => {
            router.replace(`/${slug}`);
          }}
        />
      </div>
    </main>
  );
}