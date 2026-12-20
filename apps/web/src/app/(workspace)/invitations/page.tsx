"use client";

import { Suspense } from "react";
import { cn } from "cn";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { RiMailLine } from "react-icons/ri";

const views = [
	{ value: "pending", label: "Pending" },
	{ value: "history", label: "History" },
] as const;

function InvitationTabs() {
	const searchParams = useSearchParams();

	const selectedView = searchParams.get("view");

	const view =
		selectedView === "pending" || selectedView === "history"
			? selectedView
			: "pending";

	return (
		<div className="flex items-center gap-2 px-1">
			{views.map(({ value, label }) => (
				<Link
					key={value}
					href={`?view=${value}`}
					scroll={false}
					aria-current={view === value ? "page" : undefined}
					className={cn(
						"inline-flex h-7  items-center rounded-lg px-3 text-sm bg-accent text-muted-foreground hover:bg-popover-accent hover:text-foreground",
						view === value && "bg-input text-foreground",
					)}
				>
					{label}
				</Link>
			))}
		</div>
	);
}

export default function InvitationsPage() {
	return (
		<div className="flex h-full flex-col">
			<header className="flex h-14 shrink-0 items-center border-b border-border px-6 gap-2 mb-2">
				<RiMailLine className="text-muted-foreground" />
				<h1 className="text-sm font-medium truncate min-w-0">
					Invitations
				</h1>
			</header>
			<Suspense fallback={null}>
				<InvitationTabs />
			</Suspense>

			<div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
				<div className="mx-auto w-full max-w-3xl space-y-3">
					{/* Invitation list */}
				</div>
			</div>
		</div>
	);
}
