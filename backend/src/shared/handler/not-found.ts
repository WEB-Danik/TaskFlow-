import type { Context } from "hono";

export const notFoundHandler = (c: Context) => {
    return c.json(
        {
            success: false,
            error: {
                message: "Route not found",
            },
        },
        404,
    );
};