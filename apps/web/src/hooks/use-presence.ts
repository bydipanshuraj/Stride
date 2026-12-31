import { BASE_URL } from "@/lib/api";
import { useUser } from "./use-user";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";

export function usePresence() {
	const { data: user } = useUser();

	const queryClient = useQueryClient();

	const userId = user?.id;
	useEffect(() => {
		const apiUrl = BASE_URL;

		if (!userId || !apiUrl) return;

		const url = new URL("/ws", apiUrl);

		url.protocol = url.protocol === "https:" ? "wss:" : "ws:";

		let socket: WebSocket | undefined;
		let reconnectTimer: number | undefined;
		let stopped = false;
		let retryDelay = 1_000;

		function connect() {
			const ws = new WebSocket(url);

			socket = ws;

			ws.onopen = () => {
				retryDelay = 1_000;
			};

			ws.onmessage = (event) => {
				if (typeof event.data !== "string") return;

				let message: unknown;

				try {
					message = JSON.parse(event.data);
				} catch {
					return;
				}

				if (
					!message ||
					typeof message !== "object" ||
					!("type" in message) ||
					message.type !== "presence_changed" ||
					!("workspaceId" in message) ||
					typeof message.workspaceId !== "string" ||
					!("teamId" in message) ||
					typeof message.teamId !== "string"
				)
					return;

				void queryClient.invalidateQueries({
					queryKey: [
						"teams",
						message.workspaceId,
						message.teamId,
						"members",
					],
					exact: true,
				});
			};

			ws.onclose = (event) => {
				if (stopped || event.code === 1000) return;

				reconnectTimer = window.setTimeout(connect, retryDelay);
				retryDelay = Math.min(retryDelay * 2, 30_000);
			};
		}

		let lastSent = 0;

		function handleActivity() {
			if (socket?.readyState !== WebSocket.OPEN) return;
			if (document.visibilityState !== "visible") return;

			const now = Date.now();

			if (now - lastSent < 15_000) return;

			socket.send(JSON.stringify({ type: "activity" }));
			lastSent = now;
		}

		window.addEventListener("pointermove", handleActivity);
		window.addEventListener("pointerdown", handleActivity);
		window.addEventListener("keydown", handleActivity);

		connect();
		return () => {
			stopped = true;
			window.clearTimeout(reconnectTimer);
			socket?.close(1000);

			window.removeEventListener("pointermove", handleActivity);
			window.removeEventListener("pointerdown", handleActivity);
			window.removeEventListener("keydown", handleActivity);
		};
	}, [userId, queryClient]);
}
