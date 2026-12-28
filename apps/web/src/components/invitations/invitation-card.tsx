import { AnimatedStatusIcon } from "@/components/shared/animated-status-icon";
import { priorityConfig } from "@/constants/priority-config";
import { statusConfig } from "@/constants/project-config";
import { EntityIcon } from "@/components/appearance/entity-icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	useAcceptInvitation,
	useRejectInvitation,
} from "@/hooks/use-invitations";
import type { Invitation } from "@/types/invitation";
import {
	RiBuilding2Line,
	RiStackLine,
	RiTaskLine,
	RiTeamLine,
} from "react-icons/ri";

const scopeDetails = {
	WORKSPACE: { icon: RiBuilding2Line, action: "Join workspace" },
	PROJECT: { icon: RiStackLine, action: "Join project" },
	TEAM: { icon: RiTeamLine, action: "Join team" },
	ISSUE: { icon: RiTaskLine, action: "Accept issue" },
};

const dateFormatter = new Intl.DateTimeFormat("en-US", {
	month: "short",
	day: "numeric",
	timeZone: "UTC",
});

export function InvitationCard({ invitation }: { invitation: Invitation }) {
	const accept = useAcceptInvitation();
	const reject = useRejectInvitation();
	const isPending = accept.isPending || reject.isPending;
	const error = accept.error ?? reject.error;

	const {
		workspace,
		project,
		team,
		issue,
		invitedBy,
		scope,
		status,
		createdAt,
	} = invitation;
	const entity =
		scope === "ISSUE"
			? issue
			: scope === "TEAM"
				? team
				: scope === "PROJECT"
					? project
					: null;
	const { icon: FallbackIcon, action } = scopeDetails[scope];
	const title = issue?.title ?? team?.name ?? project?.name ?? workspace.name;
	const projectPriority =
		scope === "PROJECT" && project
			? priorityConfig[project.priority]
			: undefined;
	const PriorityIcon = projectPriority?.Icon;
	const projectStatus =
		scope === "PROJECT" && project
			? statusConfig[project.status]
			: undefined;
	const context = [
		scope !== "WORKSPACE" ? workspace.name : null,
		project?.name,
		scope === "ISSUE" ? team?.name : null,
		issue?.number != null ? `#${issue.number}` : null,
	]
		.filter(Boolean)
		.join(" › ");

	return (
		<li
			className={`flex min-h-10 w-full items-center gap-x-2 gap-y-1 rounded-lg px-2 py-1.5 hover:bg-accent sm:pr-4 ${scope !== "PROJECT" || error ? "flex-wrap" : ""}`}
		>
			{scope !== "PROJECT" && (
				<span
					className="flex w-7 shrink-0 items-center justify-center text-muted-foreground"
					aria-hidden="true"
				>
					{scope === "WORKSPACE" && workspace.logoUrl ? (
						<Avatar size="xs">
							<AvatarImage src={workspace.logoUrl} alt="" />
							<AvatarFallback>
								<FallbackIcon className="size-4" />
							</AvatarFallback>
						</Avatar>
					) : entity?.icon ? (
						<EntityIcon
							icon={entity.icon}
							color={entity.color}
							className="size-4"
						/>
					) : (
						<FallbackIcon className="size-4" />
					)}
				</span>
			)}

			<div className="min-w-0 flex-1">
				<div className="flex min-w-0 items-center gap-2">
					{PriorityIcon && projectPriority && (
						<PriorityIcon
							className="size-4 shrink-0 text-muted-foreground"
							role="img"
							aria-label={`${projectPriority.label} priority`}
						/>
					)}
					<p className="truncate text-sm" title={title}>
						{title}
					</p>
					{projectStatus && (
						<span
							title={projectStatus.label}
							className="shrink-0 text-muted-foreground"
						>
							<AnimatedStatusIcon
								status={projectStatus.iconStatus}
								className="size-4"
								decorative
							/>
						</span>
					)}
					{scope === "PROJECT" && context && (
						<span
							className="min-w-0 truncate text-xs text-muted-foreground"
							title={context}
						>
							{context}
						</span>
					)}
				</div>
				{scope !== "PROJECT" && context && (
					<p
						className="truncate text-xs text-muted-foreground"
						title={context}
					>
						{context}
					</p>
				)}
			</div>

			<div className="ml-auto flex shrink-0 items-center gap-2">
				<div className="hidden items-center gap-2 lg:flex">
					<Avatar
						size="xs"
						role="img"
						aria-label={invitedBy.name}
						title={invitedBy.name}
					>
						<AvatarImage
							src={invitedBy.imageUrl ?? undefined}
							alt=""
						/>
						<AvatarFallback>
							{invitedBy.name.slice(0, 1).toUpperCase()}
						</AvatarFallback>
					</Avatar>
				</div>
				<time
					dateTime={createdAt}
					className="hidden w-14 shrink-0 text-xs tabular-nums text-muted-foreground md:block"
				>
					{dateFormatter.format(new Date(createdAt))}
				</time>
				{status === "PENDING" ? (
					<>
						<Button
							type="button"
							variant="outline"
							size="xs"
							disabled={isPending}
							onClick={() => {
								accept.reset();
								reject.mutate(invitation.id);
							}}
						>
							{reject.isPending ? "Declining…" : "Decline"}
						</Button>
						<Button
							type="button"
							size="xs"
							disabled={isPending}
							onClick={() => {
								reject.reset();
								accept.mutate(invitation.id);
							}}
						>
							{accept.isPending ? "Accepting…" : action}
						</Button>
					</>
				) : (
					<span className="min-w-20 text-right text-xs text-muted-foreground">
						{status === "ACCEPTED" ? "Accepted" : "Declined"}
					</span>
				)}
			</div>
			{status === "PENDING" && error && (
				<p role="alert" className="basis-full text-xs text-destructive">
					{error.message}
				</p>
			)}
		</li>
	);
}
