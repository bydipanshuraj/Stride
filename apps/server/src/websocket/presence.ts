import { WebSocket } from "ws";
import {
	getPresenceRecipients,
	updateLastSeen,
} from "../services/presence.service";

const connectedUsers = new Map<string, Set<WebSocket>>();

async function notifyPresenceChanged(userId: string) {
	try {
		const teams = await getPresenceRecipients(userId, [
			...connectedUsers.keys(),
		]);
		for (const team of teams) {
			const message = JSON.stringify({
				type: "presence_changed",
				workspaceId: team.project.workspaceId,
				teamId: team.id,
			});

			for (const member of team.project.workspace.members) {
				for (const socket of connectedUsers.get(member.userId) ?? []) {
					if (socket.readyState === WebSocket.OPEN) {
						socket.send(message);
					}
				}
			}
		}
	} catch (error) {
		console.log("Failed to notify presence changed", error);
	}
}

const disconnectedAt = new Map<string, number>();
const offlineGraceMs = 30_000;
const idleMs = 5 * 60_000;
const lastStatus = new Map<string, ReturnType<typeof getPresence>>();
const idleTimers = new Map<string, ReturnType<typeof setTimeout>>();

function syncPresence(userId: string, lastSeenAt: Date | null) {
	const status = getPresence(userId, lastSeenAt);
	const previous = lastStatus.get(userId) ?? "OFFLINE";

	clearTimeout(idleTimers.get(userId));
	idleTimers.delete(userId);

	if (status === "OFFLINE") {
		lastStatus.delete(userId);
	} else {
		lastStatus.set(userId, status);
	}

	if (status === "ACTIVE" && lastSeenAt) {
		const remaining = lastSeenAt.getTime() + idleMs - Date.now();
		idleTimers.set(
			userId,
			setTimeout(
				() => {
					syncPresence(userId, lastSeenAt);
				},
				Math.max(1, remaining),
			),
		);
	}

	if (previous !== status) {
		void notifyPresenceChanged(userId);
	}
}

export function registerPresence(
	ws: WebSocket,
	userId: string,
	lastSeenAt: Date | null,
) {
	disconnectedAt.delete(userId);
	const connections = connectedUsers.get(userId) ?? new Set<WebSocket>();
	connections.add(ws);
	connectedUsers.set(userId, connections);

	ws.on("close", () => {
		connections.delete(ws);

		if (connections.size === 0) {
			connectedUsers.delete(userId);
			const closedAt = Date.now();
			disconnectedAt.set(userId, closedAt);

			setTimeout(() => {
				if (disconnectedAt.get(userId) === closedAt) {
					disconnectedAt.delete(userId);
					syncPresence(userId, null);
				}
			}, offlineGraceMs);
		}
	});

	ws.on("message", async (data, isBinary) => {
		if (isBinary) return;

		let message: unknown;
		try {
			message = JSON.parse(data.toString());
		} catch {
			return;
		}

		if (
			typeof message === "object" &&
			message !== null &&
			"type" in message &&
			message.type === "activity"
		) {
			try {
				const savedAt = await updateLastSeen(userId);

				if (savedAt) {
					syncPresence(userId, savedAt);
				}
			} catch (error) {
				console.log("failed to update last seen", error);
			}
		}
	});

	ws.send(JSON.stringify({ type: "connected", userId }));
	if (connections.size === 1) {
		syncPresence(userId, lastSeenAt);
	}
}

export function getPresence(userId: string, lastSeenAt: Date | null) {
	const now = Date.now();
	const closedAt = disconnectedAt.get(userId);

	const connected =
		connectedUsers.has(userId) ||
		(closedAt !== undefined && now - closedAt < offlineGraceMs);

	if (!connected) return "OFFLINE";
	if (!lastSeenAt) return "IDLE";

	return now - lastSeenAt.getTime() < idleMs ? "ACTIVE" : "IDLE";
}
