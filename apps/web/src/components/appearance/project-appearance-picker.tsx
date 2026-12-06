import { useQuery } from "@tanstack/react-query";
import { Popover } from "radix-ui";
import { useId, useState, type KeyboardEvent } from "react";
import { EntityIcon } from "@/components/appearance/entity-icon";
import { Input } from "@/components/ui/input";

const colors = [
	"#9B72F2",
	"#7C6CF2",
	"#60A5FA",
	"#38BDF8",
	"#3DD68C",
	"#F5A524",
	"#F97316",
	"#E5484D",
	"#EC4899",
	"#98989F",
];

const columns = 8;
const rowHeight = 36;
const viewportHeight = 208;

type CatalogEntry = [symbol: string, label: string];

type ProjectAppearance = {
	icon: string;
	color: string;
	kind: "icon" | "emoji";
};

type ProjectAppearancePickerProps = {
	value: ProjectAppearance;
	onChange: (value: ProjectAppearance) => void;
};

function iconLabel(icon: string) {
	return icon.slice(2).replace(/([a-z0-9])([A-Z])/g, "$1 $2");
}

function AppearanceGrid({
	entries,
	kind,
	value,
	onChange,
}: ProjectAppearancePickerProps & {
	entries: CatalogEntry[];
	kind: ProjectAppearance["kind"];
}) {
	const gridId = useId();
	const [scrollTop, setScrollTop] = useState(0);
	const [activeIndex, setActiveIndex] = useState(0);
	const overscan = kind === "icon" ? 5 : 2;
	const firstVisibleRow = Math.floor(scrollTop / rowHeight);
	const firstRow = Math.max(0, firstVisibleRow - overscan);
	const lastRow = Math.min(
		Math.ceil(entries.length / columns),
		Math.ceil((scrollTop + viewportHeight) / rowHeight) + overscan,
	);
	const firstIndex = firstRow * columns;
	const lastIndex = lastRow * columns;

	function select(symbol: string) {
		onChange({ ...value, icon: symbol, kind });
	}

	function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
		const scroller = event.currentTarget;
		const firstVisibleIndex = firstVisibleRow * columns;
		const lastVisibleIndex = Math.min(
			entries.length - 1,
			Math.ceil((scrollTop + scroller.clientHeight) / rowHeight) *
				columns -
				1,
		);
		const currentIndex = Math.min(
			lastVisibleIndex,
			Math.max(firstVisibleIndex, activeIndex),
		);

		let nextIndex: number;
		switch (event.key) {
			case "ArrowRight":
				nextIndex = currentIndex + 1;
				break;
			case "ArrowLeft":
				nextIndex = currentIndex - 1;
				break;
			case "ArrowDown":
				nextIndex = currentIndex + columns;
				break;
			case "ArrowUp":
				nextIndex = currentIndex - columns;
				break;
			case "Home":
				nextIndex = 0;
				break;
			case "End":
				nextIndex = entries.length - 1;
				break;
			case "Enter":
			case " ": {
				event.preventDefault();
				const entry = entries[currentIndex];
				if (entry) select(entry[0]);
				return;
			}
			default:
				return;
		}

		event.preventDefault();
		nextIndex = Math.min(entries.length - 1, Math.max(0, nextIndex));
		setActiveIndex(nextIndex);
		const rowTop = Math.floor(nextIndex / columns) * rowHeight;
		if (rowTop < scroller.scrollTop) {
			scroller.scrollTop = rowTop;
		} else if (
			rowTop + rowHeight >
			scroller.scrollTop + scroller.clientHeight
		) {
			scroller.scrollTop = rowTop + rowHeight - scroller.clientHeight;
		}
		setScrollTop(scroller.scrollTop);
	}

	return (
		<div
			role="listbox"
			tabIndex={0}
			aria-label={kind === "icon" ? "Project icons" : "Project emoji"}
			aria-activedescendant={
				activeIndex >= firstIndex && activeIndex < lastIndex
					? `${gridId}-${activeIndex}`
					: undefined
			}
			className="overflow-y-auto overscroll-contain rounded-md outline-none focus-visible:ring-1 focus-visible:ring-ring"
			style={{ maxHeight: viewportHeight }}
			onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
			onKeyDown={handleKeyDown}
		>
			<div
				className="relative"
				style={{
					height: Math.ceil(entries.length / columns) * rowHeight,
				}}
			>
				<div
					className="absolute inset-x-0 grid grid-cols-8 px-1"
					style={{
						top: firstRow * rowHeight,
						gridAutoRows: rowHeight,
					}}
				>
					{entries
						.slice(firstIndex, lastIndex)
						.map(([symbol, label], offset) => {
							const index = firstIndex + offset;
							return (
								<button
									key={symbol}
									id={`${gridId}-${index}`}
									type="button"
									role="option"
									tabIndex={-1}
									title={label}
									aria-label={label}
									aria-posinset={index + 1}
									aria-setsize={entries.length}
									aria-selected={
										value.kind === kind &&
										value.icon === symbol
									}
									data-active={activeIndex === index}
									className="m-0.5 flex min-w-0 items-center justify-center rounded-md text-base hover:bg-accent aria-selected:bg-accent aria-selected:ring-1 aria-selected:ring-ring [[role=listbox]:focus-visible_&]:data-[active=true]:bg-accent"
									onMouseDown={(event) =>
										event.preventDefault()
									}
									onClick={() => {
										setActiveIndex(index);
										select(symbol);
									}}
								>
									{kind === "icon" ? (
										<svg
											aria-hidden="true"
											className="size-5 shrink-0"
											fill="currentColor"
											style={{ color: value.color }}
										>
											<use
												href={`/icons/remix/sprite.svg#${symbol}`}
											/>
										</svg>
									) : (
										symbol
									)}
								</button>
							);
						})}
				</div>
			</div>
		</div>
	);
}

