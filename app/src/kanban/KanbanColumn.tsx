import React, { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import type { Task } from "./types";
import { KanbanTask } from "./KanbanTask";
import { AddTaskForm } from "./AddTaskForm";
// import "../styles/KanbanColumn.css";

interface KanbanColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  color: string;
  onAddTask: (content: string) => void;
  onDeleteTask: (taskId: string) => void;
}

export const KanbanColumn: React.FC<KanbanColumnProps> = ({
  id,
  title,
  tasks,
  color,
  onAddTask,
  onDeleteTask,
}) => {
  const [isAddingTask, setIsAddingTask] = useState(false);
  const { setNodeRef, isOver } = useDroppable({ id });

  const taskIds = tasks.map((task) => task.id);

  return (
    <div className="kanban-column">
      <div className="column-header" style={{ backgroundColor: color }}>
        <h3 className="column-title">{title}</h3>
        <span className="task-count">{tasks.length}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`column-content ${isOver ? "is-over" : ""}`}
      >
        <SortableContext items={taskIds} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <KanbanTask
              key={task.id}
              task={task}
              onDelete={() => onDeleteTask(task.id)}
            />
          ))}
        </SortableContext>

        {isAddingTask ? (
          <AddTaskForm
            onSubmit={(content) => {
              onAddTask(content);
              setIsAddingTask(false);
            }}
            onCancel={() => setIsAddingTask(false)}
          />
        ) : (
          <button
            className="add-task-button"
            onClick={() => setIsAddingTask(true)}
          >
            <span className="plus-icon">+</span>
            Add Task
          </button>
        )}
      </div>
    </div>
  );
};
