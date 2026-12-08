"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { CalendarDays } from "lucide-react";
import { useRef } from "react";
import {
	activeFieldClass,
	compactFieldClass,
	fieldButtonClass,
} from "./option-field";

export function DateField({
	label,
	compact,
	value,
	min,
	max,
	onChange,
}: {
	label: string;
	compact?: boolean;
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
		<Popover>
			<div className={cn("relative min-w-0", compact && "max-sm:w-8")}>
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
				<PopoverTrigger asChild>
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
							compact && compactFieldClass,
							"w-full",
							value && activeFieldClass,
						)}
					>
						<CalendarDays className="size-3.5" aria-hidden="true" />
						<span data-field-label className="min-w-0 truncate">
							{formatted || label}
						</span>
					</Button>
				</PopoverTrigger>
			</div>
			<PopoverContent
				align="start"
				sideOffset={6}
				aria-label={label}
				className="z-60 w-auto flex-row items-center"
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
			</PopoverContent>
		</Popover>
	);
}
