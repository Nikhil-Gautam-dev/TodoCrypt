import type { Todo } from "../api/todos";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { Check, Edit2, Trash2, Undo2 } from "lucide-react";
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
            "w-full transition-all border border-slate-200 bg-white hover:border-slate-300 flex flex-col justify-between rounded-xl overflow-hidden shadow-xs",
            todo.completed && "opacity-60"
        )}>
            <div className="p-6 space-y-4">
                <CardHeader className="p-0">
                    <div className="flex items-start justify-between gap-3">
                        <CardTitle className={cn(
                            "text-lg font-bold leading-snug text-slate-900",
                            todo.completed && "line-through text-slate-400 font-medium"
                        )}>
                            {todo.title}
                        </CardTitle>
                        <Badge variant={todo.completed ? "secondary" : "default"} className={cn(
                            "ml-auto shrink-0 text-xs px-2.5 py-0.5 rounded font-mono font-bold uppercase tracking-wider",
                            todo.completed
                                ? "bg-slate-100 text-slate-600 border border-slate-200"
                                : "bg-emerald-50 text-emerald-800 border border-emerald-200"
                        )}>
                            {todo.completed ? "Done" : "Active"}
                        </Badge>
                    </div>
                </CardHeader>

                <CardContent className="p-0 space-y-4">
                    <CardDescription className="text-sm text-slate-600 leading-relaxed line-clamp-4 font-normal">
                        {todo.description}
                    </CardDescription>

                    {todo.secretNote && (
                        <div className="p-3.5 rounded-lg bg-slate-100 border border-slate-200 text-sm font-mono space-y-1.5">
                            <div className="flex items-center justify-between text-xs text-slate-600 font-semibold uppercase tracking-wider">
                                <span>Secret Note</span>
                                <span className={config.encryptSecretNote ? "text-emerald-800 font-bold" : "text-slate-600"}>
                                    {config.encryptSecretNote ? "Encrypted" : "Plaintext"}
                                </span>
                            </div>
                            <p className="line-clamp-2 break-all text-slate-900 text-sm font-medium">{todo.secretNote}</p>
                        </div>
                    )}

                    {/* Encryption Status Badges */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-mono">
                        <span className={`px-2.5 py-1 rounded border font-medium ${config.encryptTitle ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                            Title: {config.encryptTitle ? "Encrypted" : "Plain"}
                        </span>
                        <span className={`px-2.5 py-1 rounded border font-medium ${config.encryptDescription ? "bg-emerald-50 text-emerald-800 border-emerald-200" : "bg-slate-100 text-slate-600 border-slate-200"}`}>
                            Desc: {config.encryptDescription ? "Encrypted" : "Plain"}
                        </span>
                    </div>
                </CardContent>
            </div>

            <CardFooter className="flex justify-end items-center gap-2 px-6 py-3 bg-slate-50 border-t border-slate-200 mt-auto">
                {onInspect && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onInspect}
                        className="h-8 px-3 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-900 hover:text-emerald-950 border border-emerald-300 text-xs font-bold flex items-center transition-colors"
                        title="Inspect MongoDB Ciphertext"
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
