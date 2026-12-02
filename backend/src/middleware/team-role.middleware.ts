import { createMiddleware } from "hono/factory";
import type { TeamRole } from "../../generated/prisma/client.js";
import { prisma } from "../shared/lib/prisma.js";

export const requireTeamRole = (allowedRoles: readonly TeamRole[]) => {
    return createMiddleware<{
        Variables: {
            userId: string;
        };
    }>(async (c, next) => {

        const userId = c.get("userId");
        const teamId = c.req.param("teamId");

        if (!teamId) {
            return c.json(
                {
                    success: false,
                    error: {
                        message: "Team ID is required",
                    },
                },
                400,
            );
        }

        const membership = await prisma.teamMember.findUnique({
            where: {
                teamId_userId: {
                    teamId,
                    userId,
                },
            },
            select: {
                role: true,
                team: {
                    select: {
                        ownerId: true,
                    },
                },
            },
        });

        if (!membership) {
            return c.json(
                {
                    success: false,
                    error: {
                        message: "You are not a member of this team",
                    },
                },
                403,
            );
        }

        if (
            membership.role === "OWNER" &&
            membership.team.ownerId !== userId
        ) {
            return c.json(
                {
                    success: false,
                    error: {
                        message: "Team ownership data is inconsistent",
                    },
                },
                403,
            );
        }

        if (!allowedRoles.includes(membership.role)) {
            return c.json(
                {
                    success: false,
                    error: {
                        message: "You do not have permission to perform this action",
                    },
                },
                403,
            );
        }

        await next();
    });
};
