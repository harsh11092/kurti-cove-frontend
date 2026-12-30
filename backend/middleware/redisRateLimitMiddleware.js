
const { getRedisClient } = require("../config/redis");
const crypto = require("crypto");

const createRedisRateLimiter = ({
  windowSeconds = 15 * 60,
  maxRequests = 5,
  message = "Too many requests. Please try again later.",
  keyPrefix = "rate-limit",
} = {}) => {
  return async (req, res, next) => {
    try {
      const redis = getRedisClient();

      // Allow requests if Redis is temporarily unavailable.
      if (!redis || redis.status !== "ready") {
        return next();
      }

      const ip = req.ip || req.socket?.remoteAddress || "unknown";

      const hashedIP = crypto
        .createHash("sha256")
        .update(ip)
        .digest("hex");

      const key = `${keyPrefix}:${hashedIP}`;

      const result = await redis.eval(
        `
          local count = redis.call("INCR", KEYS[1])

          if count == 1 then
            redis.call("EXPIRE", KEYS[1], ARGV[1])
          end

          local ttl = redis.call("TTL", KEYS[1])

          return { count, ttl }
        `,
        1,
        key,
        windowSeconds
      );

      const requestCount = Number(result[0]);
      const remainingTime = Math.max(Number(result[1]), 1);

      res.setHeader(
        "X-RateLimit-Limit",
        String(maxRequests)
      );

      res.setHeader(
        "X-RateLimit-Remaining",
        String(Math.max(0, maxRequests - requestCount))
      );

      if (requestCount > maxRequests) {
        res.setHeader("Retry-After", String(remainingTime));

        return res.status(429).json({
          success: false,
          message,
        });
      }

      next();
    } catch (error) {
      console.error("Redis Rate Limiter Error:", error.message);

      // Do not block authentication if Redis has a temporary issue.
      next();
    }
  };
};

module.exports = createRedisRateLimiter;
