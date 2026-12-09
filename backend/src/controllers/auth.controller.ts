import { registerSchema } from "../schemas/auth.schema.js";
import { registerUser } from "../services/auth.service.js";
import type { Context } from "hono";

export const registerController = async (c: Context) => {
    const body = await c.req.json();

    const validation = registerSchema.safeParse(body);

    if (!validation.success) {
        return c.json(
            {
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Request validation failed",
                    details: validation.error.issues.map((issue) => ({
                        field: issue.path.join("."),
                        message: issue.message,
                    })),
                },
            },
            400,
        );
    }

    const user = await registerUser(validation.data);

    return c.json(
        {
            success: true,
            data: {
                user,
            },
        },
        201,
    );
};