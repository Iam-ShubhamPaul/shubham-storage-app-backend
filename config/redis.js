import { createClient } from "redis";

const redisClient = createClient({
  url: process.env.REDIS_URL || "redis://localhost:6379",
  pingInterval: 60000,
  socket: {
    connectTimeout: 15000,
    keepAlive: 30000,
    reconnectStrategy: (retries) => Math.min(retries * 200, 3000),
  },
});

redisClient.on("error", (err) => {
  console.log("Redis Client Error", err.message || err);
});

await redisClient.connect();

export default redisClient;
