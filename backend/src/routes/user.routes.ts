import { Router } from "express";
import { UserController } from "../controllers/user.controller";
import { AuthMiddleware } from "../middlewares/auth.middleware";

export default function createUserRouter(): Router {
    const userRouter = Router();
    const controller = new UserController();

    userRouter.route("/").get(
        AuthMiddleware.verifyToken,
        controller.getCurrentUser,
    )

    return userRouter;
}