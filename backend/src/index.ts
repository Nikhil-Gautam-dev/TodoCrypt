// index.ts

import { createApp } from "./app";
import { EnvConfig } from "./config/env";
import { EncryptedMongoClient } from "./config/db";
import { logger } from "./utils/logger";

async function bootstrap(): Promise<void> {
    try {
        const config = EnvConfig.getInstance().config;

        // Initialize database first
        const encryptedMongo = EncryptedMongoClient.getInstance();
        await encryptedMongo.init();
        logger.info("Database initialized successfully");

        // Create app after database is initialized
        const app = createApp(config);

        const server = app.listen(config.PORT, () => {
            logger.info(`Server running on port ${config.PORT}`);
        });

        /**
         * Graceful shutdown
         */
        const shutdown = async (signal: string) => {
            logger.info(`Received ${signal}. Shutting down...`);
            await encryptedMongo.close();
            server.close(() => process.exit(0));
        };

        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);
    } catch (error) {
        logger.error("Startup failed:", error);
        process.exit(1);
    }
}

bootstrap();

