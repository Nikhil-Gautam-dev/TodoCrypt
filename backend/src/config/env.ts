import dotenv from "dotenv";
import fs from "fs";
import { validateCryptSharedLib } from "mirage-encryption";
import path from "path";

/**
 * Load environment variables
 */
dotenv.config({ quiet: true });

/**
 * Root directory of the project
 */
const ROOT_DIR = process.cwd();
const CONFIG_DIR = path.join(ROOT_DIR, "config");

/**
 * Environment schema
 */
export interface EnvSchema {
    PORT: string;
    MONGODB_URI: string;
    JWT_SECRET: string;
    JWT_EXPIRY: string;

    MONGO_SCHEMA_PATH: string;
    MONGO_CRYPT_LIB_PATH: string;
    MONGO_DB_NAME: string;

    FRONTEND_ORIGIN: string;
}


/**
 * Environment configuration singleton
 */
export class EnvConfig {
    private static instance: EnvConfig;
    public readonly config: EnvSchema;

    private constructor() {
        this.config = this.validateAndLoad();
    }

    public static getInstance(): EnvConfig {
        if (!EnvConfig.instance) {
            EnvConfig.instance = new EnvConfig();
        }
        return EnvConfig.instance;
    }

    /**
     * Validate env variables and resolve file paths
     */
    private validateAndLoad(): EnvSchema {
        const requiredVars: (keyof Omit<
            EnvSchema,
            "MONGO_SCHEMA_PATH" | "MONGO_CRYPT_LIB_PATH"
        >)[] = [
                "PORT",
                "MONGODB_URI",
                "JWT_SECRET",
                "MONGO_DB_NAME",
                "FRONTEND_ORIGIN",
                "JWT_EXPIRY"
            ];

        const env: Partial<EnvSchema> = {};

        for (const key of requiredVars) {
            const value = process.env[key];
            if (!value) {
                throw new Error(`❌ Missing required environment variable: ${key}`);
            }
            env[key] = value;
        }

        /**
         * Resolve config file paths (from /config)
         */
        const schemaPath = path.resolve(
            CONFIG_DIR,
            process.env.MONGO_SCHEMA_PATH || "schema.json"
        );

        const cryptLibPath = path.resolve(
            CONFIG_DIR,
            process.env.MONGO_CRYPT_LIB_PATH || "mongo_crypt_v1.dll"
        );

        this.assertFileExists(schemaPath, "MongoDB CSFLE schema file");
        this.assertFileExists(cryptLibPath, "MongoDB crypt shared library");

        validateCryptSharedLib(cryptLibPath);

        env.MONGO_SCHEMA_PATH = schemaPath;
        env.MONGO_CRYPT_LIB_PATH = cryptLibPath;

        return env as EnvSchema;
    }

    /**
     * File existence guard
     */
    private assertFileExists(filePath: string, label: string): void {
        if (!fs.existsSync(filePath)) {
            throw new Error(
                `❌ ${label} not found at path: ${filePath}`
            );
        }
    }
}
