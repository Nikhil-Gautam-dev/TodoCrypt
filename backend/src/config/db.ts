// import { ServerEncryptionService, generateLocalKey } from "mirage-encryption";
// import path from "path";
// import { EnvConfig, EnvSchema } from "./env";

// // Configure KMS provider (using local KMS in this example)
// const kmsProvider = {
//     type: "local",
//     local: {
//         key: generateLocalKey(), // Generates or loads a key from local-master-key.txt
//     },
// };

// // Configure key vault details (where MongoDB stores the encryption keys)
// const keyVault = {
//     database: "encryption",
//     collection: "_keys_",
// };

// // Create encryption service
// const encryptionService = new ServerEncryptionService(
//     "mongodb://localhost:27017", // MongoDB URI
//     kmsProvider,
//     keyVault,
//     path.resolve("./path/to/mongo_crypt_v1.dll") // Path to crypt_shared library
// );

// // Initialize with schema file
// await encryptionService.initializeWithFile(
//     path.resolve("./path/to/schema.json")
// );

// // Get the MongoDB client with encryption enabled
// const client = encryptionService.getMongoClient();

// // Use the client as usual
// const db = client.db("mydb");
// const collection = db.collection("mycollection");

// // Data is automatically encrypted/decrypted
// await collection.insertOne({
//     name: "John Doe",
//     ssn: "123-45-6789", // Will be encrypted if specified in schema
// });



import { IKMSProvider, ServerEncryptionService, generateLocalKey } from "mirage-encryption";
import { MongoClient, Db, Collection, Document } from "mongodb";
import path from "path";
import { EnvConfig, EnvSchema } from "./env";

export class EncryptedMongoClient {
    private static instance: EncryptedMongoClient | null = null;

    private client!: MongoClient;
    private db!: Db;
    private rawClient!: MongoClient;
    private rawDb!: Db;
    private encryptionService!: ServerEncryptionService;
    private config: EnvSchema;

    private initialized = false;

    /**
     * Private constructor to enforce singleton
     */
    private constructor() {
        this.config = EnvConfig.getInstance().config;
    }

    /**
     * Singleton accessor
     */
    public static getInstance(): EncryptedMongoClient {
        if (!EncryptedMongoClient.instance) {
            EncryptedMongoClient.instance = new EncryptedMongoClient();
        }

        return EncryptedMongoClient.instance;
    }

    /**
     * Initialize encryption + Mongo client
     * MUST be called once during app bootstrap
     */
    public async init(): Promise<void> {
        if (this.initialized) return;

        const kmsProvider: IKMSProvider = {
            type: "local",
            local: {
                key: generateLocalKey(), // loads or creates local-master-key.txt
            },
        };

        const keyVault = {
            database: "encryption",
            collection: "_keys_",
        };

        this.encryptionService = new ServerEncryptionService(
            this.config.MONGODB_URI,
            kmsProvider,
            keyVault,
            path.resolve(this.config.MONGO_CRYPT_LIB_PATH)
        );

        await this.encryptionService.initializeWithFile(
            path.resolve(this.config.MONGO_SCHEMA_PATH)
        );

        this.client = this.encryptionService.getMongoClient();
        await this.client.connect();

        this.db = this.client.db(this.config.MONGO_DB_NAME);

        // Standard unencrypted client for inspecting raw stored ciphertext (Binary Subtype 6)
        this.rawClient = new MongoClient(this.config.MONGODB_URI);
        await this.rawClient.connect();
        this.rawDb = this.rawClient.db(this.config.MONGO_DB_NAME);

        this.initialized = true;
    }

    /**
     * Get MongoDB collection (type-safe)
     */
    public getCollection<T extends Document = Document>(collectionName: string): Collection<T> {
        if (!this.initialized) {
            throw new Error(
                "EncryptedMongoClient not initialized. Call init() first."
            );
        }

        return this.db.collection<T>(collectionName);
    }

    /**
     * Get MongoDB collection without CSFLE decryption (returns raw Binary ciphertext)
     */
    public getRawCollection<T extends Document = Document>(collectionName: string): Collection<T> {
        if (!this.initialized) {
            throw new Error(
                "EncryptedMongoClient not initialized. Call init() first."
            );
        }

        return this.rawDb.collection<T>(collectionName);
    }

    /**
     * Graceful shutdown
     */
    public async close(): Promise<void> {
        if (this.client) {
            await this.client.close();
        }
        if (this.rawClient) {
            await this.rawClient.close();
        }
        this.initialized = false;
    }
}
