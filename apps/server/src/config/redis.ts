import { createClient } from "redis";
import "dotenv/config";




export const redisClient = createClient({
	url: process.env.REDIS_URL,

});

redisClient.on("error", (error) => {
	console.log("Redis error", error)
})
