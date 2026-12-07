"use client";

import { ProjectAppearancePicker } from "@/components/appearance/project-appearance-picker";
import { useProject } from "@/hooks/use-project";
import { useCreateTeam } from "@/hooks/use-teams";
import { useUser } from "@/hooks/use-user";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { ChevronRight, UserRound, UsersRound } from "lucide-react";
import { useParams } from "next/navigation";
import { useId, useState, type SubmitEvent } from "react";
import { Button } from "../ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	creationDialogClassName,
} from "../ui/dialog";
import {
	DropdownMenu,
	DropdownMenuCheckboxItem,
	DropdownMenuContent,
	DropdownMenuLabel,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Input } from "../ui/input";
import { Label } from "../ui/label";

type CreateTeamDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CreateTeamDialog({
	open,
	onOpenChange,
}: CreateTeamDialogProps) {
	const { workspaceSlug, projectId } = useParams<{
		workspaceSlug: string;
		projectId?: string;
	}>();
	const { data: project, isError: projectFailed } = useProject(
		projectId ?? "",
	);
	const { data: workspace, isError: workspaceFailed } =
		useWorkspace(workspaceSlug);
	const memberQuery = useWorkspaceMembers(workspaceSlug, open);
	const { data: currentUser } = useUser();
	const workspaceMembers = (memberQuery.data ?? []).filter(
		({ userId }) => userId !== currentUser?.id,
	);
	const createTeam = useCreateTeam(workspace?.id ?? "");

	const identifierId = useId();
	const [teamName, setTeamName] = useState("");
	const [customIdentifier, setCustomIdentifier] = useState<string>();
	const [leadId, setLeadId] = useState("");
	const [memberIds, setMemberIds] = useState<string[]>([]);
	const [appearance, setAppearance] = useState({
		icon: "RiFolderLine",
		color: "#9B72F2",
		kind: "icon" as "icon" | "emoji",
	});

	const identifier =
		customIdentifier ??
		teamName
			.toUpperCase()
			.replace(/[^A-Z0-9]/g, "")
			.slice(0, 3);
	const lead = workspaceMembers.find(({ userId }) => userId === leadId)?.user;
	const canSubmit = Boolean(
		workspace &&
		projectId &&
		project?.workspaceId === workspace.id &&
		teamName.trim() &&
		/^[A-Z0-9]{2,10}$/.test(identifier),
	);

	function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!canSubmit || !projectId || createTeam.isPending) return;

		createTeam.mutate(
			{
				projectId,
				name: teamName.trim(),
				identifier,
				icon: appearance.icon,
				color: appearance.color,
				leadId: leadId || undefined,
				memberIds,
			},
			{ onSuccess: () => onOpenChange(false) },
		);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (!createTeam.isPending) onOpenChange(nextOpen);
			}}
		>
			<DialogContent
				className={creationDialogClassName}
				showCloseButton
				aria-describedby={undefined}
			>
				<DialogHeader>
					<DialogTitle className="flex min-w-0 items-center gap-2">
						<span className="min-w-0 max-w-[45%] truncate text-muted-foreground">
							{project?.name ?? "Project"}
						</span>
						<ChevronRight
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
						<span className="min-w-0 truncate">
							{teamName.trim() || "New team"}
						</span>
					</DialogTitle>
				</DialogHeader>

				<form
					className="flex min-w-0 flex-col gap-4"
					onSubmit={handleSubmit}
				>
					<ProjectAppearancePicker
						value={appearance}
						onChange={setAppearance}
					/>
					<Input
						name="name"
						placeholder="Team name"
						aria-label="Team name"
						value={teamName}
						onChange={(event) => setTeamName(event.target.value)}
						maxLength={100}
						required
						className="h-12 border-0 bg-transparent text-xl font-semibold shadow-none md:text-xl"
					/>

					<div className="grid gap-1.5">
						<Label htmlFor={identifierId}>Identifier</Label>
						<Input
							id={identifierId}
							name="identifier"
							value={identifier}
							onChange={(event) =>
								setCustomIdentifier(
									event.target.value.toUpperCase(),
								)
							}
							pattern="[A-Z0-9]{2,10}"
							maxLength={10}
							placeholder="ENG"
							required
							aria-describedby={`${identifierId}-hint`}
						/>
						<span
							id={`${identifierId}-hint`}
							className="text-xs text-muted-foreground"
						>
							Use 2–10 letters or digits. The identifier is unique
							within this project.
						</span>
					</div>

					<div className="flex flex-wrap gap-2">
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									type="button"
									variant="outline"
									size="sm"
									aria-label={
										lead
											? `Team lead: ${lead.name}`
											: "Team lead"
									}
								>
									<UserRound aria-hidden="true" />
									<span className="max-w-40 truncate">
										{lead?.name ?? "Lead"}
									</span>
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-64">
								<DropdownMenuLabel>
									Team lead (admin)
								</DropdownMenuLabel>
								<DropdownMenuRadioGroup
									value={leadId}
									onValueChange={(id) => {
										setLeadId(id);
										setMemberIds((ids) =>
											ids.filter(
												(memberId) => memberId !== id,
											),
										);
									}}
								>
									<DropdownMenuRadioItem value="">
										Default to me
									</DropdownMenuRadioItem>
									{workspaceMembers.map(
										({ userId, user }) => (
											<DropdownMenuRadioItem
												key={userId}
												value={userId}
												textValue={user.name}
											>
												<span className="truncate">
													{user.name}
												</span>
											</DropdownMenuRadioItem>
										),
									)}
								</DropdownMenuRadioGroup>
							</DropdownMenuContent>
						</DropdownMenu>

						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									type="button"
									variant="outline"
									size="sm"
								>
									<UsersRound aria-hidden="true" />
									{memberIds.length
										? `${memberIds.length} selected`
										: "Members"}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-64">
								<DropdownMenuLabel>
									Team members
								</DropdownMenuLabel>
								{workspaceMembers
									.filter(({ userId }) => userId !== leadId)
									.map(({ userId, user }) => (
										<DropdownMenuCheckboxItem
											key={userId}
											textValue={user.name}
											checked={memberIds.includes(userId)}
											disabled={
												memberIds.length >= 100 &&
												!memberIds.includes(userId)
											}
											onSelect={(event) =>
												event.preventDefault()
											}
											onCheckedChange={(checked) =>
												setMemberIds((ids) =>
													checked
														? [...ids, userId]
														: ids.filter(
																(id) =>
																	id !==
																	userId,
															),
												)
											}
										>
											<span className="min-w-0">
												<span className="block truncate">
													{user.name}
												</span>
												{user.email && (
													<span className="block truncate text-xs text-muted-foreground">
														{user.email}
													</span>
												)}
											</span>
										</DropdownMenuCheckboxItem>
									))}
							</DropdownMenuContent>
						</DropdownMenu>
					</div>

					{memberQuery.isPending && (
						<p
							className="text-xs text-muted-foreground"
							role="status"
						>
							Loading workspace members…
						</p>
					)}
					{memberQuery.isError && (
						<p className="text-xs text-destructive" role="alert">
							Couldn’t load workspace members.
						</p>
					)}
					{(workspaceFailed || projectFailed || !projectId) && (
						<p className="text-sm text-destructive" role="alert">
							Open a project to create a team.
						</p>
					)}
					{createTeam.isError && (
						<p className="text-sm text-destructive" role="alert">
							{createTeam.error.message}
						</p>
					)}

					<DialogFooter className="mt-auto">
						<Button
							type="submit"
							disabled={!canSubmit || createTeam.isPending}
						>
							{createTeam.isPending ? "Creating…" : "Create team"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
