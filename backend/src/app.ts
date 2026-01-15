// app.ts

import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import createApiRouter from "./apiRouter";
import { requestLoggerMiddleware } from "./middlewares/request-logger.middleware";
import { logger } from "./utils/logger"
import { EnvSchema } from "./config/env";

export function createApp(config: EnvSchema): Application {
    const app: Application = express();

    /**
     * Middleware
     */
    app.use(
        cors({
            origin: config.FRONTEND_ORIGIN,
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            allowedHeaders: ["Content-Type", "Authorization"],
        })
    );

    app.use(express.json());

    // Request/Response logging middleware
    app.use(requestLoggerMiddleware);

    /**
     * API routes
     */
    app.use("/api/v1", createApiRouter());

    /**
     * Global error handler (last middleware)
     */
    app.use((err: Error, _: Request, res: Response, __: NextFunction) => {
        logger.error(err.stack);
        res.status(500).json({ message: "Something went wrong!" });
    });

    return app;
}
