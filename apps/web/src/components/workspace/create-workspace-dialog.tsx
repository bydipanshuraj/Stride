import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { CreateWorkspaceForm } from "./create-workspace-form";
import { useRouter } from "next/navigation";

type CreateWorkspaceDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function CreateWorkspaceDialog({
  open,
  onOpenChange,
}: CreateWorkspaceDialogProps) {
  const router = useRouter();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-dialog">
        <DialogHeader>
          <DialogTitle>Create workspace</DialogTitle>

          <DialogDescription>
            A shared space for your teams, projects and issues.
          </DialogDescription>
        </DialogHeader>

        <CreateWorkspaceForm
          onSuccess={(slug) => {
            onOpenChange(false);
            router.push(`/${slug}`);
          }}
        />
      </DialogContent>
    </Dialog>
  );
}