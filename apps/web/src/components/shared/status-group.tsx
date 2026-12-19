import { cn } from "cn";
import { type ReactNode, useState } from "react";
import { Button } from "../ui/button";
import { RiAddFill, RiArrowDownSFill } from "react-icons/ri";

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
	onCreateIssue?: () => void;
};

export function StatusGroup({
	title,
	count,
	tone = "default",
	icon,
	children,
	onCreateIssue,
}: StatusGroupProps) {
	const [statusDropdown, setStatusDropdown] = useState(true);

	return (
		<section>
			<h2
				className={cn(
					"mt-2 mb-1 flex h-10 items-center gap-2 rounded-xl bg-card pl-2 text-sm font-medium justify-between",
					headingColors[tone],
				)}
			>
				<div className="flex items-center gap-2">
					<Button
						type="button"
						size="icon-sm"
						aria-label="Status options"
						aria-expanded={statusDropdown}
						variant="ghost"
						className="hover:bg-transparent"
						onClick={() => setStatusDropdown((prev) => !prev)}
					>
						<RiArrowDownSFill
							className="size-4"
							aria-hidden="true"
						/>
					</Button>
					{icon}
					{title}
					<span className="text-xs text-muted-foreground">
						{count}
					</span>
				</div>

				{onCreateIssue && (
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						className="mr-2 text-muted-foreground"
						aria-label={`Create issue in ${title}`}
						onClick={onCreateIssue}
					>
						<RiAddFill className="size-4" aria-hidden="true" />
					</Button>
				)}
			</h2>

			{statusDropdown && <div>{children}</div>}
		</section>
	);
}
