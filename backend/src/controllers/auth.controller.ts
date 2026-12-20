import {loginSchema, registerSchema} from "../schemas/auth.schema.js";
import {getCurrentUser, loginUser, logoutUser, refreshSession, registerUser} from "../services/auth.service.js";
import type {Context} from "hono";
import {deleteCookie, getCookie, setCookie} from "hono/cookie";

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

export const loginController = async (c: Context) => {
    const body = await c.req.json();

    const validation = loginSchema.safeParse(body);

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

    const result = await loginUser(validation.data);

    setCookie(c,'refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: 'Lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 // 7 days
    });

    return c.json(
        {
            success: true,
            data: {
                user: result.user,
                accessToken: result.accessToken
            },
        },
        200,
    );
};

export const refreshController = async (c: Context) => {
    const refreshToken = getCookie(c, 'refreshToken');

    if (!refreshToken) {
        return c.json({
            success: false,
            error: {
                code: "UNAUTHORIZED",
                message: "Refresh token is missing",
            }
        }, 401)
    }

    const result = await refreshSession(refreshToken);

    setCookie(c,'refreshToken', result.refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: 'Lax',
        path: '/',
        maxAge: 7 * 24 * 60 * 60 // 7 days
    });

    return c.json(
        {
            success: true,
            data: {
                accessToken: result.accessToken
            },
        },
        200,
    );
}
export const logoutController = async (c: Context) => {
    const refreshToken = getCookie(c, "refreshToken");

    if (refreshToken) {
        await logoutUser(refreshToken);
    }

    deleteCookie(c, "refreshToken");

    return c.json(
        {
            success: true,
            message: "Logged out successfully",
        },
        200,
    );
};
export const meController = async (c: Context) => {
    const userId = c.get("userId");

    const user = await getCurrentUser(userId);

    return c.json(
        {
            success: true,
            data: {
                user,
            },
        },
        200,
    );
};