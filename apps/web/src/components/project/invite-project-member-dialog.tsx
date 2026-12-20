import { useState } from "react";
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useInviteProjectMember } from "@/hooks/use-project";
import { RiCloseLine } from "react-icons/ri";
import { toast } from "sonner";

type InviteProjectMemberDialogProps = {
	projectId: string;
	open: boolean;
	onOpenChange: (open: boolean) => void;
};

export function InviteProjectMemberDialog({
	projectId,
	open,
	onOpenChange,
}: InviteProjectMemberDialogProps) {
	const { mutate, isPending } = useInviteProjectMember(projectId);

	const [email, setEmail] = useState("");
	const [emails, setEmails] = useState<string[]>([]);

	function getUpdatedEmails() {
		const normalizedEmail = email.trim().toLowerCase();

		if (!normalizedEmail) return emails;

		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
			toast.error("Enter a valid email address");
			return null;
		}

		if (emails.includes(normalizedEmail)) {
			toast.error("Email already added");
			return null;
		}

		if (emails.length >= 20) {
			toast.error("Maximum 20 emails are allowed");
			return null;
		}

		return [...emails, normalizedEmail];
	}

	function addEmail() {
		const updatedEmails = getUpdatedEmails();

		if (!updatedEmails) return;

		setEmails(updatedEmails);
		setEmail("");
	}

	function removeEmail(emailToRemove: string) {
		setEmails((prev) => prev.filter((email) => email !== emailToRemove));
	}

	function handleOpenChange(open: boolean) {
		if (isPending) return;

		if (!open) {
			setEmail("");
			setEmails([]);
		}

		onOpenChange(open);
	}

	function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
		e.preventDefault();

		if (isPending) return;

		const updatedEmails = getUpdatedEmails();

		if (!updatedEmails || updatedEmails.length === 0) return;

		mutate(updatedEmails, {
			onSuccess: ({ invitations, skippedEmails }) => {
				toast.success(
					`${invitations.length} invitation(s) sent successfully`,
				);

				if (skippedEmails.length > 0) {
					toast.warning(
						`${skippedEmails.length} invitation(s) already pending`,
					);
				}

				setEmail("");
				setEmails([]);
				onOpenChange(false);
			},
			onError: (error) => {
				toast.error(error.message);
			},
		});
	}

	return (
		<Dialog open={open} onOpenChange={handleOpenChange}>
			<DialogContent className="bg-secondary text-secondary-foreground sm:max-w-xl">
				<DialogHeader>
					<DialogTitle>Invite project members</DialogTitle>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-5">
					<div className="space-y-2">
						<label
							htmlFor="invite-email"
							className="ml-1 text-sm font-medium"
						>
							Email
						</label>

						<div
							className="flex flex-wrap items-center gap-2
                         rounded-lg border border-border p-2
                         focus-within:border-ring"
						>
							{emails.map((addedEmail) => (
								<div
									key={addedEmail}
									className="flex max-w-full items-center gap-1.5
                             rounded-md border border-border
                             bg-muted px-2 py-1 text-xs"
								>
									<span className="truncate">
										{addedEmail}
									</span>

									<button
										type="button"
										aria-label={`Remove ${addedEmail}`}
										disabled={isPending}
										onClick={() => removeEmail(addedEmail)}
										className="shrink-0 text-muted-foreground
                               transition-colors hover:text-foreground"
									>
										<RiCloseLine className="size-4" />
									</button>
								</div>
							))}

							<Input
								id="invite-email"
								type="text"
								inputMode="email"
								autoComplete="off"
								placeholder={
									emails.length === 0
										? "name@example.com"
										: "Add another email..."
								}
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								onKeyDown={(e) => {
									if (e.key === "Enter") {
										e.preventDefault();
										addEmail();
									}
								}}
								disabled={isPending || emails.length >= 20}
								className="h-8 min-w-36 flex-1 border-0
                           bg-transparent px-1 shadow-none
                           focus-visible:ring-0 dark:bg-transparent"
							/>
						</div>

						<div className="flex items-center justify-between px-1">
							<p className="text-xs text-muted-foreground">
								Press Enter to add an email
							</p>

							<span className="text-xs text-muted-foreground">
								{emails.length}/20
							</span>
						</div>
					</div>

					<DialogFooter>
						<Button
							type="button"
							variant="outline"
							onClick={() => handleOpenChange(false)}
							disabled={isPending}
						>
							Cancel
						</Button>

						<Button
							type="submit"
							disabled={
								isPending ||
								(emails.length === 0 && !email.trim())
							}
						>
							{isPending ? "Sending..." : "Send invitations"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
