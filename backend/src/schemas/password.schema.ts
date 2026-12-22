import { z } from "zod";

export const changePasswordSchema = z
    .object({
        currentPassword: z
            .string()
            .min(8, "Current password must contain at least 8 characters"),

        newPassword: z
            .string()
            .min(8, "New password must contain at least 8 characters"),
    })
    .strict()
    .refine(
        (data) => data.currentPassword !== data.newPassword,
        {
            message: "New password must be different from current password",
            path: ["newPassword"],
        },
    );

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;