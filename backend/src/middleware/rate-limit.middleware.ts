import { rateLimiter } from "hono-rate-limiter";
import { getConnInfo } from "@hono/node-server/conninfo";

const rateLimitMiddleware = rateLimiter({
    windowMs: 60 * 1000,

    limit: 5,

    keyGenerator: (c) => {
        return getConnInfo(c).remote.address ?? "unknown";
    },

    standardHeaders: "draft-6",

    message: {
        success: false,
        error: {
            message: "Too many requests. Please try again later.",
        },
    },

    statusCode: 429,
});

export default rateLimitMiddleware;