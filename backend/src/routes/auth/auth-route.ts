import { Hono } from "hono";
import {
    registerController,
    loginController,
    refreshController,
    logoutController, meController
} from "../../controllers/auth.controller.js";
import authMiddleware from "./../../middleware/auth.middleware.js";

export const authRouter = new Hono();

authRouter.get("/me", authMiddleware, meController);
authRouter.post("/register", registerController);
authRouter.post("/login", loginController);
authRouter.post("/refresh",refreshController);
authRouter.post("/logout", logoutController);