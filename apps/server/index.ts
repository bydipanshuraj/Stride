import app from "./src/app";
const PORT = Number(process.env.PORT) || 4000;
import { redisClient } from "./src/config/redis";

await redisClient.connect();
app.listen(PORT, () => {
	console.log(`Stride API running on port ${PORT}`);
});
