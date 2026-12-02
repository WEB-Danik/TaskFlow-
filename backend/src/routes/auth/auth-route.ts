import { Hono } from "hono";
import authMiddleware from "../../middleware/auth.middleware.js";
import {signToken} from "../../shared/lib/jwt.js";

export const authRouter = new Hono();

authRouter.get("/test-token", async (c) => {
    const token = await signToken("test-user-123");

    return c.json({
        success: true,
        token,
    });
});

authRouter.get("/user-info", authMiddleware, (c) => {
    const userId = c.get("userId");

    return c.json({
        success: true,
        userId,
    });
});