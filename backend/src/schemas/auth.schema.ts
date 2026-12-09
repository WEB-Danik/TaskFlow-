import { z } from "zod";

export const registerSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Name must contain at least 2 characters")
        .max(50, "Name must contain no more than 50 characters"),

    email: z
        .email("Invalid email address")
        .transform((value) => value.trim().toLowerCase()),

    password: z
        .string()
        .min(8, "Password must contain at least 8 characters")
        .max(128, "Password is too long"),
});

export const loginSchema = z.object({
    email: z
        .email("Invalid email address")
        .transform((value) => value.trim().toLowerCase()),

    password: z
        .string()
        .min(1, "Password must contain at least 8 characters")
        .max(128, "Password is too long"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;