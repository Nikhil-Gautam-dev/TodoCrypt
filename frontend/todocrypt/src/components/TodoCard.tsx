import type { Todo } from "../api/todos";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { Check, Edit2, Trash2, Undo2, ShieldCheck, Lock, Unlock, KeyRound } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
    todo: Todo;
    onEdit: () => void;
    onDelete: () => void;
    onToggle: () => void;
    onInspect?: () => void;
}

export default function TodoCard({ todo, onEdit, onDelete, onToggle, onInspect }: Props) {
    const config = todo.encryptionConfig || {
        encryptTitle: true,
        encryptDescription: true,
        encryptSecretNote: true,
    };

    return (
        <Card className={cn(
            "w-full transition-all duration-300 group border-white/5 bg-zinc-900/40 backdrop-blur-md hover:border-indigo-500/30 hover:bg-zinc-900/60 hover:shadow-xl hover:shadow-indigo-500/5 hover:-translate-y-1 flex flex-col justify-between",
            todo.completed && "opacity-60 grayscale-[0.5] hover:opacity-100 hover:grayscale-0"
        )}>
            <div>
                <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-4">
                        <CardTitle className={cn(
                            "text-lg font-semibold leading-tight text-white/90 transition-all flex items-center gap-2",
                            todo.completed && "line-through text-white/50"
                        )}>
                            <span>{todo.title}</span>
                            <span title={config.encryptTitle ? "Title Encrypted with AES-256" : "Title stored as Plaintext"}>
                                {config.encryptTitle ? (
                                    <Lock className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                                ) : (
                                    <Unlock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                                )}
                            </span>
                        </CardTitle>
                        <Badge variant={todo.completed ? "secondary" : "default"} className={cn(
                            "ml-auto shrink-0 transition-colors",
                            todo.completed
                                ? "bg-white/10 text-white/60 hover:bg-white/20"
                                : "bg-indigo-500/20 text-indigo-300 hover:bg-indigo-500/30 border-transparent"
                        )}>
                            {todo.completed ? "Done" : "Active"}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="space-y-3">
                    <CardDescription className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                        {todo.description}
                    </CardDescription>

                    {todo.secretNote && (
                        <div className="p-2.5 rounded-lg bg-indigo-950/40 border border-indigo-900/40 text-xs text-indigo-200 font-mono space-y-1">
                            <div className="flex items-center space-x-1.5 text-[10px] text-indigo-400 font-semibold uppercase tracking-wider">
                                <KeyRound className="w-3 h-3" />
                                <span>Secret Note</span>
                                <span title={config.encryptSecretNote ? "Secret Note Encrypted" : "Secret Note Plaintext"}>
                                    {config.encryptSecretNote ? (
                                        <Lock className="w-3 h-3 text-emerald-400" />
                                    ) : (
                                        <Unlock className="w-3 h-3 text-slate-400" />
                                    )}
                                </span>
                            </div>
                            <p className="line-clamp-2 break-all">{todo.secretNote}</p>
                        </div>
                    )}

                    {/* Encryption Status Badges */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 text-[10px] font-mono">
                        <span className={`px-2 py-0.5 rounded border ${config.encryptTitle ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/20" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
                            Title: {config.encryptTitle ? "🔒 AES-256" : "🔓 Plain"}
                        </span>
                        <span className={`px-2 py-0.5 rounded border ${config.encryptDescription ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/20" : "bg-slate-800 text-slate-400 border-slate-700"}`}>
                            Desc: {config.encryptDescription ? "🔒 AES-256" : "🔓 Plain"}
                        </span>
                    </div>
                </CardContent>
            </div>

            <CardFooter className="flex justify-end gap-1 pt-2 border-t border-white/5 mt-auto">
                {onInspect && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onInspect}
                        className="h-8 w-8 p-0 rounded-full hover:bg-emerald-500/20 hover:text-emerald-400 text-emerald-500/80 transition-colors"
                        title="Inspect MongoDB Ciphertext"
                    >
                        <ShieldCheck className="h-4 w-4" />
                    </Button>
                )}

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onToggle}
                    className={cn(
                        "h-8 w-8 p-0 rounded-full hover:bg-indigo-500/20 hover:text-indigo-400 transition-colors",
                        todo.completed && "text-yellow-500 hover:text-yellow-400 hover:bg-yellow-500/10"
                    )}
                    title={todo.completed ? "Mark undo" : "Mark complete"}
                >
                    {todo.completed ? <Undo2 className="h-4 w-4" /> : <Check className="h-4 w-4" />}
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onEdit}
                    className="h-8 w-8 p-0 rounded-full hover:bg-blue-500/20 hover:text-blue-500 transition-colors"
                >
                    <Edit2 className="h-4 w-4" />
                </Button>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={onDelete}
                    className="h-8 w-8 p-0 rounded-full hover:bg-red-500/20 hover:text-red-500 transition-colors"
                >
                    <Trash2 className="h-4 w-4" />
                </Button>
            </CardFooter>
        </Card>
    );
}
