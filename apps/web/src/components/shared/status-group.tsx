"use client";
import { cn } from "cn";
import { ReactNode, useState } from "react";
import { Button } from "../ui/button";
import { RiArrowDownSFill } from "react-icons/ri";

const headingColors = {
	default: "",
	planned: "dark:bg-[#1B1B1C]",
	active: "dark:bg-[#1A1A1A]",
	completed: "dark:bg-[#1A1B1F]",
};

export type StatusGroupTone = keyof typeof headingColors;

type StatusGroupProps = {
	title: string;
	count: number;
	tone?: StatusGroupTone;
	icon?: ReactNode;
	children: ReactNode;
};

export function StatusGroup({
	title,
	count,
	tone = "default",
	icon,
	children,
}: StatusGroupProps) {
	const [statusDropdown, setStatusDropdown] = useState(true);
	return (
		<section>
			<h2
				className={cn(
					"mt-2 mb-1 flex h-10 items-center gap-2 rounded-xl bg-card pl-2 text-sm font-medium",
					headingColors[tone],
				)}
			>
				<Button
					type="button"
					size="icon-sm"
					aria-label="Status options"
					aria-expanded={statusDropdown}
					variant="ghost"
					className="hover:bg-transparent"
					onClick={() => setStatusDropdown((prev) => !prev)}

				>
					<RiArrowDownSFill className="size-4" aria-hidden="true" />
				</Button>
				{icon}
				{title}
				<span className="text-xs text-muted-foreground">{count}</span>
			</h2>

			{statusDropdown &&
				(

				<div>
					{children}
				</div>
				)

			}
		</section>
	);
}
