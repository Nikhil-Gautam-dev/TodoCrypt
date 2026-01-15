import { useEffect, useState } from "react";

interface Props {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: { title: string; description: string }) => void;
    initialData?: { title: string; description: string };
}

export default function TodoModal({
    isOpen,
    onClose,
    onSubmit,
    initialData,
}: Props) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");

    useEffect(() => {
        if (initialData) {
            setTitle(initialData.title);
            setDescription(initialData.description);
        }
    }, [initialData]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
            <div className="bg-white p-6 w-96 rounded">
                <h2 className="text-lg font-semibold mb-4">
                    {initialData ? "Edit Todo" : "Add Todo"}
                </h2>

                <input
                    className="w-full border p-2 mb-3"
                    placeholder="Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                />

                <textarea
                    className="w-full border p-2 mb-4"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />

                <div className="flex justify-end gap-2">
                    <button onClick={onClose}>Cancel</button>
                    <button
                        className="bg-black text-white px-4 py-1"
                        onClick={() => {
                            onSubmit({ title, description });
                            onClose();
                        }}
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}
