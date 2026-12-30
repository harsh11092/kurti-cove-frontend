
const Redis = require("ioredis");

let redis = null;

const connectRedis = async () => {
  if (!process.env.REDIS_URL) {
    console.warn(
      "Redis URL not configured. Redis features are disabled."
    );
    return false;
  }

  try {
    redis = new Redis(process.env.REDIS_URL, {
      lazyConnect: true,
      connectTimeout: 5000,
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,

      retryStrategy(times) {
        if (times > 3) {
          return null;
        }

        return Math.min(times * 500, 2000);
      },
    });

    redis.on("connect", () => {
      console.log("Redis connecting...");
    });

    redis.on("ready", () => {
      console.log("Redis Connected Successfully!");
    });

    redis.on("error", (error) => {
      console.error("Redis Error:", error.message);
    });

    redis.on("close", () => {
      console.warn("Redis connection closed.");
    });

    await redis.connect();

    return true;
  } catch (error) {
    console.error(
      "Redis connection unavailable:",
      error.message
    );

    return false;
  }
};

const getRedisClient = () => redis;

module.exports = {
  connectRedis,
  getRedisClient,
};
