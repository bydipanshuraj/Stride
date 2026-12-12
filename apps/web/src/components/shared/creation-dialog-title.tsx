import { EntityIcon } from "@/components/appearance/entity-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DialogTitle } from "@/components/ui/dialog";
import type { Project } from "@/types/project";
import type { Workspace } from "@/types/workspace";
import { ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

function Separator() {
	return (
		<ChevronRight
			className="size-4 shrink-0 text-muted-foreground"
			aria-hidden="true"
		/>
	);
}

export function CreationDialogTitle({
	workspace,
	project,
	middle,
	name,
	appearance,
}: {
	workspace?: Pick<Workspace, "name" | "logoUrl">;
	project?: Pick<Project, "name" | "icon" | "color"> | null;
	middle?: ReactNode;
	name: string;
	appearance: { icon: string; color: string };
}) {
	const workspaceName = workspace?.name ?? "Workspace";
	const projectName = project?.name ?? "Project";

	return (
		<DialogTitle className="flex min-w-0 items-center gap-2">
			<span className="flex min-w-0 max-w-[30%] items-center gap-1.5 text-muted-foreground">
				<Avatar size="xs" className="rounded-md" aria-hidden="true">
					<AvatarImage
						className="rounded-md"
						src={workspace?.logoUrl ?? undefined}
						alt=""
					/>
					<AvatarFallback className="rounded-md">
						{workspaceName.trim().charAt(0).toUpperCase()}
					</AvatarFallback>
				</Avatar>
				<span className="truncate" title={workspaceName}>
					{workspaceName}
				</span>
			</span>
			<Separator />
			{project !== undefined && (
				<>
					<span className="flex min-w-0 max-w-[28%] items-center gap-1.5 text-muted-foreground">
						<EntityIcon
							icon={project?.icon}
							color={project?.color}
							className="size-4 text-sm"
						/>
						<span className="truncate" title={projectName}>
							{projectName}
						</span>
					</span>
					<Separator />
				</>
			)}
			{middle && (
				<>
					<span className="min-w-0 max-w-[28%]">{middle}</span>
					<Separator />
				</>
			)}
			<span className="flex min-w-0 items-center gap-1.5">
				<EntityIcon {...appearance} className="size-4 text-sm" />
				<span className="truncate" title={name}>
					{name}
				</span>
			</span>
		</DialogTitle>
	);
}
