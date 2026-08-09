import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "./ui/Button";
import { Input } from "./ui/Input";
import { X } from "lucide-react";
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
        if (!title.trim() || !description.trim()) return;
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
                        className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs"
                    />
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.97, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.97, y: 10 }}
                            className="pointer-events-auto w-full max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                                <h2 className="text-lg font-bold text-slate-900">
                                    {initialData ? "Edit Item" : "New Encrypted Item"}
                                </h2>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={onClose}
                                    className="h-8 w-8 rounded-md hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                                >
                                    <X className="h-4 w-4" />
                                </Button>
                            </div>

                            <div className="space-y-5">
                                {/* Title Field + Real Toggle Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-900">
                                            Title <span className="text-rose-500">*</span>
                                        </label>
                                        <label className="relative inline-flex items-center cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={encryptTitle}
                                                onChange={(e) => setEncryptTitle(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                                            <span className="ml-2.5 text-xs font-mono text-slate-700 font-semibold">
                                                {encryptTitle ? "Encrypt Title" : "Plain Title"}
                                            </span>
                                        </label>
                                    </div>
                                    <Input
                                        placeholder="Enter item title..."
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="h-10 bg-slate-50 border-slate-300 text-slate-900 text-sm placeholder:text-slate-400 focus-visible:ring-emerald-600"
                                    />
                                </div>

                                {/* Description Field + Real Toggle Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-900">
                                            Description <span className="text-rose-500">*</span>
                                        </label>
                                        <label className="relative inline-flex items-center cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={encryptDescription}
                                                onChange={(e) => setEncryptDescription(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                                            <span className="ml-2.5 text-xs font-mono text-slate-700 font-semibold">
                                                {encryptDescription ? "Encrypt Desc" : "Plain Desc"}
                                            </span>
                                        </label>
                                    </div>
                                    <textarea
                                        className="flex min-h-[90px] w-full rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600"
                                        placeholder="Add description..."
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                    />
                                </div>

                                {/* Secret Note Field + Real Toggle Switch */}
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-900">
                                            Secret Note <span className="text-slate-500 font-normal text-xs">(Optional)</span>
                                        </label>
                                        <label className="relative inline-flex items-center cursor-pointer select-none">
                                            <input
                                                type="checkbox"
                                                checked={encryptSecretNote}
                                                onChange={(e) => setEncryptSecretNote(e.target.checked)}
                                                className="sr-only peer"
                                            />
                                            <div className="w-9 h-5 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-600"></div>
                                            <span className="ml-2.5 text-xs font-mono text-slate-700 font-semibold">
                                                {encryptSecretNote ? "Encrypt Note" : "Plain Note"}
                                            </span>
                                        </label>
                                    </div>
                                    <textarea
                                        className="flex min-h-[75px] w-full rounded-md border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-emerald-600 font-mono"
                                        placeholder="Add confidential notes..."
                                        value={secretNote}
                                        onChange={(e) => setSecretNote(e.target.value)}
                                    />
                                </div>

                                {/* Form Actions */}
                                <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={onClose}
                                        className="text-slate-600 hover:text-slate-900 hover:bg-slate-100 text-sm px-4 h-9 rounded-md"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={handleSubmit}
                                        disabled={!title.trim() || !description.trim()}
                                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 h-9 rounded-md shadow-xs"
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
