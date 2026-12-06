import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { ProjectAppearancePicker } from "@/components/appearance/project-appearance-picker";
import { useWorkspace, useWorkspaceMembers } from "@/hooks/use-workspace";
import {
	CalendarDays,
	ChevronRight,
	UserRound,
	UsersRound,
	type LucideIcon,
} from "lucide-react";
import { Popover } from "radix-ui";
import { cn } from "@/lib/utils";
import { useParams } from "next/navigation";
import { useRef, useState, type SubmitEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProject } from "@/services/project.services";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import type { User } from "@/types/user";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuCheckboxItem,
	DropdownMenuRadioGroup,
	DropdownMenuRadioItem,
	DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
	priorityConfig,
	statusConfig,
	type ProjectPriority,
	type ProjectStatus,
} from "@/constants/project-config";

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
	const selectedLead = workspaceMembers.find(
		({ userId }) => userId === leadId,
	)?.user;
	const selectedMembers = workspaceMembers
		.filter(({ userId }) => memberIds.includes(userId))
		.map(({ user }) => user);
	const firstSelectedMember = selectedMembers[0];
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

	const queryClient = useQueryClient();
	const createProjectMutation = useMutation({
		mutationFn: ({
			workspaceId,
			name,
		}: {
			workspaceId: string;
			name: string;
		}) =>
			createProject(workspaceId, {
				name,
				icon: appearance.icon,
				color: appearance.color,
				status,
				priority,
				startDate,
				dueDate,
				leadId: leadId || null,
				memberIds,
				tags: [],
			}),
		onSuccess: () => {
			void queryClient.invalidateQueries({
				queryKey: ["workspace-projects", workspaceSlug],
			});
			setProjectName("");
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
	});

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
		createProjectMutation.mutate({ workspaceId: workspace.id, name });
	}

	return (
		<Dialog
			open={open}
			onOpenChange={(nextOpen) => {
				if (createProjectMutation.isPending) return;
				if (!nextOpen) {
					setProjectName("");
					createProjectMutation.reset();
				}
				onOpenChange(nextOpen);
			}}
		>
			<DialogContent
				className="bg-secondary text-secondary-foreground sm:max-w-[min(46rem,calc(100%-2rem))]"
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

				<form className="grid min-w-0 gap-4" onSubmit={handleSubmit}>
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

					<div className="flex min-w-0 flex-nowrap items-center justify-start gap-1 py-1 pr-1 pl-3 sm:gap-2">
						<ProjectOptionField
							label="Status"
							options={statusConfig}
							value={status}
							onChange={setStatus}
						/>
						<ProjectOptionField
							label="Priority"
							options={priorityConfig}
							value={priority}
							onChange={setPriority}
						/>
						<ProjectDateField
							label="Start date"
							value={startDate}
							max={dueDate || undefined}
							onChange={setStartDate}
						/>
						<ProjectDateField
							label="Due date"
							value={dueDate}
							min={startDate || undefined}
							onChange={setDueDate}
						/>

						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button
									type="button"
									variant="outline"
									size="sm"
									aria-label={
										selectedLead
											? `Lead: ${selectedLead.name}`
											: "Lead"
									}
									className={cn(
										fieldButtonClass,
										"w-28",
										selectedLead && "justify-start px-2",
										selectedLead && selectedFieldClass,
									)}
								>
									{selectedLead ? (
										<ProjectPersonOption
											user={selectedLead}
											compact
										/>
									) : (
										<>
											<UserRound
												className="size-3.5"
												aria-hidden="true"
											/>
											<span
												data-field-label
												className="min-w-0 truncate"
											>
												Lead
											</span>
										</>
									)}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-72 max-w-[calc(100vw-2rem)]">
								{membersMessage && (
									<p className="px-2 py-1 text-xs text-muted-foreground">
										{membersMessage}
									</p>
								)}
								<DropdownMenuRadioGroup
									value={leadId}
									onValueChange={setLeadId}
								>
									<DropdownMenuRadioItem value="">
										Default to me
									</DropdownMenuRadioItem>
									{workspaceMembers.map(
										({ userId, user }) => (
											<DropdownMenuRadioItem
												key={userId}
												textValue={user.name}
												value={userId}
											>
												<ProjectPersonOption
													user={user}
												/>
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
									aria-label={
										firstSelectedMember
											? `Members: ${selectedMembers.map(({ name }) => name).join(", ")}`
											: "Members"
									}
									title={
										firstSelectedMember
											? selectedMembers
													.map(({ name }) => name)
													.join("\n")
											: undefined
									}
									className={cn(
										fieldButtonClass,
										"w-28",
										firstSelectedMember &&
											"justify-start px-2",
										memberIds.length > 0 &&
											selectedFieldClass,
									)}
								>
									{firstSelectedMember ? (
										<ProjectPersonOption
											user={firstSelectedMember}
											compact
										/>
									) : (
										<>
											<UsersRound
												className="size-3.5"
												aria-hidden="true"
											/>
											<span
												data-field-label
												className="min-w-0 truncate"
											>
												Members
											</span>
										</>
									)}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent className="w-72 max-w-[calc(100vw-2rem)]">
								{membersMessage && (
									<p className="px-2 py-1 text-xs text-muted-foreground">
										{membersMessage}
									</p>
								)}
								{workspaceMembers.map(({ userId, user }) => (
									<DropdownMenuCheckboxItem
										key={userId}
										textValue={user.name}
										checked={memberIds.includes(userId)}
										onSelect={(event) =>
											event.preventDefault()
										}
										onCheckedChange={(checked) =>
											setMemberIds((ids) =>
												checked
													? [...ids, userId]
													: ids.filter(
															(id) =>
																id !== userId,
														),
											)
										}
									>
										<ProjectPersonOption user={user} />
									</DropdownMenuCheckboxItem>
								))}
							</DropdownMenuContent>
						</DropdownMenu>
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

function ProjectPersonOption({
	user,
	compact = false,
}: {
	user: User;
	compact?: boolean;
}) {
	const initials =
		user.name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word.charAt(0).toUpperCase())
			.join("") || "?";

	return (
		<>
			<Avatar size={compact ? "xs" : "sm"} aria-hidden="true">
				{user.imageUrl && <AvatarImage src={user.imageUrl} alt="" />}
				<AvatarFallback>{initials}</AvatarFallback>
			</Avatar>
			<span
				data-field-label={compact ? "" : undefined}
				className="min-w-0 text-left"
			>
				<span
					className={cn(
						"font-medium",
						compact
							? "line-clamp-2 whitespace-normal wrap-anywhere text-[10px] leading-3"
							: "block truncate",
					)}
					title={compact ? user.name : undefined}
				>
					{user.name}
				</span>
				{!compact && user.email && (
					<span
						className="block truncate text-xs text-muted-foreground"
						title={user.email}
					>
						{user.email}
					</span>
				)}
			</span>
		</>
	);
}

const fieldButtonClass =
	"h-7 w-auto min-w-0 shrink rounded-xl border-0 bg-dialog px-2 hover:bg-card max-sm:w-8 max-sm:justify-center max-sm:px-0 max-sm:[&>[data-field-label]]:hidden";
const selectedFieldClass = "bg-primary/8 text-primary hover:bg-primary/15";

function ProjectOptionField<T extends string>({
	label,
	options,
	value,
	onChange,
}: {
	label: string;
	options: Record<
		T,
		{ label: string; Icon: LucideIcon; buttonClassName: string }
	>;
	value: T;
	onChange: (value: T) => void;
}) {
	const selected = options[value];
	const SelectedIcon = selected.Icon;

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-label={`${label}: ${selected.label}`}
					title={`${label}: ${selected.label}`}
					className={cn(fieldButtonClass, selected.buttonClassName)}
				>
					<SelectedIcon className="size-3.5" aria-hidden="true" />
					<span data-field-label className="min-w-0 truncate">
						{selected.label}
					</span>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent>
				<DropdownMenuRadioGroup
					value={value}
					onValueChange={(choice) => onChange(choice as T)}
				>
					{(Object.keys(options) as T[]).map((key) => {
						const { label, Icon } = options[key];
						return (
							<DropdownMenuRadioItem
								key={key}
								value={key}
								className="data-[state=checked]:bg-accent"
							>
								<Icon className="size-4" aria-hidden="true" />
								{label}
							</DropdownMenuRadioItem>
						);
					})}
				</DropdownMenuRadioGroup>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}

function ProjectDateField({
	label,
	value,
	min,
	max,
	onChange,
}: {
	label: string;
	value: string;
	min?: string;
	max?: string;
	onChange: (value: string) => void;
}) {
	const dateInput = useRef<HTMLInputElement>(null);
	const formatted = value
		? new Intl.DateTimeFormat(undefined, {
				month: "short",
				day: "numeric",
				year: "numeric",
				timeZone: "UTC",
			}).format(new Date(value))
		: "";

	return (
		<Popover.Root>
			<div className="relative min-w-0 max-sm:w-8">
				<input
					ref={dateInput}
					type="date"
					aria-hidden="true"
					tabIndex={-1}
					className="pointer-events-none absolute inset-0 h-full w-full opacity-0"
					value={value}
					min={min}
					max={max}
					onChange={(event) => {
						if (event.target.validity.valid)
							onChange(event.target.value);
					}}
				/>
				<Popover.Trigger asChild>
					<Button
						type="button"
						variant="outline"
						size="sm"
						aria-label={
							formatted ? `${label}: ${formatted}` : label
						}
						title={formatted ? `${label}: ${formatted}` : label}
						onClick={(event) => {
							const input = dateInput.current;
							if (typeof input?.showPicker !== "function") return;

							try {
								input.showPicker();
								event.preventDefault();
							} catch {
								// Let the trigger open the fallback date field.
							}
						}}
						className={cn(
							fieldButtonClass,
							"w-full",
							value && selectedFieldClass,
						)}
					>
						<CalendarDays className="size-3.5" aria-hidden="true" />
						<span data-field-label className="min-w-0 truncate">
							{formatted || label}
						</span>
					</Button>
				</Popover.Trigger>
			</div>
			<Popover.Portal>
				<Popover.Content
					align="start"
					sideOffset={6}
					aria-label={label}
					className="z-60 flex gap-2 rounded-lg border border-border bg-popover p-2 text-popover-foreground"
				>
					<Input
						type="date"
						aria-label={label}
						value={value}
						min={min}
						max={max}
						onChange={(event) => {
							if (event.target.validity.valid)
								onChange(event.target.value);
						}}
					/>
					{value && (
						<Button
							type="button"
							variant="ghost"
							onClick={() => onChange("")}
						>
							Clear
						</Button>
					)}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
