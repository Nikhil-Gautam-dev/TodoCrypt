export type AuditAction =
    | "USER_SIGNUP"
    | "USER_LOGIN_SUCCESS"
    | "USER_LOGIN_FAILED"
    | "TODO_CREATED"
    | "TODO_UPDATED"
    | "TODO_DELETED"
    | "TODO_COMPLETED_TOGGLED"
    | "RAW_CIPHERTEXT_INSPECTED";

export interface IAuditLog {
    _id?: Object;
    userId?: string;
    action: AuditAction;
    status: "SUCCESS" | "FAILURE";
    ipAddress?: string;
    userAgent?: string;
    details?: string;
    createdAt: Date;
}
