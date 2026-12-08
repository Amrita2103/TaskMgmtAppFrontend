export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task{
    taskId: number;
    boardId: number;
    boardColumnId: number;
    columnName: string;
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: string | null;
    createdAt: string;
    updatedAt: string|null;
    ownerUserId: number|null;
    ownerName: string | null;
}

export interface CreateTaskRequest {
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: string | null;
    boardColumnId: number;
}

export interface UpdateTaskRequest {
    title: string;
    description: string | null;
    priority: TaskPriority;
    dueDate: string | null;
    boardColumnId: number;
}

export interface TrashedTask {
    taskId: number;
    title: string;
    description: string | null;
    priority: TaskPriority;
    columnName: string;
    dueDate: string | null;
    deletedAt: string;
}