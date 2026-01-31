import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import type { UniqueIdentifier } from "@dnd-kit/core";

export interface Task {
  id: string;
  content: string;
  createdAt: number;
}

export interface KanbanState {
  columns: {
    todo: Task[];
    inProgress: Task[];
    done: Task[];
  };
}

const initialState: KanbanState = {
  columns: {
    todo: [
      { id: "task-1", content: "Design landing page", createdAt: Date.now() },
      {
        id: "task-2",
        content: "Setup project structure",
        createdAt: Date.now(),
      },
    ],
    inProgress: [
      {
        id: "task-3",
        content: "Implement authentication",
        createdAt: Date.now(),
      },
    ],
    done: [
      { id: "task-4", content: "Initialize repository", createdAt: Date.now() },
    ],
  },
};

const kanbanSlice = createSlice({
  name: "kanban",
  initialState,
  reducers: {
    addTask: (
      state,
      action: PayloadAction<{
        columnId: keyof KanbanState["columns"];
        content: string;
      }>,
    ) => {
      const { columnId, content } = action.payload;
      const newTask: Task = {
        id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        content,
        createdAt: Date.now(),
      };
      state.columns[columnId].push(newTask);
    },

    deleteTask: (
      state,
      action: PayloadAction<{
        columnId: keyof KanbanState["columns"];
        taskId: string;
      }>,
    ) => {
      const { columnId, taskId } = action.payload;
      state.columns[columnId] = state.columns[columnId].filter(
        (task) => task.id !== taskId,
      );
    },

    moveTask: (
      state,
      action: PayloadAction<{
        sourceColumn: keyof KanbanState["columns"];
        destinationColumn: keyof KanbanState["columns"];
        sourceIndex: number;
        destinationIndex: number;
      }>,
    ) => {
      const { sourceColumn, destinationColumn, sourceIndex, destinationIndex } =
        action.payload;

      if (sourceColumn === destinationColumn) {
        // Reorder within the same column
        const column = state.columns[sourceColumn];
        const [movedTask] = column.splice(sourceIndex, 1);
        column.splice(destinationIndex, 0, movedTask);
      } else {
        // Move between columns
        const [movedTask] = state.columns[sourceColumn].splice(sourceIndex, 1);
        state.columns[destinationColumn].splice(destinationIndex, 0, movedTask);
      }
    },

    reorderTasks: (
      state,
      action: PayloadAction<{
        columnId: keyof KanbanState["columns"];
        startIndex: number;
        endIndex: number;
      }>,
    ) => {
      const { columnId, startIndex, endIndex } = action.payload;
      const column = state.columns[columnId];
      const [movedTask] = column.splice(startIndex, 1);
      column.splice(endIndex, 0, movedTask);
    },
  },
});

export const { addTask, deleteTask, moveTask, reorderTasks } =
  kanbanSlice.actions;
export default kanbanSlice.reducer;
