import { Router, Request, Response } from "express";
import createAuthRouter from "./routes/auth.routes";
import createUserRouter from "./routes/user.routes";
import createTodoRouter from "./routes/todo.routes";

export default function createApiRouter(): Router {
    const apiRouter = Router();

    apiRouter.route("/health").get((_: Request, res: Response) => {
        return res.status(200).json(
            {
                success: true,
                message: "server is up and running"
            }
        )
    })

    apiRouter.use("/auth", createAuthRouter());
    apiRouter.use("/user", createUserRouter());
    apiRouter.use("/todo", createTodoRouter());

    return apiRouter;
}