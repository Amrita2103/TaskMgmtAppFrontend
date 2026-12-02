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
}