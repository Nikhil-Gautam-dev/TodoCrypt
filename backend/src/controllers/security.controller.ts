import { Request, Response } from "express";
import { Collection, ObjectId, Binary } from "mongodb";
import { EncryptedMongoClient } from "../config/db";
import { AuditService } from "../services/audit.service";
import { ExplicitEncryptionService } from "../services/explicit-encryption.service";
import { logger } from "../utils/logger";

function formatRawBson(obj: any): any {
    if (obj === null || obj === undefined) return obj;

    if (obj instanceof Binary) {
        return `BinData(${obj.subType}, "${obj.buffer.toString("base64")}")`;
    }

    if (Buffer.isBuffer(obj)) {
        return `BinData(6, "${obj.toString("base64")}")`;
    }

    if (obj instanceof ObjectId) {
        return obj.toString();
    }

    if (obj instanceof Date) {
        return obj.toISOString();
    }

    if (Array.isArray(obj)) {
        return obj.map(formatRawBson);
    }

    if (typeof obj === "object") {
        const formatted: Record<string, any> = {};
        for (const [key, value] of Object.entries(obj)) {
            formatted[key] = formatRawBson(value);
        }
        return formatted;
    }

    return obj;
}

export class SecurityController {
    private auditService: AuditService;

    constructor() {
        this.auditService = AuditService.getInstance();
    }

    /**
     * GET /api/v1/security/logs
     */
    public getAuditLogs = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { userId } = (req as any).user;
            const logs = await this.auditService.getUserLogs(userId, 50);

            return res.status(200).json({
                success: true,
                logs,
            });
        } catch (error) {
            logger.error("getAuditLogs error: " + error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };

    /**
     * GET /api/v1/security/stats
     */
    public getSecurityStats = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { userId } = (req as any).user;

            const todoCollection = EncryptedMongoClient.getInstance().getCollection("todos");
            const userCollection = EncryptedMongoClient.getInstance().getCollection("users");

            const userTodosCount = await todoCollection.countDocuments({ userId });
            const totalUsersCount = await userCollection.countDocuments({});

            return res.status(200).json({
                success: true,
                stats: {
                    encryptionEngine: "mirage-encryption (MongoDB CSFLE)",
                    kmsProvider: "Local Master Key (AES-256-GCM)",
                    keyVault: "encryption._keys_",
                    encryptedCollections: [
                        {
                            name: "todocrypt.users",
                            fields: ["email"],
                        },
                        {
                            name: "todocrypt.todos",
                            fields: ["title", "description"],
                        },
                    ],
                    metrics: {
                        userTodosCount,
                        totalUsersCount,
                        userEncryptedFieldsCount: userTodosCount * 2 + 1, // 2 fields per todo + 1 email
                    },
                },
            });
        } catch (error) {
            logger.error("getSecurityStats error: " + error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };

    /**
     * GET /api/v1/security/raw-todo/:id
     */
    public getRawTodoById = async (req: Request, res: Response): Promise<Response> => {
        try {
            const { userId } = (req as any).user;
            const { id } = req.params;

            if (!ObjectId.isValid(id as string)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid todo id",
                });
            }

            // 1. Fetch decrypted todo through EncryptedMongoClient & ExplicitEncryptionService
            const rawDecryptedTodo = await EncryptedMongoClient.getInstance()
                .getCollection("todos")
                .findOne({ _id: new ObjectId(id as string), userId });

            if (!rawDecryptedTodo) {
                return res.status(404).json({
                    success: false,
                    message: "Todo not found",
                });
            }

            const decryptedTodo = await ExplicitEncryptionService.getInstance().processTodoForRead(rawDecryptedTodo);

            // 2. Fetch raw todo directly from raw unencrypted MongoClient (BSON Binary subtype 6 ciphertext)
            const rawTodo = await EncryptedMongoClient.getInstance()
                .getRawCollection("todos")
                .findOne({ _id: new ObjectId(id as string), userId });

            const formattedRawTodo = formatRawBson(rawTodo);

            // Log raw inspection audit event
            await this.auditService.logEvent({
                userId,
                action: "RAW_CIPHERTEXT_INSPECTED",
                status: "SUCCESS",
                ipAddress: req.ip,
                userAgent: req.get("User-Agent"),
                details: `Inspected raw ciphertext for todo ID: ${id}`,
            });

            return res.status(200).json({
                success: true,
                todoId: id,
                decrypted: decryptedTodo,
                rawCiphertext: formattedRawTodo,
                encryptedFields: ["title", "description"],
            });
        } catch (error) {
            logger.error("getRawTodoById error: " + error);
            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }
    };
}
