import api from "./client";

export interface AuditLog {
    _id: string;
    userId?: string;
    action: string;
    status: "SUCCESS" | "FAILURE";
    ipAddress?: string;
    userAgent?: string;
    details?: string;
    createdAt: string;
}

export interface SecurityStats {
    encryptionEngine: string;
    kmsProvider: string;
    keyVault: string;
    encryptedCollections: {
        name: string;
        fields: string[];
    }[];
    metrics: {
        userTodosCount: number;
        totalUsersCount: number;
        userEncryptedFieldsCount: number;
    };
}

export interface RawTodoComparison {
    success: boolean;
    todoId: string;
    decrypted: {
        _id: string;
        userId: string;
        title: string;
        description: string;
        completed: boolean;
        createdAt: string;
        updatedAt: string;
    };
    rawCiphertext: any;
    encryptedFields: string[];
}

export const SecurityAPI = {
    getAuditLogs: () => api.get<{ success: boolean; logs: AuditLog[] }>("/security/logs"),
    getSecurityStats: () => api.get<{ success: boolean; stats: SecurityStats }>("/security/stats"),
    getRawTodo: (id: string) => api.get<RawTodoComparison>(`/security/raw-todo/${id}`),
};
