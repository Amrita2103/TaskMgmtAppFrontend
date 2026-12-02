export interface KanbanTemplateColumn {
  templateColumnId: number;
  name: string;
  description: string | null;
  position: number;
}

export interface KanbanTemplate {
  templateId: number;
  name: string;
  description: string | null;
  createdAt: string;
  updatedAt: string;
  columns: KanbanTemplateColumn[];
}

export interface CreateTemplateColumnRequest {
  name: string;
  description: string | null;
  position: number;
}

export interface CreateKanbanTemplateRequest {
  name: string;
  description: string | null;
  columns: CreateTemplateColumnRequest[];
}