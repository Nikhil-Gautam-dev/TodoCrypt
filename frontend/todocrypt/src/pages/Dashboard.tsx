import { useEffect, useState } from "react";
import { TodoAPI, type Todo } from "../api/todos";
import TodoCard from "../components/TodoCard";
import TodoModal from "../components/TodoModal";
import { CiphertextInspectorModal } from "../components/CiphertextInspectorModal";
import { Button } from "../components/ui/Button";
import { Eye, ShieldAlert } from "lucide-react";

export default function Dashboard() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
    const [inspectTodoId, setInspectTodoId] = useState<string | null>(null);

    // Interactive X-Ray Mode State
    const [xrayMode, setXrayMode] = useState(false);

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
        <div className="min-h-screen flex items-center justify-center p-4 bg-[#F8FAFC]">
            <p className="text-slate-600 font-medium text-sm">Loading Vault Items...</p>
        </div>
    );

    return (
        <div className="min-h-screen p-4 pt-20 md:p-10 md:pt-24 max-w-7xl mx-auto space-y-8 bg-[#F8FAFC]">
            {/* Page Header */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-200">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-slate-900">
                        Encrypted Items
                    </h1>
                    <p className="text-slate-600 text-sm md:text-base mt-1">
                        Client-side field-level encrypted records powered by <span className="text-emerald-700 font-semibold font-mono">mirage-encryption</span>
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
                    {/* Database X-Ray Mode Switcher */}
                    <div className="flex items-center p-1 rounded-lg bg-slate-200/80 border border-slate-300 shadow-inner">
                        <button
                            onClick={() => setXrayMode(false)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                                !xrayMode
                                    ? "bg-white text-emerald-800 shadow-xs border border-slate-200"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            <Eye className="w-3.5 h-3.5" />
                            <span>App View</span>
                        </button>
                        <button
                            onClick={() => setXrayMode(true)}
                            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-md text-xs font-bold transition-all ${
                                xrayMode
                                    ? "bg-amber-100 text-amber-900 shadow-xs border border-amber-300"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                            <span>MongoDB DB Storage (X-Ray)</span>
                        </button>
                    </div>

                    <span className="text-sm font-mono text-slate-700 bg-white px-3.5 py-1.5 rounded-md border border-slate-200 shadow-xs">
                        Items: <strong className="text-slate-900 font-bold">{todos.length}</strong>
                    </span>

                    <Button
                        onClick={() => setModalOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 h-10 shadow-xs rounded-md"
                    >
                        + New Item
                    </Button>
                </div>
            </div>

            {/* X-Ray Mode Alert Banner */}
            {xrayMode && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center space-x-2.5">
                        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                            <strong className="text-amber-950 font-bold">MongoDB Storage View Active:</strong> Showing raw BSON ciphertext (`BinData Subtype 6`) as stored in MongoDB disk dump.
                        </div>
                    </div>
                    <button
                        onClick={() => setXrayMode(false)}
                        className="text-xs px-3.5 py-1.5 bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-md font-bold text-amber-900 transition-colors self-end sm:self-auto shadow-2xs"
                    >
                        Switch to App View
                    </button>
                </div>
            )}

            {/* Content Grid */}
            {todos.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white p-14 text-center shadow-xs">
                    <h3 className="text-base font-bold text-slate-900 mb-1">No Encrypted Items</h3>
                    <p className="text-slate-600 mb-5 max-w-sm text-sm">
                        Create an item to test dynamic Client-Side Field-Level Encryption (CSFLE).
                    </p>
                    <Button onClick={() => setModalOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-5 h-9 rounded-md">
                        Create Item
                    </Button>
                </div>
            ) : (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {todos.map((todo) => (
                        <TodoCard
                            key={todo._id}
                            todo={todo}
                            xrayMode={xrayMode}
                            onToggle={() => handleToggle(todo._id)}
                            onEdit={() => {
                                setEditingTodo(todo);
                                setModalOpen(true);
                            }}
                            onDelete={() => handleDelete(todo._id)}
                            onInspect={() => setInspectTodoId(todo._id)}
                        />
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
