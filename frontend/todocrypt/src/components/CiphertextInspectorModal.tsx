import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, RefreshCw, Lock, Unlock, Database, Cpu, ArrowRight } from "lucide-react";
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
                <motion.div
                    initial={{ opacity: 0, scale: 0.97, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.97, y: 10 }}
                    transition={{ duration: 0.15 }}
                    className="relative w-full max-w-5xl max-h-[92vh] bg-white border border-[#E2E8F0] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
                >
                    {/* Header */}
                    <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                        <div>
                            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                                MongoDB Client-Side Encryption Inspector
                                <span className="text-xs px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-800 font-mono border border-emerald-200 font-bold">
                                    mirage-encryption
                                </span>
                            </h3>
                            <p className="text-xs text-slate-600 mt-0.5">
                                Proving zero-trust data protection: MongoDB Database Storage vs Application Decrypted Output
                            </p>
                        </div>
                        <div className="flex items-center space-x-1.5">
                            <button
                                onClick={fetchComparisonData}
                                disabled={loading}
                                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                                title="Refresh data"
                            >
                                <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
                            </button>
                            <button
                                onClick={onClose}
                                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* How It Works Explainer Banner */}
                    <div className="bg-slate-100/80 px-6 py-3 border-b border-[#E2E8F0] flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                            <Database className="w-4 h-4 text-amber-600 shrink-0" />
                            <span><strong>1. Database Layer:</strong> Data is stored as raw binary ciphertext (<code className="bg-slate-200 px-1 py-0.5 rounded text-amber-800 font-mono">BinData Subtype 6</code>).</span>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400 hidden md:block shrink-0" />
                        <div className="flex items-center gap-2 text-slate-700 font-medium">
                            <Cpu className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span><strong>2. Application Layer:</strong> Node.js driver automatically decrypts data in-memory using <code className="bg-emerald-50 px-1 py-0.5 rounded text-emerald-800 font-mono">mirage-encryption</code>.</span>
                        </div>
                    </div>

                    {/* View Controls & Copy Button */}
                    <div className="flex items-center justify-between px-6 py-2.5 bg-slate-50 border-b border-[#E2E8F0] text-xs">
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setActiveTab("split")}
                                className={`px-3 py-1 rounded-md text-xs transition-colors font-semibold ${
                                    activeTab === "split"
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                                }`}
                            >
                                Side-by-Side View
                            </button>
                            <button
                                onClick={() => setActiveTab("raw")}
                                className={`px-3 py-1 rounded-md text-xs transition-colors font-semibold ${
                                    activeTab === "raw"
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                                }`}
                            >
                                Raw MongoDB Storage Only
                            </button>
                            <button
                                onClick={() => setActiveTab("decrypted")}
                                className={`px-3 py-1 rounded-md text-xs transition-colors font-semibold ${
                                    activeTab === "decrypted"
                                        ? "bg-emerald-600 text-white shadow-xs"
                                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200"
                                }`}
                            >
                                Decrypted App Output Only
                            </button>
                        </div>
                        <button
                            onClick={handleCopyRaw}
                            disabled={!data}
                            className="px-3.5 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 text-xs transition-colors font-semibold border border-slate-300 shadow-xs"
                        >
                            {copied ? "Copied BSON" : "Copy Raw BSON JSON"}
                        </button>
                    </div>

                    {/* Main Content Code Comparison Area */}
                    <div className="flex-1 overflow-y-auto p-6 min-h-[340px] bg-[#F8FAFC]">
                        {loading ? (
                            <div className="h-full flex flex-col items-center justify-center py-16 text-slate-500 space-y-3">
                                <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                                <p className="text-sm font-medium">Fetching BSON comparison from MongoDB driver...</p>
                            </div>
                        ) : error ? (
                            <div className="p-4 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                                {error}
                            </div>
                        ) : data ? (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 h-full">
                                {/* Left Pane: Raw Encrypted BSON Storage */}
                                {(activeTab === "split" || activeTab === "raw") && (
                                    <div className={`flex flex-col rounded-xl border border-slate-800 bg-[#0F172A] overflow-hidden ${activeTab === "raw" ? "md:col-span-2" : ""}`}>
                                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1E293B] border-b border-slate-800 text-xs">
                                            <div className="flex items-center space-x-2 text-amber-400 font-bold">
                                                <Lock className="w-4 h-4 text-amber-400" />
                                                <span>Raw MongoDB Storage (Encrypted on Disk)</span>
                                            </div>
                                            <span className="text-[10px] text-amber-300 font-mono font-bold bg-amber-500/15 px-2 py-0.5 rounded border border-amber-500/30">
                                                BinData Subtype 6
                                            </span>
                                        </div>
                                        <div className="p-4 font-mono text-xs text-slate-100 leading-relaxed overflow-x-auto max-h-[380px]">
                                            <pre className="whitespace-pre-wrap break-all text-amber-200/90 font-medium">
                                                {JSON.stringify(data.rawCiphertext, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}

                                {/* Right Pane: Decrypted Application State */}
                                {(activeTab === "split" || activeTab === "decrypted") && (
                                    <div className={`flex flex-col rounded-xl border border-slate-800 bg-[#0F172A] overflow-hidden ${activeTab === "decrypted" ? "md:col-span-2" : ""}`}>
                                        <div className="flex items-center justify-between px-4 py-2.5 bg-[#1E293B] border-b border-slate-800 text-xs">
                                            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                                                <Unlock className="w-4 h-4 text-emerald-400" />
                                                <span>Application State (Decrypted In-Memory)</span>
                                            </div>
                                            <span className="text-[10px] text-emerald-300 font-mono font-bold bg-emerald-500/15 px-2 py-0.5 rounded border border-emerald-500/30">
                                                Auto Decrypted
                                            </span>
                                        </div>
                                        <div className="p-4 font-mono text-xs text-slate-100 leading-relaxed overflow-x-auto max-h-[380px]">
                                            <pre className="whitespace-pre-wrap break-all text-emerald-300/90 font-medium">
                                                {JSON.stringify(data.decrypted, null, 2)}
                                            </pre>
                                        </div>
                                    </div>
                                )}
                            </div>
                        ) : null}
                    </div>

                    {/* Explainer Footer */}
                    <div className="px-6 py-3 border-t border-[#E2E8F0] bg-[#F8FAFC] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600">
                        <div>
                            💡 <strong>Security Note:</strong> Even if an attacker gains full read access to MongoDB, encrypted fields remain unreadable ciphertext.
                        </div>
                        <button
                            onClick={onClose}
                            className="px-4 py-1.5 rounded-md bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold transition-colors self-end sm:self-auto"
                        >
                            Close Inspector
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
