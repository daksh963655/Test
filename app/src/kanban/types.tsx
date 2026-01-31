export interface Task {
  id: string;
  title: string;
  description?: string;
  column: ColumnType;
  createdAt: Date;
  updatedAt: Date;
}

export type ColumnType = 'todo' | 'inProgress' | 'done';

export interface Column {
  id: ColumnType;
  title: string;
  tasks: string[]; // Array of task IDs
}

export interface KanbanState {
  tasks: Record<string, Task>;
  columns: Column[];
  loading: boolean;
  error: string | null;
}