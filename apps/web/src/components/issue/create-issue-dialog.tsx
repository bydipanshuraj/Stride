

import { CreationDialogTitle } from "@/components/shared/creation-dialog-title";
import { ProjectAppearancePicker } from "@/components/appearance/project-appearance-picker";
import { AnimatedStatusIcon } from "@/components/shared/animated-status-icon";
import { DateRangeField } from "@/components/shared/form-fields/date-field";
import {
	OptionField,
	type FieldOption,
} from "@/components/shared/form-fields/option-field";
import { PersonField } from "@/components/shared/form-fields/person-field";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	creationDialogClassName,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { priorityConfig } from "@/constants/project-config";
import { useCreateIssue } from "@/hooks/use-issues";
import { useProject } from "@/hooks/use-project";
import { useTeams } from "@/hooks/use-teams";
import { useWorkspace } from "@/hooks/use-workspace";
import { IssueTeamPicker } from "./issue-team-picker";
import type { Issue } from "@/types/issue";
import { Bug, ListTodo, Sparkles, Wrench } from "lucide-react";
import { useParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";

const defaultAppearance = {
	icon: "RiFolderLine",
	color: "#9B72F2",
	kind: "icon",
} satisfies { icon: string; color: string; kind: "icon" | "emoji" };

const statuses = {
	BACKLOG: { label: "Backlog" },
	TO_DO: { label: "To do" },
	IN_PROGRESS: { label: "In progress" },
	REVIEW: { label: "Review" },
	DONE: { label: "Done" },
} satisfies Record<Issue["status"], FieldOption>;

const types = {
	TASK: { label: "Task", Icon: ListTodo },
	BUG: { label: "Bug", Icon: Bug },
	FEATURE: { label: "Feature", Icon: Sparkles },
	IMPROVEMENT: { label: "Improvement", Icon: Wrench },
} satisfies Record<Issue["type"], FieldOption>;

type IssueDialogBoxProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	defaultAssigneeId?: string;
};

export default function IssueDialogBox({
	open,
	onOpenChange,
	defaultAssigneeId,
}: IssueDialogBoxProps) {
	const { workspaceSlug, projectId } = useParams<{
		workspaceSlug: string;
		projectId: string;
	}>();
	const { data: workspace } = useWorkspace(workspaceSlug);
	const { data: project, isError: projectFailed } = useProject(projectId);
	const teamsQuery = useTeams(project?.workspaceId ?? "");
	const createIssue = useCreateIssue(projectId);
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [status, setStatus] = useState<Issue["status"]>("TO_DO");
	const [priority, setPriority] = useState<Issue["priority"]>("MEDIUM");
	const [type, setType] = useState<Issue["type"]>("TASK");
	const [teamId, setTeamId] = useState("");
	const [assigneeOverride, setAssigneeOverride] = useState<string | null>(null);
	const [startDate, setStartDate] = useState("");
	const [dueDate, setDueDate] = useState("");
	const [appearance, setAppearance] = useState<{
		icon: string;
		color: string;
		kind: "icon" | "emoji";
	}>(defaultAppearance);
	const assigneeId = assigneeOverride ?? defaultAssigneeId ?? "";

	const teams = (teamsQuery.data ?? [])
		.filter((team) => team.projectId === projectId)
		.sort(
			(a, b) =>
				a.createdAt.localeCompare(b.createdAt) ||
				a.id.localeCompare(b.id),
		);
	const selectedTeam = teams.find((team) => team.id === teamId) ?? teams[0];

	function close() {
		setTitle("");
		setDescription("");
		setStatus("TO_DO");
		setPriority("MEDIUM");
		setType("TASK");
		setTeamId("");
		setAssigneeOverride(null);
		setStartDate("");
		setDueDate("");
		setAppearance(defaultAppearance);
		createIssue.reset();
		onOpenChange(false);
	}

	function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!project || !selectedTeam || !title.trim() || createIssue.isPending)
			return;

		createIssue.mutate(
			{
				title: title.trim(),
				description: description.trim(),
				status,
				priority,
				type,
				teamId: selectedTeam.id,
				assigneeId: assigneeId || null,
				startDate: startDate || null,
				dueDate: dueDate || null,
				icon: appearance.icon,
				color: appearance.color,
				labels: [],
			},
			{ onSuccess: close },
		);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (nextOpen) onOpenChange(true);
				else if (!createIssue.isPending) close();
			}}
		>
			<DialogContent
				className={creationDialogClassName}
				showCloseButton
				aria-describedby={undefined}
			>
				<DialogHeader>
					<CreationDialogTitle
						workspace={workspace}
						project={project ?? null}
						name={title.trim() || "New issue"}
						appearance={appearance}
						middle={
							<IssueTeamPicker
								teams={teams}
								selectedTeam={selectedTeam}
								onChange={setTeamId}
							/>
						}
					/>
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
						name="title"
						placeholder="Issue title"
						aria-label="Issue title"
						value={title}
						onChange={(event) => setTitle(event.target.value)}
						maxLength={100}
						required
						className="h-12 border-0 bg-transparent text-xl font-semibold shadow-none md:text-xl"
					/>
					<textarea
						name="description"
						placeholder="Add description (optional)"
						aria-label="Issue description"
						value={description}
						onChange={(event) => setDescription(event.target.value)}
						className="h-12.5 w-full resize-none rounded-md border-0 bg-transparent px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring/50"
					/>
					<div className="flex min-w-0 flex-wrap items-center gap-2 px-3">
						<OptionField
							label="Status"
							options={statuses}
							value={status}
							onChange={setStatus}
							renderIcon={(status, className) => (
								<AnimatedStatusIcon
									status={status}
									className={className}
									decorative
								/>
							)}
						/>
						<OptionField
							label="Priority"
							options={priorityConfig}
							value={priority}
							onChange={setPriority}
						/>
						<OptionField
							label="Type"
							options={types}
							value={type}
							onChange={setType}
						/>
						<PersonField
							label="Assignee"
							people={
								project?.members.map(({ user }) => user) ?? []
							}
							value={assigneeId}
							onChange={setAssigneeOverride}
							emptyLabel="Unassigned"
						/>
						<DateRangeField
							startDate={startDate}
							dueDate={dueDate}
							onChange={(start, end) => {
								setStartDate(start);
								setDueDate(end);
							}}
						/>
					</div>
					{!project && !projectFailed && (
						<p
							role="status"
							className="text-sm text-muted-foreground"
						>
							Loading project…
						</p>
					)}
					{projectFailed && (
						<p role="alert" className="text-sm text-destructive">
							Couldn’t load this project.
						</p>
					)}
					{project && teamsQuery.isSuccess && teams.length === 0 && (
						<p
							className="text-sm text-muted-foreground"
							role="status"
						>
							Create a team in this project before creating an
							issue.
						</p>
					)}
					{project && teamsQuery.isError && (
						<p role="alert" className="text-xs text-destructive">
							Couldn’t load project teams.
						</p>
					)}
					{createIssue.isError && (
						<p role="alert" className="text-sm text-destructive">
							{createIssue.error.message}
						</p>
					)}
					<DialogFooter className="mt-auto">
						<Button
							type="submit"
							disabled={
								!project ||
								!selectedTeam ||
								!title.trim() ||
								createIssue.isPending
							}
						>
							{createIssue.isPending
								? "Creating…"
								: "Create issue"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
