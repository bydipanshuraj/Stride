"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, UserRound, UsersRound } from "lucide-react";
import { useState } from "react";
import {
	activeFieldClass,
	compactFieldClass,
	fieldButtonClass,
} from "./option-field";

type Person = {
	id: string;
	name: string;
	email?: string | null;
	imageUrl?: string | null;
};
type PersonFieldProps = {
	label: string;
	people: Person[];
	message?: string | null;
	compact?: boolean;
} & (
	| {
			multiple?: false;
			value: string;
			onChange: (value: string) => void;
			emptyLabel: string;
	  }
	| {
			multiple: true;
			value: string[];
			onChange: (value: string[]) => void;
			limit?: number;
	  }
);

function PersonAvatar({
	person,
	compact,
}: {
	person: Person;
	compact?: boolean;
}) {
	const initials =
		person.name
			.trim()
			.split(/\s+/)
			.slice(0, 2)
			.map((word) => word.charAt(0).toUpperCase())
			.join("") || "?";
	return (
		<Avatar size={compact ? "xs" : "sm"} aria-hidden="true">
			{person.imageUrl && <AvatarImage src={person.imageUrl} alt="" />}
			<AvatarFallback>{initials}</AvatarFallback>
		</Avatar>
	);
}

export function PersonField(props: PersonFieldProps) {
	const { label, people, message, compact } = props;
	const [open, setOpen] = useState(false);
	const ids = props.multiple ? props.value : [props.value];
	const selectedPeople = people.filter(({ id }) => ids.includes(id));
	const first = selectedPeople[0];
	const selectionText = selectedPeople.map(({ name }) => name).join(", ");
	const PlaceholderIcon = props.multiple ? UsersRound : UserRound;

	function select(id: string) {
		if (props.multiple) {
			props.onChange(
				ids.includes(id)
					? ids.filter((current) => current !== id)
					: [...ids, id],
			);
		} else {
			props.onChange(id);
			setOpen(false);
		}
	}

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-label={
						selectionText ? `${label}: ${selectionText}` : label
					}
					title={selectionText || label}
					className={cn(
						fieldButtonClass,
						compact && compactFieldClass,
						"w-28",
						first && activeFieldClass,
					)}
				>
					{first ? (
						<PersonAvatar person={first} compact />
					) : (
						<PlaceholderIcon
							className="size-3.5"
							aria-hidden="true"
						/>
					)}
					<span
						data-field-label
						className="min-w-0 line-clamp-2 whitespace-normal wrap-anywhere text-left text-[10px] leading-3"
					>
						{first?.name ?? label}
					</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				aria-label={label}
				className="z-60 max-h-(--radix-popover-content-available-height) max-w-[calc(100vw-2rem)] gap-0.5 overflow-y-auto p-1"
			>
				{message && (
					<p className="px-2 py-1 text-xs text-muted-foreground">
						{message}
					</p>
				)}
				{!props.multiple && (
					<Button
						type="button"
						variant="ghost"
						aria-pressed={!props.value}
						className="justify-start"
						onClick={() => select("")}
					>
						{props.emptyLabel}
					</Button>
				)}
				{people.map((person) => {
					const checked = ids.includes(person.id);
					return (
						<Button
							key={person.id}
							type="button"
							variant="ghost"
							aria-pressed={checked}
							disabled={
								props.multiple &&
								props.limit !== undefined &&
								ids.length >= props.limit &&
								!checked
							}
							className="h-auto min-h-8 justify-start px-2 py-1.5 aria-pressed:bg-popover-accent"
							onClick={() => select(person.id)}
						>
							<PersonAvatar person={person} />
							<span className="min-w-0 text-left">
								<span className="block truncate">
									{person.name}
								</span>
								{person.email && (
									<span className="block truncate text-xs text-muted-foreground">
										{person.email}
									</span>
								)}
							</span>
							{checked && (
								<Check className="ml-auto" aria-hidden="true" />
							)}
						</Button>
					);
				})}
			</PopoverContent>
		</Popover>
	);
}
