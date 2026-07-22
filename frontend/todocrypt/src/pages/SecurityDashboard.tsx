import { useEffect, useState } from "react";
import { SecurityAPI } from "../api/security";
import type { AuditLog, SecurityStats } from "../api/security";
import { RefreshCw } from "lucide-react";

export default function SecurityDashboard() {
    const [logs, setLogs] = useState<AuditLog[]>([]);
    const [stats, setStats] = useState<SecurityStats | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const loadData = async () => {
        try {
            setLoading(true);
            setError(null);
            const [logsRes, statsRes] = await Promise.all([
                SecurityAPI.getAuditLogs(),
                SecurityAPI.getSecurityStats(),
            ]);
            setLogs(logsRes.data.logs);
            setStats(statsRes.data.stats);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load security metrics");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const formatActionName = (action: string) => {
        switch (action) {
            case "USER_SIGNUP":
                return "Account Created";
            case "USER_LOGIN_SUCCESS":
                return "Session Authenticated";
            case "USER_LOGIN_FAILED":
                return "Login Failed";
            case "TODO_CREATED":
                return "Encrypted Item Created";
            case "TODO_UPDATED":
                return "Encrypted Item Updated";
            case "TODO_DELETED":
                return "Encrypted Item Deleted";
            case "TODO_COMPLETED_TOGGLED":
                return "Completion Status Toggled";
            case "RAW_CIPHERTEXT_INSPECTED":
                return "Ciphertext Inspected";
            default:
                return action;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
                <p className="text-slate-600 font-medium text-sm">Loading Security Dashboard...</p>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 pt-20 md:p-10 md:pt-24 max-w-7xl mx-auto space-y-8 bg-[#F8FAFC]">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-900">
                        Security Audit Logs
                    </h1>
                    <p className="text-slate-600 text-sm md:text-base mt-1">
                        KMS status, CSFLE metrics, and session audit trails powered by <span className="text-emerald-700 font-semibold font-mono">mirage-encryption</span>
                    </p>
                </div>
                <button
                    onClick={loadData}
                    className="flex items-center space-x-2 px-4 py-2 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 shadow-xs transition-colors text-sm font-semibold self-start sm:self-auto"
                >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refresh Logs</span>
                </button>
            </div>

            {error && (
                <div className="p-4 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                    {error}
                </div>
            )}

            {/* Metrics Overview Cards */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Engine</span>
                        <div className="mt-3">
                            <div className="text-lg font-bold text-slate-900">mirage-encryption</div>
                            <div className="text-xs text-emerald-800 font-mono font-bold mt-1">MongoDB CSFLE</div>
                        </div>
                    </div>

                    <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">KMS Provider</span>
                        <div className="mt-3">
                            <div className="text-lg font-bold text-slate-900">Local Master Key</div>
                            <div className="text-xs text-emerald-800 font-mono font-bold mt-1">AES-256-GCM</div>
                        </div>
                    </div>

                    <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Key Vault</span>
                        <div className="mt-3">
                            <div className="text-lg font-bold text-slate-900">{stats.keyVault}</div>
                            <div className="text-xs text-slate-600 font-mono mt-1">Key Collection</div>
                        </div>
                    </div>

                    <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-xs">
                        <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Protected Fields</span>
                        <div className="mt-3">
                            <div className="text-3xl font-bold text-slate-900">{stats.metrics.userEncryptedFieldsCount}</div>
                            <div className="text-xs text-emerald-800 font-mono font-bold mt-1">Encrypted Fields</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Audit Log Timeline */}
            <div className="rounded-xl bg-white border border-slate-200 p-6 space-y-5 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Session Audit Events ({logs.length})
                    </h2>
                    <span className="text-xs text-slate-500 font-mono font-semibold">Sorted by newest</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm border-collapse">
                        <thead>
                            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider font-bold text-xs">
                                <th className="py-3.5 px-4">Event Action</th>
                                <th className="py-3.5 px-4">Status</th>
                                <th className="py-3.5 px-4">Details</th>
                                <th className="py-3.5 px-4">Client IP</th>
                                <th className="py-3.5 px-4">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 text-slate-800 font-medium">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-500 font-medium">
                                        No audit logs recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-slate-100 transition-colors">
                                        <td className="py-3.5 px-4 font-bold text-slate-900">
                                            {formatActionName(log.action)}
                                        </td>
                                        <td className="py-3.5 px-4">
                                            <span
                                                className={`inline-block px-3 py-1 rounded-md text-xs font-bold ${
                                                    log.status === "SUCCESS"
                                                        ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                                        : "bg-rose-50 text-rose-800 border border-rose-200"
                                                }`}
                                            >
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate font-mono text-xs">
                                            {log.details || "-"}
                                        </td>
                                        <td className="py-3.5 px-4 font-mono text-slate-600 text-xs">
                                            {log.ipAddress}
                                        </td>
                                        <td className="py-3.5 px-4 text-slate-600 text-xs">
                                            {new Date(log.createdAt).toLocaleString()}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
