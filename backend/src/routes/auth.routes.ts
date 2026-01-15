import { AuthController } from "../controllers/auth.controller";
import { Router } from "express";

export default function createAuthRouter(): Router {
    const authRouter = Router();
    const controller = new AuthController();

    authRouter.route("/signup").post(controller.signup);
    authRouter.route("/login").post(controller.login);

    return authRouter;
}