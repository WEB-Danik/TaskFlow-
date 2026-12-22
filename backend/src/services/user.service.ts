import type {UpdateProfileInput} from "../schemas/user.schema.js";
import {prisma} from "../shared/lib/prisma.js";
import {AppError} from "../shared/errors/app-errors.js";
import {Prisma} from "../../generated/prisma/client.js";
import type {ChangePasswordInput} from "../schemas/password.schema.js";
import * as argon2 from "argon2";
import type {DeleteAccountInput} from "../schemas/delete-accaunt.schema.js";


export const updateProfileService = async (userId: string, data: UpdateProfileInput) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        throw new AppError(
            404,
            'USER_NOT_FOUND',
            'User not found'
        );
    }

    if (data.email) {
        const existingUser = await prisma.user.findUnique({
            where: {
                email: data.email,
            }
        });

        if (existingUser && existingUser.id !== userId) {
            throw new AppError(
                409,
                "EMAIL_ALREADY_EXISTS",
                "This email is already in use",
            );
        }
    }
    try {
        const updatedUser = await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                ...data,
            },
            select: {
                id: true,
                name: true,
                email: true,
                createdAt: true,
                updatedAt: true,
            }
        });

        return updatedUser;

    } catch (error) {
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            throw new AppError(409, "EMAIL_ALREADY_EXISTS", "This email is already in use")
        }

        throw error;
    }
}

export const changePasswordService = async (userId: string, data: ChangePasswordInput) => {
    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });
    if (!user) {
        throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }
    const isPasswordValid = await argon2.verify(
        user.passwordHash,
        data.currentPassword
    )
    if (!isPasswordValid) {
        throw new AppError(
            401,
            "INVALID_CURRENT_PASSWORD",
            "Current password is incorrect",
        );
    }
    const newPasswordHash = await argon2.hash(data.newPassword);

    await prisma.user.update({
        where: {
            id: userId,
        },
        data: {
            passwordHash: newPasswordHash,
        },
    });
};

export const deleteAccountService = async (
    userId: string,
    data: DeleteAccountInput,
) => {

    const user = await prisma.user.findUnique({
        where: {
            id: userId,
        },
    });

    if (!user) {
        throw new AppError(404, "USER_NOT_FOUND", "User not found");
    }

    const isPasswordValid = await argon2.verify(
        user.passwordHash,
        data.password,
    );

    if (!isPasswordValid) {
        throw new AppError(
            401,
            "INVALID_PASSWORD",
            "Password is incorrect",
        );
    }

    await prisma.$transaction(async (tx) => {

        const teams = await tx.team.findMany({
            where: {
                ownerId: userId,
            },
        });

        for (const team of teams) {
            const transfer = data.teamTransfers.find(
                (item) => item.teamId === team.id,
            );

            if (!transfer) {
                throw new AppError(
                    400,
                    "TEAM_TRANSFER_REQUIRED",
                    `You must select a new owner for team ${team.id}`,
                );
            }

            if (transfer.newOwnerId === userId) {
                throw new AppError(
                    400,
                    "INVALID_TEAM_OWNER",
                    "You cannot transfer ownership to yourself",
                );
            }

            const newOwner = await tx.teamMember.findUnique({
                where: {
                    teamId_userId: {
                        teamId: team.id,
                        userId: transfer.newOwnerId,
                    },
                },
            });

            if (!newOwner) {
                throw new AppError(
                    400,
                    "INVALID_TEAM_OWNER",
                    "Selected user is not a member of this team",
                );
            }

            await tx.team.update({
                where: {
                    id: team.id,
                },
                data: {
                    ownerId: transfer.newOwnerId,
                },
            });

            await tx.teamMember.update({
                where: {
                    teamId_userId: {
                        teamId: team.id,
                        userId: transfer.newOwnerId,
                    },
                },
                data: {
                    role: "OWNER",
                },
            });
        }

        const ownedTeamIds = new Set(teams.map((team) => team.id));

        const hasInvalidTeamTransfer = data.teamTransfers.some(
            (item) => !ownedTeamIds.has(item.teamId),
        );

        if (hasInvalidTeamTransfer) {
            throw new AppError(
                400,
                "INVALID_TEAM_TRANSFER",
                "One or more teams do not belong to this user",
            );
        }

        const projects = await tx.project.findMany({
            where: {
                ownerId: userId,
            },
        });

        for (const project of projects) {
            const transfer = data.projectTransfers.find(
                (item) => item.projectId === project.id,
            );

            if (!transfer) {
                throw new AppError(
                    400,
                    "PROJECT_TRANSFER_REQUIRED",
                    `You must select a new owner for project ${project.id}`,
                );
            }

            if (transfer.newOwnerId === userId) {
                throw new AppError(
                    400,
                    "INVALID_PROJECT_OWNER",
                    "You cannot transfer ownership to yourself",
                );
            }

            const newOwner = await tx.user.findUnique({
                where: {
                    id: transfer.newOwnerId,
                },
                select: {
                    id: true,
                },
            });

            if (!newOwner) {
                throw new AppError(
                    400,
                    "INVALID_PROJECT_OWNER",
                    "Selected project owner does not exist",
                );
            }

            if (project.teamId) {
                const isTeamMember = await tx.teamMember.findUnique({
                    where: {
                        teamId_userId: {
                            teamId: project.teamId,
                            userId: transfer.newOwnerId,
                        },
                    },
                });

                if (!isTeamMember) {
                    throw new AppError(
                        400,
                        "INVALID_PROJECT_OWNER",
                        "Selected user is not a member of the project team",
                    );
                }
            }

            await tx.project.update({
                where: {
                    id: project.id,
                },
                data: {
                    ownerId: transfer.newOwnerId,
                },
            });
        }

        const ownedProjectIds = new Set(projects.map((project) => project.id));

        const hasInvalidProjectTransfer = data.projectTransfers.some(
            (item) => !ownedProjectIds.has(item.projectId),
        );

        if (hasInvalidProjectTransfer) {
            throw new AppError(
                400,
                "INVALID_PROJECT_TRANSFER",
                "One or more projects do not belong to this user",
            );
        }


        const invitations = await tx.teamInvitation.findMany({
            where: {
                invitedById: userId,
            },
            select: {
                id: true,
                team: {
                    select: {
                        ownerId: true,
                    },
                },
            },
        });

        for (const invitation of invitations) {
            await tx.teamInvitation.update({
                where: {
                    id: invitation.id,
                },
                data: {
                    invitedById: invitation.team.ownerId,
                },
            });
        }

        await tx.user.delete({
            where: {
                id: userId,
            },
        });
    });
};