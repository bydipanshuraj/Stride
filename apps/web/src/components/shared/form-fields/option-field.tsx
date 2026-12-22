

import { Button } from "@/components/ui/button";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { Check, type LucideIcon } from "lucide-react";
import type { IconType } from "react-icons";
import { useState, type ReactNode } from "react";

export const fieldButtonClass =
	"h-7 w-auto min-w-0 shrink rounded-xl border-0 bg-dialog px-2 hover:bg-card max-sm:w-8 max-sm:justify-center max-sm:px-0 max-sm:[&>[data-field-label]]:hidden";
export const activeFieldClass = "bg-primary/8 text-primary hover:bg-primary/15";

export type FieldOption = {
	label: string;
	Icon?: LucideIcon | IconType;
	buttonClassName?: string;
};

export function OptionField<T extends string>({
	label,
	options,
	value,
	onChange,
	renderIcon,
}: {
	label: string;
	options: Record<T, FieldOption>;
	value: T;
	onChange: (value: T) => void;
	renderIcon?: (value: T, className: string) => ReactNode;
}) {
	const [open, setOpen] = useState(false);
	const selected = options[value];
	const SelectedIcon = selected?.Icon;

	return (
		<Popover open={open} onOpenChange={setOpen}>
			<PopoverTrigger asChild>
				<Button
					type="button"
					variant="outline"
					size="sm"
					aria-label={`${label}: ${selected?.label ?? label}`}
					title={`${label}: ${selected?.label ?? label}`}
					className={cn(fieldButtonClass, selected?.buttonClassName)}
				>
					{renderIcon?.(value, "size-3.5") ??
						(SelectedIcon && (
							<SelectedIcon
								className="size-3.5"
								aria-hidden="true"
							/>
						))}
					<span data-field-label className="min-w-0 truncate">
						{selected?.label ?? label}
					</span>
				</Button>
			</PopoverTrigger>
			<PopoverContent
				align="start"
				aria-label={label}
				className="z-60 w-52 max-h-(--radix-popover-content-available-height) gap-0.5 overflow-y-auto p-1"
			>
				{(Object.keys(options) as T[]).map((key) => {
					const { label: optionLabel, Icon } = options[key];
					return (
						<Button
							key={key}
							type="button"
							variant="ghost"
							aria-pressed={key === value}
							className="justify-start aria-pressed:bg-popover-accent"
							onClick={() => {
								onChange(key);
								setOpen(false);
							}}
						>
							{renderIcon?.(key, "size-4") ??
								(Icon && <Icon aria-hidden="true" />)}
							<span className="min-w-0 truncate">
								{optionLabel}
							</span>
							{key === value && (
								<Check className="ml-auto" aria-hidden="true" />
							)}
						</Button>
					);
				})}
			</PopoverContent>
		</Popover>
	);
}
