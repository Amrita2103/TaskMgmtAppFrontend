export type ProjectStatus = 'Active' | 'InProgress' | 'Completed';
export type ProjectRole = 'Member' | 'Admin';

export interface Project{
    projectId: number;
    name: string;
    description: string | null;
    templateId: number;
    status: ProjectStatus;
    dueDate: string|null;
    createdAt: string;
    updatedAt: string| null;
    myRole: ProjectRole;
}