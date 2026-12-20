import {prisma} from "../shared/lib/prisma.js";
import {AppError} from "../shared/errors/app-errors.js";
import type {LoginInput, RegisterInput} from "../schemas/auth.schema.js";
import * as argon2 from "argon2";
import {signAccessToken} from "../shared/lib/jwt.js";
import {generateRefreshToken, hashRefreshToken} from "../shared/lib/refresh-token.js";


export const registerUser = async (input: RegisterInput) => {
    const existingUser = await prisma.user.findUnique({
        where: {
            email: input.email,
        },
        select: {
            id: true,
        },
    });

    if (existingUser) {
        throw new AppError(
            409,
            "EMAIL_ALREADY_EXISTS",
            "An account with this email already exists",
        );
    }

    const passwordHash = await argon2.hash(input.password, {
        type: argon2.argon2id,
    });

    let user;

    try {
        user = await prisma.user.create({
            data: {
                name: input.name,
                email: input.email,
                passwordHash,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
            },
        });
    } catch (error) {
        if (
            error instanceof Error &&
            "code" in error &&
            error.code === "P2002"
        ) {
            throw new AppError(
                409,
                "EMAIL_ALREADY_EXISTS",
                "An account with this email already exists",
            );
        }

        throw error;
    }

    return user;
};

export const loginUser = async (input: LoginInput) => {
    const user = await prisma.user.findUnique({
        where: {
            email: input.email,
        }
    });
    if (!user) {
        throw new AppError(
            401,
            "INVALID_CREDENTIALS",
            "Incorrect password or email",
        );
    }
    const isPasswordValid = await argon2.verify(
        user.passwordHash,
        input.password,
    );
    if (!isPasswordValid) {
        throw new AppError(
            401,
            "INVALID_CREDENTIALS",
            "Incorrect password or email",
        );
    }

    const accessToken = await signAccessToken(user.id);
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    await prisma.session.create({
        data: {
            refreshTokenHash,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        }
    })

    return {
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
        },
        accessToken,
        refreshToken,
    };
}
export const refreshSession = async (refreshToken: string) => {
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const session = await prisma.session.findUnique({
        where: {
            refreshTokenHash,
        }
    })

    if (!session || session.revokedAt !== null) {
        throw new AppError(
            401,
            "INVALID_REFRESH_TOKEN",
            "Invalid or expired refresh token",
        );
    }

    if (session.expiresAt.getTime() < Date.now()) {
        throw new AppError(
            401,
            "INVALID_REFRESH_TOKEN",
            "Invalid or expired refresh token",
        );
    }

    const accessToken = await signAccessToken(session.userId);
    const refreshTokenNew = generateRefreshToken();
    const newRefreshTokenHash = hashRefreshToken(refreshTokenNew);
    await prisma.session.update({
        where: {
            id: session.id,
        },
        data: {
            refreshTokenHash: newRefreshTokenHash,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
    });

    return {
        accessToken,
        refreshToken: refreshTokenNew,
    };
};

export const logoutUser = async (refreshToken: string) => {
    const refreshTokenHash = hashRefreshToken(refreshToken);

    const session = await prisma.session.findUnique({
        where: {
            refreshTokenHash,
        }
    })

    if (!session || session.revokedAt !== null) {
        return null;
    }

    const revokedSession = await prisma.session.update({
        where: {
            id: session.id
        },
        data: {
            revokedAt: new Date(),
        }
    })

    return revokedSession;
}
export const getCurrentUser = async (userId: string) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
        select: {
            id: true,
            name: true,
            email: true,
            createdAt: true,
        },
    });

    if (!user) {
        throw new AppError(
            404,
            "USER_NOT_FOUND",
            "User not found",
        );
    }

    return user;
};