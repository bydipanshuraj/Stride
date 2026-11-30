
import { useState, useId, type SubmitEvent } from "react";
import { useCreateWorkspace } from "@/hooks/use-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CreateWorkspaceFormProps = {
  onSuccess: (slug: string) => void;
};

export function CreateWorkspaceForm({
  onSuccess,
}: CreateWorkspaceFormProps) {
  const nameId = useId();
  const slugId = useId();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugEdited, setSlugEdited] = useState(false);

  const createWorkspace = useCreateWorkspace();

  function generateSlug(value: string) {
    return value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();

    createWorkspace.mutate(
      {
        name: name.trim(),
        slug: slug.trim(),
      },
      {
        onSuccess: (workspace) => {
          onSuccess(workspace.slug);
        },
      }
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label
          htmlFor={nameId}
          className="text-tertiary-foreground"
        >
          Workspace name
        </Label>

        <Input
          id={nameId}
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
        <Label
          htmlFor={slugId}
          className="text-tertiary-foreground"
        >
          URL
        </Label>

        <div className="flex items-center">
          <Input
            id={slugId}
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
        disabled={
          createWorkspace.isPending ||
          !name.trim() ||
          !slug.trim()
        }
      >
        {createWorkspace.isPending
          ? "Creating workspace..."
          : "Create workspace"}
      </Button>
    </form>
  );
}