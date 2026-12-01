export interface KanbanTemplateCoulmns {
    templateColumnId: number;
    name: string;
    description: string | null;
    position: number
}

export interface KanbanTemplate{
    templateId: number;
    name: string;
    description: string | null;
    createdAt: string;
    updatedAt: string;
    columns: KanbanTemplateCoulmns[];
}