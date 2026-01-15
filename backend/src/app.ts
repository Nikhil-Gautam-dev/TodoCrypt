// app.ts

import express, { Application, Request, Response, NextFunction } from "express";
import cors from "cors";
import createApiRouter from "./apiRouter";

export function createApp(): Application {
    const app: Application = express();

    /**
     * Middleware
     */
    app.use(
        cors({
            origin: "*",
            methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
            allowedHeaders: ["Content-Type", "Authorization"],
        })
    );

    app.use(express.json());

    /**
     * API routes
     */
    app.use("/api/v1", createApiRouter());

    /**
     * Global error handler (last middleware)
     */
    app.use((err: Error, _: Request, res: Response, __: NextFunction) => {
        console.error(err.stack);
        res.status(500).json({ message: "Something went wrong!" });
    });

    return app;
}
