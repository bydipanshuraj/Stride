import app, { frontendUrl, sessionMiddleware } from "./src/app";
import passport from "./src/config/auth.config";
import { redisClient } from "./src/config/redis";
import express, { type Request, type Response } from "express";
import { ServerResponse } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";

const PORT = Number(process.env.PORT) || 4000;

await redisClient.connect();

const socketAuth = express();

socketAuth.use(sessionMiddleware, passport.initialize(), passport.session());

const server = app.listen(PORT, () => {
	console.log(`Stride API running on port ${PORT}`);
});

const connectedUsers = new Map<string, Set<WebSocket>>();
const aliveConnections = new WeakMap<WebSocket, boolean>();

const wss = new WebSocketServer({ noServer: true });

server.on("upgrade", (req, socket, head) => {
	socket.on("error", () => socket.destroy());

	if (
		req.url !== "/ws" ||
		req.headers.origin !== new URL(frontendUrl).origin
	) {
		socket.end("HTTP/1.1 403 Forbidden\r\nConnection: close\r\n\r\n");
		return;
	}

	const request = req as Request;
	const response = new ServerResponse(req) as Response;

	const authTimeout = setTimeout(() => {
		socket.destroy();
	}, 5000);

	socketAuth(request, response, (error?: unknown) => {
		clearTimeout(authTimeout);
		if (socket.destroyed) return;

		const user = request.user;

		if (error || !user) {
			socket.end(
				"HTTP/1.1 401 Unauthorized\r\nConnection: close\r\n\r\n",
			);
			return;
		}

		wss.handleUpgrade(req, socket, head, (ws) => {
			ws.on("error", console.error);

			ws.on("message", (data, isBinary) => {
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
					console.log("Activity received", user.id);
				}
			});

			aliveConnections.set(ws, true);
			ws.on("pong", () => aliveConnections.set(ws, true));

			const connections =
				connectedUsers.get(user.id) ?? new Set<WebSocket>();
			connections.add(ws);
			connectedUsers.set(user.id, connections);

			ws.on("close", () => {
				connections.delete(ws);

				if (connections.size === 0) {
					connectedUsers.delete(user.id);
				}
			});
			ws.send(JSON.stringify({ type: "connected", userId: user.id }));
		});
	});
});
const heartbeatInterval = setInterval(() => {
	for (const ws of wss.clients) {
		if (aliveConnections.get(ws) === false) {
			ws.terminate();
			continue;
		}

		aliveConnections.set(ws, false);
		ws.ping();
	}
}, 15_000);

wss.on("close", () => clearInterval(heartbeatInterval));
