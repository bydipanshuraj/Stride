import type { WebSocket } from "ws";
import { updateLastSeen } from "../services/presence.service";

const connectedUsers = new Map<string, Set<WebSocket>>();

export function registerPresence(ws: WebSocket, userId: string) {
	const connections = connectedUsers.get(userId) ?? new Set<WebSocket>();
	connections.add(ws);
	connectedUsers.set(userId, connections);

	ws.on("close", () => {
		connections.delete(ws);

		if (connections.size === 0) {
			connectedUsers.delete(userId);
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
				await updateLastSeen(userId);
			} catch (error) {
				console.log("failed to update last seen", error);
			}
		}
	});

	ws.send(JSON.stringify({ type: "connected", userId }));
}
