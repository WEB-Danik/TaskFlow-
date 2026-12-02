import {Context} from "hono";

export const errorHandler = (err: Error, c: Context) => {
    console.error("Unhandled application error:", err);
    return c.json({
        success: false,
        error: {
            message: "Internal Server Error",
        }
    },
    500)
}