import { z } from "zod";

export const deleteAccountSchema = z
    .object({
        password: z.string().min(1, "Password is required"),

        teamTransfers: z.array(
            z.object({
                teamId: z.uuid(),
                newOwnerId: z.uuid(),
            }).strict(),
        ),

        projectTransfers: z.array(
            z.object({
                projectId: z.uuid(),
                newOwnerId: z.uuid(),
            }).strict(),
        ),
    })
    .strict();

export type DeleteAccountInput = z.infer<typeof deleteAccountSchema>;