import { prisma } from "../shared/lib/prisma.js";
import { AppError } from "../shared/errors/app-errors.js";
import type { RegisterInput } from "../schemas/auth.schema.js";
import * as argon2 from "argon2";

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