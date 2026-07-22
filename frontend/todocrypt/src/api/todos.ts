import api from "./client";

export interface EncryptionConfig {
    encryptTitle: boolean;
    encryptDescription: boolean;
    encryptSecretNote: boolean;
}

export interface Todo {
    _id: string;
    title: string;
    description: string;
    secretNote?: string;
    encryptionConfig?: EncryptionConfig;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface TodoPayload {
    title: string;
    description: string;
    secretNote?: string;
    encryptionConfig?: EncryptionConfig;
}

export const TodoAPI = {
    getAll: () => api.get<{ success: boolean; todos: Todo[] }>("/todo"),
    create: (data: TodoPayload) => api.post("/todo", data),
    update: (id: string, data: Partial<TodoPayload>) => api.put(`/todo/${id}`, data),
    remove: (id: string) => api.delete(`/todo/${id}`),
    toggleComplete: (id: string) => api.post(`/todo/complete/${id}`),
};
