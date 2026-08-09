import { Router } from "express";
import { SecurityController } from "../controllers/security.controller";
import { AuthMiddleware } from "../middlewares/auth.middleware";

export default function createSecurityRouter(): Router {
    const securityRouter = Router();
    const controller = new SecurityController();

    securityRouter.use(AuthMiddleware.verifyToken);

    securityRouter.get("/logs", controller.getAuditLogs);
    securityRouter.get("/stats", controller.getSecurityStats);
    securityRouter.get("/raw-todo/:id", controller.getRawTodoById);

    return securityRouter;
}