export function ProjectAppearancePicker({
	value,
	onChange,
}: ProjectAppearancePickerProps) {
	const [open, setOpen] = useState(false);
	const [tab, setTab] = useState<"icon" | "emoji">("icon");
	const [iconSearch, setIconSearch] = useState("");
	const [emojiSearch, setEmojiSearch] = useState("");

	const {
		data: icons = [],
		isPending,
		isError,
	} = useQuery({
		queryKey: ["remix-icon-catalog"],
		enabled: open && tab === "icon",
		staleTime: Infinity,
		queryFn: async (): Promise<CatalogEntry[]> => {
			const response = await fetch("/icons/remix/index.json");
			if (!response.ok) throw new Error("Could not load icons");
			const names: string[] = await response.json();
			return names.map((icon) => [icon, iconLabel(icon)]);
		},
	});

	const emojiCatalog = useQuery({
		queryKey: ["project-emoji-catalog"],
		enabled: open && tab === "emoji",
		staleTime: Infinity,
		queryFn: async (): Promise<{ entries: CatalogEntry[] }> => {
			const response = await fetch("/icons/emoji-17.json");
			if (!response.ok) throw new Error("Could not load emoji");
			return response.json();
		},
	});

	const isIconTab = tab === "icon";
	const search = isIconTab ? iconSearch : emojiSearch;
	const query = search.trim().toLowerCase();
	const catalogPending = isIconTab ? isPending : emojiCatalog.isPending;
	const catalogError = isIconTab ? isError : emojiCatalog.isError;
	const entries = isIconTab ? icons : (emojiCatalog.data?.entries ?? []);
	const filteredEntries = entries.filter(
		([symbol, label]) =>
			label.toLowerCase().includes(query) || symbol.includes(query),
	);

	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Popover.Trigger asChild>
				<button
					type="button"
					aria-label="Choose project icon, emoji, and color"
					className="inline-flex size-10 items-center justify-center rounded-lg border border-border bg-card hover:bg-accent data-[state=open]:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
				>
					{value.kind === "emoji" ? (
						<span className="text-xl">{value.icon}</span>
					) : (
						<EntityIcon icon={value.icon} color={value.color} />
					)}
				</button>
			</Popover.Trigger>

			<Popover.Portal>
				<Popover.Content
					align="start"
					sideOffset={8}
					aria-label="Project appearance"
					className="z-[60] grid w-[min(20rem,calc(100vw-2rem))] gap-2.5 rounded-xl border border-border bg-popover p-3 text-popover-foreground shadow-lg"
				>
					<div className="flex gap-1 border-b border-border pb-2">
						<button
							type="button"
							aria-pressed={tab === "icon"}
							onClick={() => setTab("icon")}
							className="rounded px-2 py-1 text-sm hover:bg-accent aria-pressed:bg-accent"
						>
							Icons
						</button>
						<button
							type="button"
							aria-pressed={tab === "emoji"}
							onClick={() => setTab("emoji")}
							className="rounded px-2 py-1 text-sm hover:bg-accent aria-pressed:bg-accent"
						>
							Emoji
						</button>
					</div>

					{isIconTab && (
						<div
							className="flex flex-wrap items-center gap-2 border-b border-border pb-2"
							role="group"
							aria-label="Project color"
						>
							{colors.map((color) => (
								<button
									key={color}
									type="button"
									aria-label={`Color ${color}`}
									aria-pressed={color === value.color}
									className="size-4 rounded-full aria-pressed:ring-2 aria-pressed:ring-foreground aria-pressed:ring-offset-2 aria-pressed:ring-offset-popover"
									style={{ backgroundColor: color }}
									onClick={() =>
										onChange({ ...value, color })
									}
								/>
							))}
							<input
								type="color"
								aria-label="Custom project color"
								className="size-5 cursor-pointer bg-transparent"
								value={value.color}
								onChange={(event) =>
									onChange({
										...value,
										color: event.target.value,
									})
								}
							/>
						</div>
					)}

					<Input
						aria-label={isIconTab ? "Search icons" : "Search emoji"}
						className="h-8 bg-background"
						placeholder={
							isIconTab ? "Search icons…" : "Search emoji…"
						}
						value={search}
						onChange={(event) =>
							(isIconTab ? setIconSearch : setEmojiSearch)(
								event.target.value,
							)
						}
					/>

					{catalogPending && <p className="text-sm">Loading…</p>}
					{catalogError && (
						<p className="text-sm">Couldn’t load this catalog.</p>
					)}
					{!catalogPending &&
						!catalogError &&
						filteredEntries.length === 0 && (
							<p className="text-sm">No matches.</p>
						)}
					{filteredEntries.length > 0 && (
						<AppearanceGrid
							key={`${tab}:${query}`}
							entries={filteredEntries}
							kind={tab}
							value={value}
							onChange={onChange}
						/>
					)}
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	);
}
