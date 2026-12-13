import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/coss/calendar";
import {
	Popover,
	PopoverPopup,
	PopoverTrigger,
} from "@/components/ui/coss/popover";
import { cn } from "@/lib/utils";
import type { DateRange } from "@daypicker/react";
import { format, parseISO } from "date-fns";
import { CalendarDays } from "lucide-react";
import { useRef, useState } from "react";
import { activeFieldClass, fieldButtonClass } from "./option-field";

const emptyLabel = "Pick a date range";

export function DateRangeField({
	startDate,
	dueDate,
	onChange,
}: {
	startDate: string;
	dueDate: string;
	onChange: (startDate: string, dueDate: string) => void;
}) {
	const triggerRef = useRef<HTMLButtonElement>(null);
	const [open, setOpen] = useState(false);
	const [container, setContainer] = useState<HTMLElement | null>(null);
	const [draft, setDraft] = useState<DateRange>();
	const start = startDate ? parseISO(startDate) : undefined;
	const end = dueDate ? parseISO(dueDate) : undefined;
	const hasRange = Boolean(start && end);
	const label =
		start && end
			? `${format(start, start.getFullYear() === end.getFullYear() ? "MMM d" : "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`
			: emptyLabel;
	const selectingEnd = draft?.from && !draft.to;

	function select(day: Date) {
		const first = draft?.from;

		if (!first || draft?.to) {
			setDraft({ from: day });
			return;
		}

		const [from, to] = day < first ? [day, first] : [first, day];
		onChange(format(from, "yyyy-MM-dd"), format(to, "yyyy-MM-dd"));
		setOpen(false);
	}

	return (
		<Popover
			open={open}
			onOpenChange={(nextOpen) => {
				if (nextOpen) {
					setContainer(
						triggerRef.current?.closest<HTMLElement>(
							'[data-slot="dialog-content"]',
						) ?? null,
					);
					setDraft(
						start && end ? { from: start, to: end } : undefined,
					);
				}
				setOpen(nextOpen);
			}}
		>
			<PopoverTrigger
				render={
					<Button
						ref={triggerRef}
						type="button"
						variant="outline"
						size="sm"
						aria-label={hasRange ? `Date range: ${label}` : label}
						title={label}
						className={cn(
							fieldButtonClass,
							hasRange && activeFieldClass,
						)}
					/>
				}
			>
				<CalendarDays className="size-3.5" aria-hidden="true" />
				<span data-field-label className="min-w-0 truncate">
					{label}
				</span>
			</PopoverTrigger>
			<PopoverPopup
				align="start"
				aria-label={emptyLabel}
				className="border-0 shadow-lg before:hidden"
				data-slot="coss-date-popup"
				portalProps={{ container }}
			>
				<Calendar
					mode="range"
					selected={draft}
					defaultMonth={start}
					onSelect={(_range, day) => select(day)}
				/>
				<div className="flex h-7 items-center justify-between gap-2 px-2">
					<span
						role="status"
						className="text-xs text-muted-foreground"
					>
						{selectingEnd
							? "Select an end date"
							: "Select a start date"}
					</span>
					{(hasRange || selectingEnd) && (
						<Button
							type="button"
							variant="ghost"
							size="sm"
							onClick={() => {
								onChange("", "");
								setOpen(false);
							}}
						>
							Clear
						</Button>
					)}
				</div>
			</PopoverPopup>
		</Popover>
	);
}
