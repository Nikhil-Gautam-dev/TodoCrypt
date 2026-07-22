import { useEffect, useState } from "react";
import { TodoAPI, type Todo } from "../api/todos";
import TodoCard from "../components/TodoCard";
import TodoModal from "../components/TodoModal";
import { CiphertextInspectorModal } from "../components/CiphertextInspectorModal";
import { Button } from "../components/ui/Button";
import { Plus, Shield, Lock } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [inspectTodoId, setInspectTodoId] = useState<string | null>(null);

    const fetchTodos = async () => {
        const res = await TodoAPI.getAll();
        setTodos(res.data.todos);
        setLoading(false);
    };

    useEffect(() => {
        fetchTodos();
    }, []);

    const handleCreate = async (data: any) => {
        await TodoAPI.create(data);
        fetchTodos();
    };

    const handleUpdate = async (data: any) => {
        if (!editingTodo) return;
        await TodoAPI.update(editingTodo._id, data);
        setEditingTodo(null);
        fetchTodos();
    };

    const handleDelete = async (id: string) => {
        await TodoAPI.remove(id);
        fetchTodos();
    };

    const handleToggle = async (id: string) => {
        await TodoAPI.toggleComplete(id);
        fetchTodos();
    };

    if (loading) return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-col items-center gap-6">
                <div className="relative">
                    <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full" />
                    <Shield className="h-16 w-16 text-primary animate-pulse relative z-10" />
                    <Lock className="h-6 w-6 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20" />
                </div>
                <p className="text-muted-foreground animate-pulse font-medium tracking-wide text-sm uppercase">Decrypting Secure Vault...</p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen p-4 pt-24 md:p-8 md:pt-32 max-w-7xl mx-auto space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-white/5">
                <div className="space-y-2">
                    <h1 className="text-4xl md:text-6xl font-black tracking-tight bg-clip-text text-transparent bg-gradient-to-br from-white via-white/90 to-white/50">
                        My Vault
                    </h1>
                    <p className="text-muted-foreground text-lg max-w-lg leading-relaxed">
                        Manage your encrypted tasks securely. Only you have the key.
                    </p>
                </div>
                <Button
                    onClick={() => setModalOpen(true)}
                    size="lg"
                    className="bg-primary hover:bg-primary/90 text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300"
                >
                    <Plus className="mr-2 h-5 w-5" /> New Task
                </Button>
            </div>

            {todos.length === 0 ? (
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-white/10 bg-white/5 p-16 text-center backdrop-blur-sm"
                >
                    <div className="rounded-full bg-primary/10 p-6 mb-6 ring-1 ring-primary/20">
                        <Lock className="h-12 w-12 text-primary" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Vault Empty</h3>
                    <p className="text-muted-foreground mb-8 max-w-md text-lg">
                        Your secure vault is currently empty. Create your first encrypted task to get started.
                    </p>
                    <Button onClick={() => setModalOpen(true)} variant="secondary" size="lg" className="px-8">
                        Create Task
                    </Button>
                </motion.div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {todos.map((todo, index) => (
                        <motion.div
                            key={todo._id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.05, duration: 0.4, ease: "easeOut" }}
                        >
                            <TodoCard
                                todo={todo}
                                onToggle={() => handleToggle(todo._id)}
                                onEdit={() => {
                                    setEditingTodo(todo);
                                    setModalOpen(true);
                                }}
                                onDelete={() => handleDelete(todo._id)}
                                onInspect={() => setInspectTodoId(todo._id)}
                            />
                        </motion.div>
                    ))}
                </div>
            )}

            <TodoModal
                isOpen={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditingTodo(null);
                }}
                onSubmit={editingTodo ? handleUpdate : handleCreate}
                initialData={
                    editingTodo
                        ? {
                            title: editingTodo.title,
                            description: editingTodo.description,
                            secretNote: editingTodo.secretNote,
                            encryptionConfig: editingTodo.encryptionConfig,
                        }
                        : undefined
                }
            />

            {inspectTodoId && (
                <CiphertextInspectorModal
                    todoId={inspectTodoId}
                    isOpen={Boolean(inspectTodoId)}
                    onClose={() => setInspectTodoId(null)}
                />
            )}
        </div>
    );
}
