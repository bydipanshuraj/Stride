"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRef, useState, type ReactNode } from "react";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "../ui/dialog";
import { Label } from "../ui/label";
import { RiMailAddLine } from "react-icons/ri";
import { useInviteIssueAssignee } from "@/hooks/use-issues";
import { useProject } from "@/hooks/use-project";
import { updateIssueAssignee } from "@/services/issue.services";
import type { Issue } from "@/types/issue";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

type IssueTarget = Pick<Issue, "id" | "projectId" | "teamId">;

export function IssueAssignPopover({
	children,
	issue,
}: {
	children: ReactNode;
	issue: IssueTarget;
}) {
	const [open, setOpen] = useState(false);
	const [inviteOpen, setInviteOpen] = useState(false);
	const triggerRef = useRef<HTMLButtonElement>(null);

	return (
		<>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger asChild ref={triggerRef}>
					{children}
				</PopoverTrigger>
				<PopoverContent
					align="end"
					aria-label="Assign issue"
					className="w-64 max-w-[calc(100vw-2rem)] gap-1 p-1"
					onCloseAutoFocus={(event) => {
						if (inviteOpen) event.preventDefault();
					}}
				>
					<AssigneeOptions
						issue={issue}
						onAssigned={() => setOpen(false)}
						onInvite={() => {
							setOpen(false);
							setInviteOpen(true);
						}}
					/>
				</PopoverContent>
			</Popover>
			<IssueInviteDialog
				issue={issue}
				open={inviteOpen}
				onOpenChange={setInviteOpen}
				onCloseAutoFocus={() => triggerRef.current?.focus()}
			/>
		</>
	);
}

function AssigneeOptions({
	issue: { id, projectId, teamId },
	onAssigned,
	onInvite,
}: {
	issue: IssueTarget;
	onAssigned: () => void;
	onInvite: () => void;
}) {
	const [search, setSearch] = useState("");
	const queryClient = useQueryClient();
	const project = useProject(projectId);
	const assign = useMutation({
		mutationFn: (assigneeId: string) =>
			updateIssueAssignee(projectId, id, assigneeId),
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ["issues", projectId],
			});
			onAssigned();
		},
	});

	const term = search.trim().toLowerCase();
	const people =
		project.data?.members
			.map(({ user }) => user)
			.filter(({ name }) => name.toLowerCase().includes(term)) ?? [];

	return (
		<>
			<div className="border-b border-border px-2 pb-1">
				<Input
					aria-label="Search project members"
					placeholder="Assign to..."
					value={search}
					disabled={assign.isPending}
					onChange={(event) => {
						setSearch(event.target.value);
						assign.reset();
					}}
					className="h-7 border-0 bg-transparent px-0 shadow-none focus-visible:ring-0"
				/>
			</div>
			<p className="px-2 py-1 text-xs text-muted-foreground">
				Project members
			</p>
			{project.isPending ? (
				<p className="px-2 text-xs text-muted-foreground" role="status">
					Loading members…
				</p>
			) : project.isError ? (
				<p className="px-2 text-xs text-destructive" role="alert">
					{project.error.message}
				</p>
			) : people.length ? (
				<div className="max-h-52 overflow-y-auto">
					{people.map((person) => (
						<Button
							key={person.id}
							type="button"
							variant="ghost"
							size="sm"
							className="w-full justify-start"
							disabled={assign.isPending}
							onClick={() => assign.mutate(person.id)}
						>
							<Avatar size="xs" aria-hidden="true">
								<AvatarImage
									src={person.imageUrl ?? undefined}
									alt=""
								/>
								<AvatarFallback>
									{person.name.slice(0, 1).toUpperCase()}
								</AvatarFallback>
							</Avatar>
							<span className="truncate">{person.name}</span>
						</Button>
					))}
				</div>
			) : (
				<p className="px-2 text-xs text-muted-foreground">
					No matching members.
				</p>
			)}
			{assign.error && (
				<p className="px-2 py-1 text-xs text-destructive" role="alert">
					{assign.error.message}
				</p>
			)}
			<div className="mt-1 border-t border-border pt-1">
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="w-full justify-start"
					disabled={!teamId || assign.isPending}
					onClick={onInvite}
				>
					<RiMailAddLine className="size-4" aria-hidden="true" />
					Invite by email
				</Button>
				{!teamId && (
					<p className="px-2 text-xs text-muted-foreground">
						Add the issue to a team to invite someone.
					</p>
				)}
			</div>
		</>
	);
}

function IssueInviteDialog({
	issue,
	open,
	onOpenChange,
	onCloseAutoFocus,
}: {
	issue: IssueTarget;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onCloseAutoFocus: () => void;
}) {
	const invite = useInviteIssueAssignee(issue.projectId, issue.id);

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (nextOpen || !invite.isPending) onOpenChange(nextOpen);
			}}
		>
			<DialogContent
				showCloseButton
				className="bg-secondary text-secondary-foreground sm:max-w-xl"
				onCloseAutoFocus={(event) => {
					event.preventDefault();
					invite.reset();
					onCloseAutoFocus();
				}}
			>
				<DialogHeader>
					<DialogTitle>Invite an assignee</DialogTitle>
					<DialogDescription>
						The issue will be assigned to the recipient when they
						accept.
					</DialogDescription>
				</DialogHeader>
				{invite.isSuccess ? (
					<>
						<p role="status" className="text-sm">
							Invitation sent.
						</p>
						<DialogFooter>
							<Button
								type="button"
								onClick={() => onOpenChange(false)}
							>
								Done
							</Button>
						</DialogFooter>
					</>
				) : (
					<form
						className="space-y-4"
						onSubmit={(event) => {
							event.preventDefault();
							const email = new FormData(event.currentTarget).get(
								"email",
							);
							if (
								typeof email === "string" &&
								email.trim() &&
								!invite.isPending
							) {
								invite.mutate(email.trim());
							}
						}}
					>
						<div className="space-y-2">
							<Label htmlFor={`invite-email-${issue.id}`}>
								Email address
							</Label>
							<Input
								id={`invite-email-${issue.id}`}
								name="email"
								type="email"
								autoComplete="email"
								required
								disabled={invite.isPending}
							/>
						</div>
						{invite.error && (
							<p
								className="text-sm text-destructive"
								role="alert"
							>
								{invite.error.message}
							</p>
						)}
						<DialogFooter>
							<Button type="submit" disabled={invite.isPending}>
								{invite.isPending ? "Sending…" : "Send invite"}
							</Button>
						</DialogFooter>
					</form>
				)}
			</DialogContent>
		</Dialog>
	);
}
