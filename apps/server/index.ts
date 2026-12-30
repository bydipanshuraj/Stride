import app from "./src/app";
import { redisClient } from "./src/config/redis";
import { setupWebSocket } from "./src/websocket/server";

const PORT = Number(process.env.PORT) || 4000;

await redisClient.connect();

const server = app.listen(PORT, () => {
	console.log(`Stride API running on port ${PORT}`);
});

setupWebSocket(server);
