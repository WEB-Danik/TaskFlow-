import type { Context } from "hono";
import { AppError } from "../errors/app-errors.js";
import {ZodError} from "zod";

export const errorHandler = (err: Error, c: Context) => {
    console.error("Unhandled application error:", err);

    if (err instanceof AppError) {
        return c.json(
            {
                success: false,
                error: {
                    code: err.code,
                    message: err.message,
                },
            },
            err.statusCode,
        );
    }

    if (err instanceof ZodError) {
        return c.json(
            {
                success: false,
                error: {
                    code: "VALIDATION_ERROR",
                    message: "Invalid request data",
                },
            },
            400,
        );
    }

    return c.json(
        {
            success: false,
            error: {
                code: "INTERNAL_SERVER_ERROR",
                message: "Internal Server Error",
            },
        },
        500,
    );
};