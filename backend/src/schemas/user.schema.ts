import { z } from "zod";

export const updateProfileSchema = z
    .object({
        name: z.string().trim().min(2, "Name must contain at least 2 characters").optional(),
        email: z.email("Invalid email address").trim().optional(),
    })
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        {
            message: "At least one field must be provided",
        },
    );

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
