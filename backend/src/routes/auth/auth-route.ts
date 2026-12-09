import { Hono } from "hono";
import {registerController} from "../../controllers/auth.controller.js";

export const authRouter = new Hono();

authRouter.get("/me", );
authRouter.post("/register", registerController);
authRouter.get("/login",);
authRouter.get("/refresh",);
authRouter.get("/logout",);