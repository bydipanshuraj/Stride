import express, { type Request, type Response } from "express";
import { ServerResponse, type Server } from "node:http";
import { WebSocketServer, type WebSocket } from "ws";
import { frontendUrl, sessionMiddleware } from "../app";
import passport from "../config/auth.config";
import { registerPresence } from "./presence";

export function setupWebSocket(server: Server) {
	const socketAuth = express();
	socketAuth.use(
		sessionMiddleware,
		passport.initialize(),
		passport.session(),
	);

	const aliveConnections = new WeakMap<WebSocket, boolean>();
	const wss = new WebSocketServer({ noServer: true });
	const allowedOrigin = new URL(frontendUrl).origin;

	server.on("upgrade", (req, socket, head) => {
		socket.on("error", () => socket.destroy());

		if (req.url !== "/ws" || req.headers.origin !== allowedOrigin) {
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

				aliveConnections.set(ws, true);
				ws.on("pong", () => aliveConnections.set(ws, true));

				registerPresence(ws, user.id, user.lastSeenAt);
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

	server.once("close", () => wss.close());
	wss.on("close", () => clearInterval(heartbeatInterval));
}
