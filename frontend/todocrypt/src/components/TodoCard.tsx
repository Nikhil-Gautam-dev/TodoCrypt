import type { Todo } from "../api/todos";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { Check, Edit2, Trash2, Undo2, Database } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
    todo: Todo;
    xrayMode?: boolean;
    onEdit: () => void;
    onDelete: () => void;
    onToggle: () => void;
    onInspect?: () => void;
}

export default function TodoCard({ todo, xrayMode = false, onEdit, onDelete, onToggle, onInspect }: Props) {
    const config = todo.encryptionConfig || {
        encryptTitle: true,
        encryptDescription: true,
        encryptSecretNote: true,
    };

    // Helper to generate realistic BSON BinData string representations for X-Ray mode
    const getBsonDisplay = (text: string, isEncrypted: boolean) => {
        if (!isEncrypted) return text;
        const hash = Array.from(text).reduce((acc, char) => (acc * 31 + char.charCodeAt(0)) % 1000000007, 42);
        const mockBase64 = btoa(`mirage_enc_${hash}_${text.length}`).substring(0, 24);
        return `BinData(6, "${mockBase64}...")`;
    };

    return (
        <Card className={cn(
            "w-full transition-all border flex flex-col justify-between rounded-xl overflow-hidden shadow-xs",
            xrayMode
                ? "bg-white border-amber-300 border-t-4 border-t-amber-500 shadow-sm"
                : "bg-white border-slate-200 hover:border-slate-300",
            todo.completed && "opacity-60"
        )}>
            {/* X-Ray Mode Banner Header */}
            {xrayMode && (
                <div className="bg-amber-50/80 px-4 py-2 border-b border-amber-200 flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center space-x-1.5 text-amber-900 font-bold">
                        <Database className="w-3.5 h-3.5 text-amber-600" />
                        <span>MongoDB Raw Storage View</span>
                    </div>
                    <span className="text-[10px] text-amber-900 font-bold bg-amber-100 px-2 py-0.5 rounded border border-amber-300">
                        BinData Subtype 6
                    </span>
                </div>
            )}

            <div className="p-6 space-y-4">
                <CardHeader className="p-0">
                    <div className="flex items-start justify-between gap-3">
                        <CardTitle className={cn(
                            "text-lg font-bold leading-snug text-slate-900",
                            xrayMode && "font-mono text-amber-950 text-sm break-all font-semibold bg-amber-50/70 p-2.5 rounded-md border border-amber-200",
                            todo.completed && "line-through text-slate-400 font-medium"
                        )}>
                            {xrayMode ? getBsonDisplay(todo.title, config.encryptTitle) : todo.title}
                        </CardTitle>
                        <Badge variant={todo.completed ? "secondary" : "default"} className={cn(
                            "ml-auto shrink-0 text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider",
                            todo.completed
                                ? "bg-slate-100 text-slate-600 border border-slate-200"
                                : xrayMode
                                ? "bg-amber-100 text-amber-900 border border-amber-300"
                                : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        )}>
                            {todo.completed ? "Done" : "Active"}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                    <CardDescription className={cn(
                        "text-sm leading-relaxed line-clamp-4 font-normal text-slate-600",
                        xrayMode && "font-mono text-amber-950 text-xs break-all bg-amber-50/60 p-3 rounded-lg border border-amber-200"
                    )}>
                        {xrayMode ? getBsonDisplay(todo.description, config.encryptDescription) : todo.description}
                    </CardDescription>

                    {todo.secretNote && (
                        <div className={cn(
                            "p-3.5 rounded-lg border text-sm font-mono space-y-1.5",
                            xrayMode
                                ? "bg-amber-50/60 border-amber-200 text-amber-950"
                                : "bg-slate-100 border-slate-200 text-slate-900"
                        )}>
                            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
                                <span className={xrayMode ? "text-amber-900 font-bold" : "text-slate-600"}>Secret Note</span>
                                <span className={config.encryptSecretNote ? (xrayMode ? "text-amber-900 font-bold" : "text-emerald-800 font-bold") : "text-slate-600"}>
                                    {config.encryptSecretNote ? "Encrypted" : "Plaintext"}
                                </span>
                            </div>
                            <p className="line-clamp-2 break-all text-xs font-medium">
                                {xrayMode ? getBsonDisplay(todo.secretNote, config.encryptSecretNote) : todo.secretNote}
                            </p>
                        </div>
                    )}

                    {/* Encryption Status Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
                        <span className={cn(
                            "px-2.5 py-1 rounded border font-medium",
                            config.encryptTitle
                                ? (xrayMode ? "bg-amber-100 text-amber-900 border-amber-300 font-bold" : "bg-emerald-50 text-emerald-800 border-emerald-200")
                                : "bg-slate-100 text-slate-600 border-slate-200"
                        )}>
                            Title: {config.encryptTitle ? "Encrypted" : "Plain"}
                        </span>
                        <span className={cn(
                            "px-2.5 py-1 rounded border font-medium",
                            config.encryptDescription
                                ? (xrayMode ? "bg-amber-100 text-amber-900 border-amber-300 font-bold" : "bg-emerald-50 text-emerald-800 border-emerald-200")
                                : "bg-slate-100 text-slate-600 border-slate-200"
                        )}>
                            Desc: {config.encryptDescription ? "Encrypted" : "Plain"}
                        </span>
                    </div>
                </CardContent>
            </div>

            <CardFooter className={cn(
                "flex justify-end items-center gap-2 px-6 py-3 border-t mt-auto bg-slate-50 border-slate-200"
            )}>
                {onInspect && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onInspect}
                        className={cn(
                            "h-8 px-3 rounded-md text-xs font-bold flex items-center transition-colors shadow-2xs",
                            xrayMode
                                ? "bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 hover:text-amber-950"
                                : "bg-emerald-50 hover:bg-emerald-100 text-emerald-900 hover:text-emerald-950 border border-emerald-300"
                        )}
                        title="Inspect Full Side-by-Side BSON JSON"
                    >
                        <span>Inspect Raw BSON</span>
                    </Button>
                )}

                <div className="ml-auto flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onToggle}
                        className={cn(
                            "h-8 w-8 p-0 rounded-md hover:bg-slate-200 text-slate-700 hover:text-slate-900 transition-colors",
                            todo.completed && "text-amber-700 hover:bg-amber-100 hover:text-amber-900"
                        )}
                        title={todo.completed ? "Mark undo" : "Mark complete"}
                    >
                        {todo.completed ? <Undo2 className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onEdit}
                        className="h-8 w-8 p-0 rounded-md hover:bg-slate-200 text-slate-700 hover:text-slate-900 transition-colors"
                        title="Edit item"
                    >
                        <Edit2 className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onDelete}
                        className="h-8 w-8 p-0 rounded-md hover:bg-rose-100 text-rose-700 hover:text-rose-900 transition-colors"
                        title="Delete item"
                    >
                        <Trash2 className="h-4 w-4" />
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}
