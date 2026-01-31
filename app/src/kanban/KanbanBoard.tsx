import React, { useCallback } from "react";
import type {
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
} from "@dnd-kit/core";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
} from "@dnd-kit/core";
import { arrayMove, sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useDispatch, useSelector } from "react-redux";
import { addTask, deleteTask, moveTask } from "../Slices/kanban";
import { KanbanColumn } from "./KanbanColumn";
import { KanbanTask } from "./KanbanTask";
import type { Task } from "../Slices/kanban";
import "./index.css"
// import "../styles/KanbanBoard.css";

const COLUMN_CONFIG = {
  todo: {
    id: "todo",
    title: "To Do",
    color: "#3b82f6",
  },
  inProgress: {
    id: "inProgress",
    title: "In Progress",
    color: "#f59e0b",
  },
  done: {
    id: "done",
    title: "Done",
    color: "#10b981",
  },
} as const;

export const KanbanBoard: React.FC = () => {
  const dispatch = useDispatch();
  const columns = useSelector((state) => state.kanban.columns);
  const [activeTask, setActiveTask] = React.useState<Task | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const findTaskColumn = useCallback(
    (taskId: string): keyof typeof columns | null => {
      for (const [columnId, tasks] of Object.entries(columns)) {
        if (tasks.some((task) => task.id === taskId)) {
          return columnId as keyof typeof columns;
        }
      }
      return null;
    },
    [columns],
  );

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const columnId = findTaskColumn(active.id as string);
    if (columnId) {
      const task = columns[columnId].find((t) => t.id === active.id);
      setActiveTask(task || null);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findTaskColumn(activeId);
    const overColumn =
      findTaskColumn(overId) || (overId as keyof typeof columns);

    if (!activeColumn || !overColumn || activeColumn === overColumn) {
      return;
    }

    // Move task to different column
    const activeIndex = columns[activeColumn].findIndex(
      (t) => t.id === activeId,
    );
    const overIndex = columns[overColumn].findIndex((t) => t.id === overId);

    dispatch(
      moveTask({
        sourceColumn: activeColumn,
        destinationColumn: overColumn,
        sourceIndex: activeIndex,
        destinationIndex:
          overIndex >= 0 ? overIndex : columns[overColumn].length,
      }),
    );
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeColumn = findTaskColumn(activeId);
    const overColumn =
      findTaskColumn(overId) || (overId as keyof typeof columns);

    if (!activeColumn || !overColumn) return;

    if (activeColumn === overColumn) {
      const oldIndex = columns[activeColumn].findIndex(
        (t) => t.id === activeId,
      );
      const newIndex = columns[activeColumn].findIndex((t) => t.id === overId);

      if (oldIndex !== newIndex) {
        dispatch(
          moveTask({
            sourceColumn: activeColumn,
            destinationColumn: overColumn,
            sourceIndex: oldIndex,
            destinationIndex: newIndex,
          }),
        );
      }
    }
  };

  const handleAddTask = (columnId: keyof typeof columns, content: string) => {
    dispatch(addTask({ columnId, content }));
  };

  const handleDeleteTask = (columnId: keyof typeof columns, taskId: string) => {
    dispatch(deleteTask({ columnId, taskId }));
  };

  return (
    <div className="kanban-board max-w-7xl mx-auto p-4">
      <header className="board-header">
        <h1>Kanban Board</h1>
        <p>Organize your tasks efficiently</p>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={handleDragEnd}
      >
        <div className="columns-container">
          {Object.entries(COLUMN_CONFIG).map(([key, config]) => {
            const columnId = key as keyof typeof columns;
            return (
              <KanbanColumn
                key={config.id}
                id={config.id}
                title={config.title}
                tasks={columns[columnId]}
                color={config.color}
                onAddTask={(content) => handleAddTask(columnId, content)}
                onDeleteTask={(taskId) => handleDeleteTask(columnId, taskId)}
              />
            );
          })}
        </div>

        <DragOverlay>
          {activeTask ? (
            <div className="drag-overlay">
              <KanbanTask task={activeTask} onDelete={() => {}} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
};
