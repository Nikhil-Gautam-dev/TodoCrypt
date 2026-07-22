import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { X, Lock, Unlock, Shield } from "lucide-react";
import type { TodoPayload, EncryptionConfig } from "../api/todos";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: TodoPayload) => void;
    initialData?: {
        title: string;
        description: string;
        secretNote?: string;
        encryptionConfig?: EncryptionConfig;
    };
}

export default function TodoModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
}: Props) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [secretNote, setSecretNote] = useState("");
    
    // Per-field encryption toggles (defaults to all ON)
    const [encryptTitle, setEncryptTitle] = useState(true);
    const [encryptDescription, setEncryptDescription] = useState(true);
    const [encryptSecretNote, setEncryptSecretNote] = useState(true);

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title || "");
            setDescription(initialData.description || "");
            setSecretNote(initialData.secretNote || "");
            if (initialData.encryptionConfig) {
                setEncryptTitle(initialData.encryptionConfig.encryptTitle);
                setEncryptDescription(initialData.encryptionConfig.encryptDescription);
                setEncryptSecretNote(initialData.encryptionConfig.encryptSecretNote);
            }
        } else {
            setTitle("");
            setDescription("");
            setSecretNote("");
            setEncryptTitle(true);
            setEncryptDescription(true);
            setEncryptSecretNote(true);
        }
    }, [initialData, isOpen]);

    const handleSubmit = () => {
        if (!title.trim()) return;
        onSubmit({
            title,
            description,
            secretNote: secretNote.trim() ? secretNote : undefined,
            encryptionConfig: {
                encryptTitle,
                encryptDescription,
                encryptSecretNote,
            },
        });
        onClose();
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md"
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="pointer-events-auto w-full max-w-lg rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                                <div>
                                    <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                                        <Shield className="w-5 h-5 text-indigo-400" />
                                        {initialData ? "Edit Encrypted Item" : "New Encrypted Item"}
                                    </h2>
                                    <p className="text-xs text-slate-400 mt-1">
                                        Select which fields to encrypt with AES-256-GCM before saving to MongoDB
                                    </p>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="rounded-full hover:bg-slate-800 text-slate-400 hover:text-white"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-5">
                                {/* Title Field + Encryption Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                                            Title *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setEncryptTitle(!encryptTitle)}
                                            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
                                                encryptTitle
                                                    ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                                                    : "bg-slate-800 text-slate-400 border-slate-700"
                                            }`}
                                        >
                                            {encryptTitle ? <Lock className="w-3 h-3 text-indigo-400" /> : <Unlock className="w-3 h-3" />}
                                            <span>{encryptTitle ? "🔒 ENCRYPTED" : "🔓 PLAINTEXT"}</span>
                                        </button>
                                    </div>
                                    <Input
                                        placeholder="Enter title..."
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="bg-slate-950 border-slate-800 text-white placeholder:text-slate-500 focus-visible:ring-indigo-500"
                                    />
                                </div>

                                {/* Description Field + Encryption Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                                            Description *
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setEncryptDescription(!encryptDescription)}
                                            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
                                                encryptDescription
                                                    ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                                                    : "bg-slate-800 text-slate-400 border-slate-700"
                                            }`}
                                        >
                                            {encryptDescription ? <Lock className="w-3 h-3 text-indigo-400" /> : <Unlock className="w-3 h-3" />}
                                            <span>{encryptDescription ? "🔒 ENCRYPTED" : "🔓 PLAINTEXT"}</span>
                                        </button>
                                    </div>
                                    <textarea
                                        className="flex min-h-[90px] w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                                        placeholder="Add description details..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>

                                {/* Secret Note Field + Encryption Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                                            Secret Note (Optional)
                                        </label>
                                        <button
                                            type="button"
                                            onClick={() => setEncryptSecretNote(!encryptSecretNote)}
                                            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-mono transition-all border ${
                                                encryptSecretNote
                                                    ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/30"
                                                    : "bg-slate-800 text-slate-400 border-slate-700"
                                            }`}
                                        >
                                            {encryptSecretNote ? <Lock className="w-3 h-3 text-indigo-400" /> : <Unlock className="w-3 h-3" />}
                                            <span>{encryptSecretNote ? "🔒 ENCRYPTED" : "🔓 PLAINTEXT"}</span>
                                        </button>
                                    </div>
                                    <textarea
                                        className="flex min-h-[70px] w-full rounded-md border border-slate-800 bg-slate-950 px-3 py-2 text-sm text-white placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 font-mono text-xs"
                                        placeholder="Add confidential notes or secret keys..."
                                        value={secretNote}
                                        onChange={(e) => setSecretNote(e.target.value)}
                                    />
                                </div>

                                {/* Security Info Box */}
                                <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-900/30 text-xs text-indigo-300/80 flex items-center space-x-2">
                                    <Shield className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                                    <span>
                                        Fields toggled <strong>ENCRYPTED</strong> will be converted to MongoDB Binary Subtype 6 ciphertext before storage.
                                    </span>
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end gap-3 pt-2">
                                    <Button
                                        variant="ghost"
                                        onClick={onClose}
                                        className="text-slate-400 hover:text-white hover:bg-slate-800"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={handleSubmit}
                                        disabled={!title.trim() || !description.trim()}
                                        className="bg-indigo-600 hover:bg-indigo-500 text-white font-medium shadow-lg shadow-indigo-600/25"
                                    >
                                        {initialData ? "Save Changes" : "Save Item"}
                                    </Button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </>
            )}
        </AnimatePresence>
    );
}
