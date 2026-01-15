export interface ITodo {
    _id?: Object;
    userId: string;
    title: string;
    description: string;
    completed: boolean;
    createdAt: Date;
    updatedAt: Date;
}