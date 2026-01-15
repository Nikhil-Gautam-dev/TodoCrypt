import { useEffect, useState } from "react";
import { TodoAPI, type Todo } from "../api/todos";
import TodoCard from "../components/TodoCard";
import TodoModal from "../components/TodoModal";

export default function Dashboard() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [loading, setLoading] = useState(true);
    const [modalOpen, setModalOpen] = useState(false);
    const [editingTodo, setEditingTodo] = useState<Todo | null>(null);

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

    if (loading) return <p className="p-6">Loading...</p>;

    return (
        <div className="p-6 max-w-3xl mx-auto">
            <div className="flex justify-between mb-4">
                <h1 className="text-xl font-semibold">My Todos</h1>
                <button
                    className="bg-black text-white px-4 py-1"
                    onClick={() => setModalOpen(true)}
                >
                    + Add Todo
                </button>
            </div>

            <div className="space-y-3">
                {todos.map((todo) => (
                    <TodoCard
                        key={todo._id}
                        todo={todo}
                        onToggle={() => handleToggle(todo._id)}
                        onEdit={() => {
                            setEditingTodo(todo);
                            setModalOpen(true);
                        }}
                        onDelete={() => handleDelete(todo._id)}
                    />
                ))}
            </div>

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
                        }
                        : undefined
                }
            />
        </div>
    );
}
