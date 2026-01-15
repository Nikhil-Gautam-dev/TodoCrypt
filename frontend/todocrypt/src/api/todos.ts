import api from "./client";

export interface Todo {
    _id: string;
    title: string;
    description: string;
    completed: boolean;
    createdAt: string;
    updatedAt: string;
}

export const TodoAPI = {
    getAll: () => api.get("/todo"),
    create: (data: { title: string; description: string }) =>
        api.post("/todo", data),
    update: (id: string, data: { title: string; description: string }) =>
        api.put(`/todo/${id}`, data),
    remove: (id: string) => api.delete(`/todo/${id}`),
    toggleComplete: (id: string) =>
        api.post(`/todo/complete/${id}`),
};
