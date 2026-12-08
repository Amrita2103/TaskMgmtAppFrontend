export interface BoardColumn {
    boardColumnId: number;
    name: string;
    description: string | null;
    position: number;
}

export interface Board {
    boardId: number;
    projectId: number;
    projectName: string;
    templateId: number;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    columns: BoardColumn[];
}
