import { Collection } from "mongodb";
import { EncryptedMongoClient } from "../config/db";
import { IAuditLog, AuditAction } from "../models/audit.model";
import { logger } from "../utils/logger";

export class AuditService {
    private static instance: AuditService;
    private auditCollection!: Collection<IAuditLog>;

    private constructor() {}

    public static getInstance(): AuditService {
        if (!AuditService.instance) {
            AuditService.instance = new AuditService();
        }
        return AuditService.instance;
    }

    private getCollection(): Collection<IAuditLog> {
        if (!this.auditCollection) {
            this.auditCollection = EncryptedMongoClient
                .getInstance()
                .getCollection<IAuditLog>("audit_logs");
        }
        return this.auditCollection;
    }

    public async logEvent(params: {
        userId?: string;
        action: AuditAction;
        status: "SUCCESS" | "FAILURE";
        ipAddress?: string;
        userAgent?: string;
        details?: string;
    }): Promise<void> {
        try {
            const auditEntry: IAuditLog = {
                userId: params.userId,
                action: params.action,
                status: params.status,
                ipAddress: params.ipAddress || "Unknown",
                userAgent: params.userAgent || "Unknown",
                details: params.details,
                createdAt: new Date(),
            };

            await this.getCollection().insertOne(auditEntry);
        } catch (error) {
            logger.error("AuditService.logEvent failed: " + error);
        }
    }

    public async getUserLogs(userId: string, limit = 50): Promise<IAuditLog[]> {
        return await this.getCollection()
            .find({ userId })
            .sort({ createdAt: -1 })
            .limit(limit)
            .toArray();
    }
}
