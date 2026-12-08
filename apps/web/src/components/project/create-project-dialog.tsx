import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	creationDialogClassName,
} from "@/components/ui/dialog";
import { ProjectAppearancePicker } from "@/components/appearance/project-appearance-picker";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import { useState, type SubmitEvent } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { OptionField } from "@/components/shared/form-fields/option-field";
import { DateField } from "@/components/shared/form-fields/date-field";
import { PersonField } from "@/components/shared/form-fields/person-field";
import {
	priorityConfig,
	statusConfig,
	type ProjectPriority,
	type ProjectStatus,
} from "@/constants/project-config";
import { useCreateProject } from "@/hooks/use-project";

type CreateProjectDialogProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function CreateProjectDialog({
	open,
	onOpenChange,
}: CreateProjectDialogProps) {
	const { workspaceSlug } = useParams<{
		workspaceSlug: string;
	}>();

	const { data: workspace } = useWorkspace(workspaceSlug);
	const [projectName, setProjectName] = useState("");
	const [description, setDescription] = useState("");
	const [status, setStatus] = useState<ProjectStatus>("PLANNED");
	const [priority, setPriority] = useState<ProjectPriority>("MEDIUM");
	const [startDate, setStartDate] = useState("");
	const [dueDate, setDueDate] = useState("");
	const [leadId, setLeadId] = useState("");
	const [memberIds, setMemberIds] = useState<string[]>([]);
	const {
		data: workspaceMembers = [],
		isPending: areMembersPending,
		isError: membersFailed,
	} = useWorkspaceMembers(workspaceSlug, open);
	const membersMessage = areMembersPending
		? "Loading workspace members…"
		: membersFailed
			? "Couldn’t load workspace members."
			: workspaceMembers.length === 0
				? "No workspace members."
				: null;
	const [appearance, setAppearance] = useState({
		icon: "RiFolderLine",
		color: "#9B72F2",
		kind: "icon" as "icon" | "emoji",
	});

	const createProjectMutation = useCreateProject(workspaceSlug);

	function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();

		const name = projectName.trim();

		if (
			!workspace ||
			!name ||
			!startDate ||
			!dueDate ||
			createProjectMutation.isPending
		)
			return;

		createProjectMutation.mutate(
			{
				workspaceId: workspace.id,
				input: {
					name,
					description: description.trim() || null,
					icon: appearance.icon,
					color: appearance.color,
					status,
					priority,
					startDate,
					dueDate,
					leadId: leadId || null,
					memberIds,
					tags: [],
				},
			},
			{
				onSuccess: () => {
					setProjectName("");
					setDescription("");
					setStatus("PLANNED");
					setPriority("MEDIUM");
					setStartDate("");
					setDueDate("");
					setLeadId("");
					setMemberIds([]);

					setAppearance({
						icon: "RiFolderLine",
						color: "#9B72F2",
						kind: "icon",
					});

					onOpenChange(false);
				},
			},
		);
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (createProjectMutation.isPending) return;
				if (!nextOpen) {
					setProjectName("");
					setDescription("");
					createProjectMutation.reset();
				}
				onOpenChange(nextOpen);
			}}
		>
			<DialogContent
				className={cn(creationDialogClassName, "h-auto")}
				showCloseButton
				aria-describedby={undefined}
			>
				<DialogHeader>
					<DialogTitle className="flex min-w-0 items-center gap-2">
						<span className="min-w-0 max-w-[45%] truncate text-muted-foreground">
							{workspace?.name ?? "Workspace"}
						</span>
						<ChevronRight
							className="size-4 shrink-0 text-muted-foreground"
							aria-hidden="true"
						/>
						<span className="min-w-0 truncate">
							{projectName.trim() || "New project"}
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
						placeholder="Project name"
						aria-label="Project name"
						value={projectName}
						onChange={(event) => setProjectName(event.target.value)}
						required
						className="border-0 bg-transparent shadow-none h-15 text-xl md:text-xl font-semibold"
					/>

					<textarea
						name="description"
						placeholder="Project description (optional)"
						aria-label="Project description"
						value={description}
						onChange={(event) => setDescription(event.target.value)}
						className="h-12.5 w-full resize-none rounded-md border-0 bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground "
					/>

					<div className="flex min-w-0 flex-nowrap items-center justify-start gap-1 py-1 pr-1 pl-3 sm:gap-2">
						<OptionField
							compact
							label="Status"
							options={statusConfig}
							value={status}
							onChange={setStatus}
						/>
						<OptionField
							compact
							label="Priority"
							options={priorityConfig}
							value={priority}
							onChange={setPriority}
						/>
						<DateField
							compact
							label="Start date"
							value={startDate}
							max={dueDate || undefined}
							onChange={setStartDate}
						/>
						<DateField
							compact
							label="Due date"
							value={dueDate}
							min={startDate || undefined}
							onChange={setDueDate}
						/>

						<PersonField
							compact
							label="Lead"
							people={workspaceMembers.map(({ user }) => user)}
							message={membersMessage}
							value={leadId}
							onChange={setLeadId}
							emptyLabel="Default to me"
						/>
						<PersonField
							compact
							multiple
							label="Members"
							people={workspaceMembers.map(({ user }) => user)}
							message={membersMessage}
							value={memberIds}
							onChange={setMemberIds}
						/>
					</div>
					{/*{(!startDate || !dueDate) && (
						<p className="text-xs text-muted-foreground">
							Choose a start and due date.
						</p>
					)}*/}
					{createProjectMutation.isError && (
						<p role="alert" className="text-sm text-destructive">
							{createProjectMutation.error.message}
						</p>
					)}
					<DialogFooter>
						<Button
							type="submit"
							disabled={
								!workspace ||
								!startDate ||
								!dueDate ||
								createProjectMutation.isPending
							}
						>
							{createProjectMutation.isPending
								? "Creating…"
								: "Create project"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
