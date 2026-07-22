import type { Todo } from "../api/todos";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "./ui/Card";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";
import { Check, Edit2, Trash2, Undo2, Calendar, ShieldCheck } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
    todo: Todo;
    onEdit: () => void;
    onDelete: () => void;
    onToggle: () => void;
    onInspect?: () => void;
}

export default function TodoCard({ todo, onEdit, onDelete, onToggle, onInspect }: Props) {
    return (
        <Card className={cn(
            "w-full transition-all duration-300 group border-white/5 bg-zinc-900/40 backdrop-blur-md hover:border-primary/20 hover:bg-zinc-900/60 hover:shadow-xl hover:shadow-primary/5 hover:-translate-y-1",
            todo.completed && "opacity-60 grayscale-[0.5] hover:opacity-100 hover:grayscale-0"
        )}>
            <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-4">
                    <CardTitle className={cn(
                        "text-lg font-semibold leading-tight text-white/90 transition-all",
                        todo.completed && "line-through text-white/50"
                    )}>
                        {todo.title}
                    </CardTitle>
                    <Badge variant={todo.completed ? "secondary" : "default"} className={cn(
                        "ml-auto shrink-0 transition-colors",
                        todo.completed
                            ? "bg-white/10 text-white/60 hover:bg-white/20"
                            : "bg-primary/20 text-primary hover:bg-primary/30 border-transparent"
                    )}>
                        {todo.completed ? "Done" : "Active"}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent>
                <CardDescription className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                    {todo.description}
                </CardDescription>

                {/* Placeholder for future metadata like due date */}
                <div className="mt-4 flex items-center gap-3 text-xs text-muted-foreground/50">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Today</span>
                    </div>
                </div>
            </CardContent>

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
                        "h-8 w-8 p-0 rounded-full hover:bg-primary/20 hover:text-primary transition-colors",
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
