import formatRelativeTime from "@/lib/format-date";
import type { TeamMember } from "@/types/teams";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "../ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { formatDate } from "date-fns";

type MemberTableProps = {
	members: TeamMember[];
};

export function MemberTable({ members }: MemberTableProps) {
	if (members.length === 0) {
		return (
			<p className="p-4 text-sm text-muted-foreground">No Members Yet</p>
		);
	}

	return (
		<Table className="[&_th]:h-12 [&_th]:px-4 [&_td]:px-4">
			<TableHeader>
				<TableRow>
					<TableHead>User</TableHead>
					<TableHead>Role</TableHead>
					<TableHead>Joined</TableHead>
					<TableHead>Last seen</TableHead>
				</TableRow>
			</TableHeader>
			<TableBody>
				{members.map(({ user, role, createdAt, presence }) => (
					<TableRow key={user.id}>
						<TableCell>
							<div className="flex items-center gap-3">
								<Avatar>
									{user.imageUrl && (
										<AvatarImage
											src={user.imageUrl}
											alt=""
										/>
									)}
									<AvatarFallback>
										{user.name
											.trim()
											.charAt(0)
											.toUpperCase() || "?"}
									</AvatarFallback>
								</Avatar>
								<div>
									<div className="font-medium">
										{user.name}
									</div>
									<div className="text-xs text-muted-foreground">
										{user.email}
									</div>
								</div>
							</div>
						</TableCell>
						<TableCell>
							{role === "ADMIN" ? "Admin" : "Member"}
						</TableCell>
						<TableCell className="text-muted-foreground">
							<span>
								{formatDate(new Date(createdAt), "dd MMM yyyy")}
							</span>
						</TableCell>
						<TableCell className="text-muted-foreground">
							{presence === "ACTIVE"
								? "Online"
								: user.lastSeenAt
									? formatRelativeTime(user.lastSeenAt)
									: "—"}
						</TableCell>
					</TableRow>
				))}
			</TableBody>
		</Table>
	);
}
