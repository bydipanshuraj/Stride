"use client";

import { EntityIcon } from "@/components/appearance/entity-icon";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import type { Team } from "@/types/teams";
import { Check, ChevronDown, UsersRound } from "lucide-react";
import { useState } from "react";

export function IssueTeamPicker({
	teams,
	selectedTeam,
	onChange,
}: {
	teams: Team[];
	selectedTeam?: Team;
	onChange: (id: string) => void;
}) {
	const [open, setOpen] = useState(false);

	if (!selectedTeam) {
		return (
			<span className="flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground">
				<UsersRound className="size-4 shrink-0" aria-hidden="true" />
				<span className="truncate">Team</span>
			</span>
		);
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="ghost"
					size="sm"
					className="h-7 max-w-full min-w-0 gap-1.5 px-1.5 text-sm text-muted-foreground"
					aria-label={`Switch team: ${selectedTeam.name}`}
					title={selectedTeam.name}
				>
					<EntityIcon
						icon={selectedTeam.icon ?? "RiTeamLine"}
						color={selectedTeam.color}
						className="size-4"
					/>
					<span className="min-w-0 truncate">
						{selectedTeam.name}
					</span>
					<ChevronDown className="size-3" aria-hidden="true" />
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				aria-label="Teams in this project"
				className="z-60 max-h-(--radix-popover-content-available-height) gap-0.5 overflow-y-auto p-1"
			>
				{teams.map((team) => (
					<Button
						key={team.id}
						type="button"
						variant="ghost"
						className="justify-start aria-pressed:bg-popover-accent"
						aria-pressed={team.id === selectedTeam.id}
						onClick={() => {
							onChange(team.id);
							setOpen(false);
						}}
					>
						<EntityIcon
							icon={team.icon ?? "RiTeamLine"}
							color={team.color}
							className="size-4"
						/>
						<span className="min-w-0 truncate">{team.name}</span>
						{team.id === selectedTeam.id && (
							<Check className="ml-auto" aria-hidden="true" />
						)}
					</Button>
				))}
			</PopoverContent>
		</Popover>
	);
}
