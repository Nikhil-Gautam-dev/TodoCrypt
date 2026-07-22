import { MongoClient, Binary, ClientEncryption } from "mongodb";
import { generateLocalKey, DekManager } from "mirage-encryption";
import { EnvConfig } from "../config/env";
import { logger } from "../utils/logger";

export interface IEncryptionConfig {
    encryptTitle: boolean;
    encryptDescription: boolean;
    encryptSecretNote: boolean;
}

export class ExplicitEncryptionService {
    private static instance: ExplicitEncryptionService | null = null;
    private clientEncryption!: ClientEncryption;
    private dekManager!: DekManager;
    private dekId!: Binary;
    private initialized = false;

    private constructor() {}

    public static getInstance(): ExplicitEncryptionService {
        if (!ExplicitEncryptionService.instance) {
            ExplicitEncryptionService.instance = new ExplicitEncryptionService();
        }
        return ExplicitEncryptionService.instance;
    }

    public async init(): Promise<void> {
        if (this.initialized) return;

        try {
            const config = EnvConfig.getInstance().config;
            const masterKeyBase64 = generateLocalKey();
            const masterKeyBuffer = Buffer.from(masterKeyBase64, "base64");

            const mongoClient = new MongoClient(config.MONGODB_URI);
            await mongoClient.connect();

            const kmsProviders = {
                local: {
                    key: masterKeyBuffer,
                },
            };

            const keyVaultNamespace = "encryption._keys_ text";

            this.clientEncryption = new ClientEncryption(mongoClient, {
                keyVaultNamespace: "encryption._keys_",
                kmsProviders,
            });

            this.dekManager = new DekManager(
                mongoClient,
                "encryption._keys_",
                { database: "encryption", collection: "_keys_" },
                {
                    type: "local",
                    local: { key: masterKeyBase64 },
                }
            );

            // Fetch or create DEK for dynamic field encryption
            this.dekId = await this.dekManager.getDEK("todocrypt.dynamic_fields");
            this.initialized = true;
            logger.info("ExplicitEncryptionService initialized successfully");
        } catch (error) {
            logger.error("ExplicitEncryptionService init error: " + error);
            throw error;
        }
    }

    /**
     * Encrypt a string value explicitly to MongoDB Binary Subtype 6
     */
    public async encryptField(value: string): Promise<Binary | string> {
        if (!value) return value;
        if (!this.initialized) await this.init();

        try {
            const encrypted = await this.clientEncryption.encrypt(value, {
                keyId: this.dekId,
                algorithm: "AEAD_AES_256_CBC_HMAC_SHA_512-Deterministic",
            });
            return encrypted;
        } catch (error) {
            logger.error("encryptField error: " + error);
            return value; // Fallback to raw string if error occurs
        }
    }

    /**
     * Decrypt a field if it's a Binary Subtype 6 ciphertext, or return value if string
     */
    public async decryptField(value: any): Promise<string> {
        if (value === null || value === undefined) return value;
        if (typeof value === "string") return value;

        if (!this.initialized) await this.init();

        try {
            if (value instanceof Binary || (value && value._bsontype === "Binary")) {
                const decrypted = await this.clientEncryption.decrypt(value as Binary);
                return decrypted as string;
            }
        } catch (error) {
            logger.error("decryptField error: " + error);
        }

        return String(value);
    }

    /**
     * Process todo object before writing to MongoDB based on user's encryptionConfig
     */
    public async processTodoForWrite(
        title: string,
        description: string,
        secretNote?: string,
        config?: Partial<IEncryptionConfig>
    ): Promise<{
        title: string | Binary;
        description: string | Binary;
        secretNote?: string | Binary;
        encryptionConfig: IEncryptionConfig;
    }> {
        const encryptionConfig: IEncryptionConfig = {
            encryptTitle: config?.encryptTitle ?? true,
            encryptDescription: config?.encryptDescription ?? true,
            encryptSecretNote: config?.encryptSecretNote ?? true,
        };

        const processedTitle = encryptionConfig.encryptTitle
            ? await this.encryptField(title)
            : title;

        const processedDescription = encryptionConfig.encryptDescription
            ? await this.encryptField(description)
            : description;

        const processedSecretNote = secretNote
            ? encryptionConfig.encryptSecretNote
                ? await this.encryptField(secretNote)
                : secretNote
            : undefined;

        return {
            title: processedTitle,
            description: processedDescription,
            secretNote: processedSecretNote,
            encryptionConfig,
        };
    }

    /**
     * Process todo object read from MongoDB to decrypt any Binary fields
     */
    public async processTodoForRead(todoDoc: any): Promise<any> {
        if (!todoDoc) return todoDoc;

        const decryptedTitle = await this.decryptField(todoDoc.title);
        const decryptedDescription = await this.decryptField(todoDoc.description);
        const decryptedSecretNote = todoDoc.secretNote
            ? await this.decryptField(todoDoc.secretNote)
            : undefined;

        return {
            ...todoDoc,
            title: decryptedTitle,
            description: decryptedDescription,
            secretNote: decryptedSecretNote,
            encryptionConfig: todoDoc.encryptionConfig || {
                encryptTitle: true,
                encryptDescription: true,
                encryptSecretNote: true,
            },
        };
    }
}
