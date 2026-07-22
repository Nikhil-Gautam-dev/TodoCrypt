import { useEffect, useState } from "react";
import { SecurityAPI } from "../api/security";
import type { AuditLog, SecurityStats } from "../api/security";
import { Shield, Key, Database, Cpu, Activity, Clock, RefreshCw, Lock, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";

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
                return "Encrypted Todo Created";
            case "TODO_UPDATED":
                return "Encrypted Todo Updated";
            case "TODO_DELETED":
                return "Encrypted Todo Deleted";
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
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="flex flex-col items-center gap-4">
                    <RefreshCw className="h-10 w-10 text-indigo-500 animate-spin" />
                    <p className="text-slate-400 text-sm font-medium">Loading Security Dashboard...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen p-4 pt-24 md:p-8 md:pt-32 max-w-7xl mx-auto space-y-8">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div>
                    <h1 className="text-3xl md:text-5xl font-black text-white flex items-center gap-3">
                        <Shield className="w-9 h-9 text-indigo-400" />
                        Security & Audit Dashboard
                    </h1>
                    <p className="text-slate-400 text-sm md:text-base mt-1">
                        Real-time encryption status, KMS provider health, and session audit logs powered by{" "}
                        <span className="text-indigo-400 font-semibold">mirage-encryption</span>
                    </p>
                </div>
                <button
                    onClick={loadData}
                    className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition-all text-sm font-medium self-start md:self-auto"
                >
                    <RefreshCw className="w-4 h-4" />
                    <span>Refresh Logs</span>
                </button>
            </div>

            {error && (
                <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm">
                    {error}
                </div>
            )}

            {/* Metrics Overview Cards */}
            {stats && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Encryption Engine</span>
                            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400">
                                <Cpu className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-lg font-bold text-white leading-tight">mirage-encryption</div>
                            <div className="text-xs text-indigo-400 font-mono mt-1">MongoDB CSFLE Enabled</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.05 }}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">KMS Provider</span>
                            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                                <Key className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-lg font-bold text-white leading-tight">Local Master Key</div>
                            <div className="text-xs text-emerald-400 font-mono mt-1">AES-256-GCM Algorithm</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Key Vault</span>
                            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400">
                                <Database className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-lg font-bold text-white leading-tight">{stats.keyVault}</div>
                            <div className="text-xs text-purple-400 font-mono mt-1">Isolated Vault Database</div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.15 }}
                        className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md flex flex-col justify-between"
                    >
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Protected Fields</span>
                            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400">
                                <Lock className="w-5 h-5" />
                            </div>
                        </div>
                        <div className="mt-4">
                            <div className="text-2xl font-bold text-white">{stats.metrics.userEncryptedFieldsCount}</div>
                            <div className="text-xs text-amber-400 font-mono mt-1">Active Encrypted Fields</div>
                        </div>
                    </motion.div>
                </div>
            )}

            {/* Encryption Schema Details */}
            {stats && (
                <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-md space-y-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Lock className="w-5 h-5 text-indigo-400" />
                        Configured CSFLE Field Encryption Schema
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {stats.encryptedCollections.map((col, idx) => (
                            <div key={idx} className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                                <div>
                                    <div className="text-sm font-mono font-bold text-indigo-300">{col.name}</div>
                                    <div className="text-xs text-slate-400 mt-1">
                                        Encrypted Fields: <span className="text-white font-mono">{col.fields.join(", ")}</span>
                                    </div>
                                </div>
                                <span className="text-[10px] px-2 py-1 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 uppercase font-mono">
                                    CSFLE Schema
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Audit Log Timeline */}
            <div className="rounded-2xl bg-slate-900/60 border border-slate-800 p-6 backdrop-blur-md space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                        <Activity className="w-5 h-5 text-emerald-400" />
                        Security Audit Logs ({logs.length})
                    </h2>
                    <span className="text-xs text-slate-400">Sorted by newest first</span>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs border-collapse">
                        <thead>
                            <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider font-semibold">
                                <th className="py-3 px-4">Event Action</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4">Details</th>
                                <th className="py-3 px-4">Client IP</th>
                                <th className="py-3 px-4">Timestamp</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60 text-slate-300">
                            {logs.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-8 text-center text-slate-500">
                                        No audit logs recorded yet.
                                    </td>
                                </tr>
                            ) : (
                                logs.map((log) => (
                                    <tr key={log._id} className="hover:bg-slate-800/40 transition-colors">
                                        <td className="py-3 px-4 font-semibold text-white">
                                            {formatActionName(log.action)}
                                        </td>
                                        <td className="py-3 px-4">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                                    log.status === "SUCCESS"
                                                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                                        : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                                                }`}
                                            >
                                                {log.status === "SUCCESS" ? (
                                                    <CheckCircle2 className="w-3 h-3" />
                                                ) : (
                                                    <XCircle className="w-3 h-3" />
                                                )}
                                                {log.status}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-slate-300 max-w-xs truncate">
                                            {log.details || "-"}
                                        </td>
                                        <td className="py-3 px-4 font-mono text-slate-400">
                                            {log.ipAddress}
                                        </td>
                                        <td className="py-3 px-4 text-slate-400 flex items-center gap-1.5">
                                            <Clock className="w-3.5 h-3.5 text-slate-500" />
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
