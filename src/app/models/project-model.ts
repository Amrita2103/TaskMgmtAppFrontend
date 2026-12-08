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

// Request for creating and updating a project
export interface ProjectRequest {
    name: string;
    description: string | null;
    templateId: number;
    status: ProjectStatus;
    dueDate: string | null;
}

// Response for a project in the trash
export interface TrashedProject {
  projectId: number;
  name: string;
  status: ProjectStatus;
  deletedAt: string;
  myRole: ProjectRole;
}

// Request for changing a project's Kanban template
export interface UpdateProjectTemplateRequest {
    templateId: number;
}

// Request for adding a member to a project
export interface AddProjectMemberRequest {
    email: string;
}