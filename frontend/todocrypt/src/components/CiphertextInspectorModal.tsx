import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Database, Cpu, X, Copy, Check, Lock, RefreshCw, AlertCircle } from "lucide-react";
import { SecurityAPI } from "../api/security";
import type { RawTodoComparison } from "../api/security";

interface CiphertextInspectorModalProps {
    todoId: string;
    isOpen: boolean;
    onClose: () => void;
}

export const CiphertextInspectorModal: React.FC<CiphertextInspectorModalProps> = ({
    todoId,
    isOpen,
    onClose,
}) => {
    const [data, setData] = useState<RawTodoComparison | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState<boolean>(false);
    const [activeTab, setActiveTab] = useState<"split" | "raw" | "decrypted">("split");

    const fetchComparisonData = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await SecurityAPI.getRawTodo(todoId);
            setData(res.data);
        } catch (err: any) {
            setError(err.response?.data?.message || "Failed to load raw ciphertext comparison");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen && todoId) {
            fetchComparisonData();
        }
    }, [isOpen, todoId]);

    const handleCopyRaw = () => {
        if (data) {
            navigator.clipboard.writeText(JSON.stringify(data.rawCiphertext, null, 2));
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 20 }}
                    transition={{ duration: 0.2 }}
                    className="relative w-full max-w-5xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80">
                        <div className="flex items-center space-x-3">
                            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                                <ShieldCheck className="w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                    MongoDB CSFLE Ciphertext Inspector
                                    <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                        mirage-encryption
                                    </span>
                                </h3>
                                <p className="text-xs text-slate-400">
                                    Compare raw encrypted MongoDB binary storage vs auto-decrypted application state
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={fetchComparisonData}
                                disabled={loading}
                                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                                title="Refresh data"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Explanatory Banner */}
                    <div className="px-6 py-3 bg-indigo-950/40 border-b border-indigo-900/30 flex items-start space-x-3">
                        <Lock className="w-5 h-5 text-indigo-400 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-indigo-200/90 leading-relaxed">
                            <strong className="text-indigo-300 font-semibold">How it works: </strong>
                            The left view directly queries MongoDB without CSFLE decryption, revealing the raw{" "}
                            <code className="text-emerald-300 font-mono">BinData(subType 6)</code> ciphertext. The right view displays the transparently decrypted output processed by <span className="underline decoration-indigo-400">mirage-encryption</span> in Node.js.
                        </div>
                    </div>

                    {/* Controls Bar */}
                    <div className="flex items-center justify-between px-6 py-2.5 bg-slate-900/50 border-b border-slate-800 text-xs">
                        <div className="flex items-center space-x-2">
                            <span className="text-slate-400 font-medium">View Mode:</span>
                            <button
                                onClick={() => setActiveTab("split")}
                                className={`px-3 py-1 rounded-md transition-all font-medium ${
                                    activeTab === "split"
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                                }`}
                            >
                                Side-by-Side
                            </button>
                            <button
                                onClick={() => setActiveTab("raw")}
                                className={`px-3 py-1 rounded-md transition-all font-medium ${
                                    activeTab === "raw"
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                                }`}
                            >
                                Raw BSON Only
                            </button>
                            <button
                                onClick={() => setActiveTab("decrypted")}
                                className={`px-3 py-1 rounded-md transition-all font-medium ${
                                    activeTab === "decrypted"
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-400 hover:text-white hover:bg-slate-800"
                                }`}
                            >
                                Decrypted Only
                            </button>
                        </div>
                        <button
                            onClick={handleCopyRaw}
                            disabled={!data}
                            className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-colors"
                        >
                            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                            <span>{copied ? "Copied Raw BSON" : "Copy Raw Ciphertext"}</span>
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto p-6 min-h-[350px]">
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center py-16 text-slate-400 space-y-3">
                                <RefreshCw className="w-8 h-8 animate-spin text-indigo-500" />
                                <p className="text-sm">Fetching raw BSON & decrypted documents from MongoDB...</p>
                            </div>
                        ) : error ? (
                            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center space-x-3">
                                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                <div>
                                    <h4 className="font-semibold text-sm">Error Loading Ciphertext</h4>
                                    <p className="text-xs text-red-300/80">{error}</p>
                                </div>
                            </div>
                        ) : data ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
                                {/* Left Pane: Raw Encrypted BSON */}
                                {(activeTab === "split" || activeTab === "raw") && (
                                    <div className={`flex flex-col rounded-xl border border-slate-800 bg-slate-950 overflow-hidden ${activeTab === "raw" ? "md:col-span-2" : ""}`}>
                                        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                                            <div className="flex items-center space-x-2 text-rose-400">
                                                <Database className="w-4 h-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">
                                                    Raw MongoDB Storage (Ciphertext)
                                                </span>
                                            </div>
                                            <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 border border-rose-500/20 font-mono">
                                                Unencrypted Client Read
                                            </span>
                                        </div>
                                        <div className="p-4 overflow-x-auto font-mono text-xs text-slate-300 leading-relaxed max-h-[450px]">
                                            <pre className="whitespace-pre-wrap break-all">
                                                {JSON.stringify(data.rawCiphertext, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}

                                {/* Right Pane: Decrypted Application View */}
                                {(activeTab === "split" || activeTab === "decrypted") && (
                                    <div className={`flex flex-col rounded-xl border border-slate-800 bg-slate-950 overflow-hidden ${activeTab === "decrypted" ? "md:col-span-2" : ""}`}>
                                        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800">
                                            <div className="flex items-center space-x-2 text-emerald-400">
                                                <Cpu className="w-4 h-4" />
                                                <span className="text-xs font-bold uppercase tracking-wider">
                                                    Application State (Auto-Decrypted)
                                                </span>
                                            </div>
                                            <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono">
                                                mirage-encryption Active
                                            </span>
                                        </div>
                                        <div className="p-4 overflow-x-auto font-mono text-xs text-slate-300 leading-relaxed max-h-[450px]">
                                            <pre className="whitespace-pre-wrap break-all">
                                                {JSON.stringify(data.decrypted, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : null}
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-3 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between text-xs text-slate-400">
                        <span>Encrypted Fields: <strong className="text-indigo-400 font-mono">title, description</strong></span>
                        <button
                            onClick={onClose}
                            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-medium transition-colors"
                        >
                            Close Inspector
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
