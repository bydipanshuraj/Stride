import { useState, useId, type SubmitEvent } from "react";
import { useCreateWorkspace } from "@/hooks/use-workspace";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreateProjectFields } from "@/components/project/create-project-fields";

type CreateWorkspaceFormProps = {
	onSuccess: (slug: string, projectId: string) => void;
};

export function CreateWorkspaceForm({ onSuccess }: CreateWorkspaceFormProps) {
	const nameId = useId();
	const slugId = useId();

	const [name, setName] = useState("");
	const [slug, setSlug] = useState("");
	const [slugEdited, setSlugEdited] = useState(false);

	const [projectName, setProjectName] = useState("");
	const [projectKey, setProjectKey] = useState("");
	const [projectKeyEdited, setProjectKeyEdited] = useState(false);

	const [step, setStep] = useState<1 | 2>(1);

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

		if (createWorkspace.isPending) return;

		if (step === 1) {
			if (!name.trim() || !slug.trim()) return;

			setStep(2);
			return;
		}

		if (!projectName.trim() || !/^[A-Z0-9]{2,10}$/.test(projectKey)) {
			return;
		}

		createWorkspace.mutate(
			{
				name: name.trim(),
				slug: slug.trim(),
				projectName: projectName.trim(),
				projectKey: projectKey.trim().toUpperCase(),
			},
			{
				onSuccess: ({ workspace, project }) => {
					onSuccess(workspace.slug, project.id);
				},
			},
		);
	}

	return (
		<form onSubmit={handleSubmit} className="space-y-5">
			{/* Step indicator */}
			<div className="space-y-2">
				<div className="flex gap-2">
					<div className="h-1 flex-1 rounded-full bg-primary" />

					<div
						className={`h-1 flex-1 rounded-full ${
							step === 2 ? "bg-primary" : "bg-muted"
						}`}
					/>
				</div>

				<p className="text-xs text-muted-foreground">
					Step {step} of 2
				</p>
			</div>

			{step === 1 ? (
				<>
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
				</>
			) : (
				<CreateProjectFields
					projectName={projectName}
					projectKey={projectKey}
					projectKeyEdited={projectKeyEdited}
					onProjectNameChange={setProjectName}
					onProjectKeyChange={setProjectKey}
					onProjectKeyEditedChange={setProjectKeyEdited}
				/>
			)}

			{createWorkspace.isError && (
				<p className="text-sm text-destructive">
					{createWorkspace.error.message}
				</p>
			)}

			<div className="flex gap-3">
				{step === 2 && (
					<Button
						type="button"
						variant="outline"
						disabled={createWorkspace.isPending}
						onClick={() => {
							createWorkspace.reset();
							setStep(1);
						}}
					>
						Back
					</Button>
				)}

				<Button
					type="submit"
					className="flex-1"
					disabled={
						createWorkspace.isPending ||
						(step === 1
							? !name.trim() || !slug.trim()
							: !projectName.trim() ||
								!/^[A-Z0-9]{2,10}$/.test(projectKey))
					}
				>
					{createWorkspace.isPending
						? "Creating workspace..."
						: step === 1
							? "Continue"
							: "Create workspace"}
				</Button>
			</div>
		</form>
	);
}
