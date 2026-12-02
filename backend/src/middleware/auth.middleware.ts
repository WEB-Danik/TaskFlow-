
import { createMiddleware } from "hono/factory";
import { verifyToken } from "../shared/lib/jwt.js";

const authMiddleware = createMiddleware<{
    Variables: {
        userId: string;
    };
}>(async (c, next) => {

    const authHeader = c.req.header("Authorization");

    if (!authHeader) {
        return c.json(
            {
                success: false,
                error: { message: "Authorization header is missing" },
            },
            401,
        );
    }

    const [scheme, token] = authHeader.split(" ");

    if (scheme !== "Bearer" || !token) {
        return c.json(
            {
                success: false,
                error: { message: "Invalid authorization format" },
            },
            401,
        );
    }

    let payload;

    try {
        payload = await verifyToken(token);
    } catch {
        return c.json(
            {
                success: false,
                error: { message: "Invalid or expired token" },
            },
            401,
        );
    }

    if (typeof payload.userId !== "string") {
        return c.json(
            {
                success: false,
                error: { message: "Invalid token payload" },
            },
            401,
        );
    }

    c.set("userId", payload.userId);
    
    await next();
});

export default authMiddleware;
