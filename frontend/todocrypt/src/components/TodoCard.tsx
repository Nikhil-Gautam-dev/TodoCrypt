import type { Todo } from "../api/todos";

interface Props {
    todo: Todo;
    onEdit: () => void;
    onDelete: () => void;
    onToggle: () => void;
}

export default function TodoCard({ todo, onEdit, onDelete, onToggle }: Props) {
    return (
        <div className="border p-4 rounded flex justify-between items-start">
            <div>
                <h3
                    className={`font-semibold ${todo.completed ? "line-through text-gray-400" : ""
                        }`}
                >
                    {todo.title}
                </h3>
                <p className="text-sm text-gray-600">
                    {todo.description}
                </p>
            </div>

            <div className="flex gap-2">
                <button onClick={onToggle}>
                    {todo.completed ? "Undo" : "Done"}
                </button>
                <button onClick={onEdit}>Edit</button>
                <button onClick={onDelete} className="text-red-500">
                    Delete
                </button>
            </div>
        </div>
    );
}
