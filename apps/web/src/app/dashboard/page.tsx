"use client";

import { useCreateWorkspace, useWorkspaces } from "@/hooks/use-workspace";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Dashboard() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");

  const { data: workspaces, isLoading, isError } = useWorkspaces();

  const createWorkspace = useCreateWorkspace();

  const [slugEdited, setSlugEdited] = useState(false);

  useEffect(() => {
    if (workspaces && workspaces.length > 0) {
      router.replace(`/${workspaces[0].slug}`);
    }
  }, [workspaces, router]);

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    createWorkspace.mutate({
      name: name.trim(),
      slug: slug.trim(),
    });
  }

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  if (isLoading) {
    return <div>Loading workspaces...</div>;
  }

  if (isError) {
    return <div>Failed to fetch workspaces</div>;
  }

  if (!workspaces) {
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

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-tertiary-foreground">
              Workspace name
            </Label>

            <Input
              id="name"
              className="bg-card focus-visible:border-ring focus-visible:ring-0"
              
              placeholder="Acme Inc."
              value={name}
              onChange={(e) => {
                const value = e.target.value;
            
                setName(value);
            
                if (!slugEdited) {
                  setSlug(generateSlug(value));
                }
              }}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="slug" className="text-tertiary-foreground">
              URL
            </Label>
          
            <div className="flex items-center">
              <Input
                id="slug"
                placeholder="acme"
                value={slug}
                onChange={(e) => {
                  setSlug(e.target.value);
                  setSlugEdited(true);
                }}
                pattern="[a-z0-9]+(-[a-z0-9]+)*"
                className="min-w-0 flex-1 rounded-r-none bg-card focus-visible:border-ring focus-visible:ring-0"
                required
              />
            
              <span className="flex self-stretch items-center rounded-r-md border border-l-0 border-input bg-secondary px-3 text-sm text-muted-foreground">
                .stride.com
              </span>
            </div>
          
            
          </div>

          {createWorkspace.isError && (
            <p className="text-sm text-destructive">
              {createWorkspace.error.message}
            </p>
          )}

          <Button
            type="submit"
            className="w-full"
            disabled={createWorkspace.isPending || !name.trim() || !slug.trim()}
          >
            {createWorkspace.isPending
              ? "Creating workspace..."
              : "Create workspace"}
          </Button>
        </form>
      </div>
    </main>
  );
}
