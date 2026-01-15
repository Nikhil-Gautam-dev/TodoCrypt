// index.ts

import { createApp } from "./app";
import { EnvConfig } from "./config/env";
import { EncryptedMongoClient } from "./config/db";

async function bootstrap(): Promise<void> {
    try {
        const config = EnvConfig.getInstance().config;

        // Initialize database first
        const encryptedMongo = EncryptedMongoClient.getInstance();
        await encryptedMongo.init();
        console.log("Database initialized successfully");

        // Create app after database is initialized
        const app = createApp();

        const server = app.listen(config.PORT, () => {
            console.log(`Server running on port ${config.PORT}`);
        });

        /**
         * Graceful shutdown
         */
        const shutdown = async (signal: string) => {
            console.log(`Received ${signal}. Shutting down...`);
            await encryptedMongo.close();
            server.close(() => process.exit(0));
        };

        process.on("SIGINT", shutdown);
        process.on("SIGTERM", shutdown);
    } catch (error) {
        console.error("Startup failed:", error);
        process.exit(1);
    }
}

bootstrap();

