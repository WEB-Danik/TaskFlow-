import {Hono} from "hono";
import {
    changePasswordController,
    changeUserController,
    deleteAccountController
} from "../../controllers/user.controller.js";
import authMiddleware from "../../middleware/auth.middleware.js";

export const userRoutes = new Hono();

userRoutes.patch('/me', authMiddleware, changeUserController);
userRoutes.patch('/password', authMiddleware, changePasswordController);
userRoutes.delete('/delete_me', authMiddleware, deleteAccountController);