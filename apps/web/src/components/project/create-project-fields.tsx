import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type CreateProjectFieldsProps = {
	projectName: string;
	projectKey: string;
	projectKeyEdited: boolean;
	onProjectNameChange: (value: string) => void;
	onProjectKeyChange: (value: string) => void;
	onProjectKeyEditedChange: (value: boolean) => void;
};

export function CreateProjectFields({
	projectName,
	projectKey,
	projectKeyEdited,
	onProjectNameChange,
	onProjectKeyChange,
	onProjectKeyEditedChange,
}: CreateProjectFieldsProps) {
	const projectNameId = useId();
	const projectKeyId = useId();

	function generateProjectKey(value: string) {
		return value
			.toUpperCase()
			.replace(/[^A-Z0-9]/g, "")
			.slice(0, 3);
	}

	return (
		<>
			<div className="space-y-2">
				<Label
					htmlFor={projectNameId}
					className="text-tertiary-foreground"
				>
					Project name
				</Label>

				<Input
					id={projectNameId}
					placeholder="Solana Wallet"
					className="bg-card focus-visible:border-ring focus-visible:ring-0"
					value={projectName}
					onChange={(e) => {
						const name = e.target.value;
						onProjectNameChange(name);

						if (!projectKeyEdited) {
							onProjectKeyChange(generateProjectKey(name));
						}
					}}
					required
				/>
			</div>

			<div className="space-y-2">
				<Label
					htmlFor={projectKeyId}
					className="text-tertiary-foreground"
				>
					Project key
				</Label>

				<Input
					id={projectKeyId}
					placeholder="SOL"
					className="bg-card focus-visible:border-ring focus-visible:ring-0"
					value={projectKey}
					onChange={(e) => {
						onProjectKeyChange(e.target.value.toUpperCase());
						onProjectKeyEditedChange(true);
					}}
					pattern="[A-Z0-9]{2,10}"
					maxLength={10}
					required
				/>

				<p className="text-xs text-muted-foreground">
					Issues will appear as{" "}
					<span className="font-medium text-foreground">
						{projectKey || "SOL"}-1
					</span>
					,{" "}
					<span className="font-medium text-foreground">
						{projectKey || "SOL"}-2
					</span>
					, and so on.
				</p>
			</div>
		</>
	);
}
