import React, { useState, useRef, useEffect } from "react";
import { useDispatch } from "react-redux";
import {
  toggleNode,
  addNode,
  deleteNode,
  editNode,
  moveNode,
  setLoading,
  loadChildren,
} from "../Slices/tree";
import type { TreeNode as TreeNodeType } from "./types";

interface TreeNodeProps {
  node: TreeNodeType;
  level: number;
  onLoadChildren?: (nodeId: string) => Promise<TreeNodeType[]>;
  onDragStart?: (nodeId: string) => void;
  onDragEnd?: () => void;
}

export const TreeNodeComponent: React.FC<TreeNodeProps> = ({
  node,
  level,
  onLoadChildren,
  onDragStart,
  onDragEnd,
}) => {
  const dispatch = useDispatch();
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(node.name);
  const [isAddingChild, setIsAddingChild] = useState(false);
  const [newChildName, setNewChildName] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [dragPosition, setDragPosition] = useState<
    "before" | "after" | "inside" | null
  >(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  useEffect(() => {
    if (isAddingChild && addInputRef.current) {
      addInputRef.current.focus();
    }
  }, [isAddingChild]);

  const handleToggle = async () => {
    if (
      !node.isExpanded &&
      !node.children &&
      node.hasChildren &&
      onLoadChildren
    ) {
      dispatch(setLoading({ nodeId: node.id, isLoading: true }));
      try {
        const children = await onLoadChildren(node.id);
        dispatch(loadChildren({ nodeId: node.id, children }));
      } catch (error) {
        dispatch(setLoading({ nodeId: node.id, isLoading: false }));
        console.error("Failed to load children:", error);
      }
    } else {
      dispatch(toggleNode(node.id));
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setEditValue(node.name);
  };

  const handleSaveEdit = () => {
    if (editValue.trim() && editValue !== node.name) {
      dispatch(editNode({ nodeId: node.id, newName: editValue.trim() }));
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditValue(node.name);
    setIsEditing(false);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveEdit();
    } else if (e.key === "Escape") {
      handleCancelEdit();
    }
  };

  const handleAddChild = () => {
    setIsAddingChild(true);
    setNewChildName("");
  };

  const handleSaveNewChild = () => {
    if (newChildName.trim()) {
      dispatch(addNode({ parentId: node.id, nodeName: newChildName.trim() }));
      setNewChildName("");
      setIsAddingChild(false);
    }
  };

  const handleCancelAddChild = () => {
    setNewChildName("");
    setIsAddingChild(false);
  };

  const handleAddChildKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSaveNewChild();
    } else if (e.key === "Escape") {
      handleCancelAddChild();
    }
  };

  const handleDelete = () => {
    if (showDeleteConfirm) {
      dispatch(deleteNode(node.id));
      setShowDeleteConfirm(false);
    } else {
      setShowDeleteConfirm(true);
      setTimeout(() => setShowDeleteConfirm(false), 3000);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", node.id);
    onDragStart?.(node.id);

    if (nodeRef.current) {
      nodeRef.current.classList.add("dragging");
    }
  };

  const handleDragEnd = (e: React.DragEvent) => {
    e.preventDefault();
    onDragEnd?.();
    setDragPosition(null);

    if (nodeRef.current) {
      nodeRef.current.classList.remove("dragging");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!nodeRef.current) return;

    const rect = nodeRef.current.getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;

    if (node.hasChildren || node.children) {
      if (y < height * 0.25) {
        setDragPosition("before");
      } else if (y > height * 0.75) {
        setDragPosition("after");
      } else {
        setDragPosition("inside");
      }
    } else {
      if (y < height * 0.5) {
        setDragPosition("before");
      } else {
        setDragPosition("after");
      }
    }
  };

  const handleDragLeave = () => {
    setDragPosition(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const draggedId = e.dataTransfer.getData("text/plain");

    if (draggedId && draggedId !== node.id && dragPosition) {
      if (!isDescendant(draggedId, node.id)) {
        dispatch(
          moveNode({ draggedId, targetId: node.id, position: dragPosition }),
        );
      }
    }

    setDragPosition(null);
  };

  const isDescendant = (draggedId: string, targetId: string): boolean => {
    return targetId.startsWith(draggedId + "-");
  };

  const hasExpandableChildren =
    node.hasChildren || (node.children && node.children.length > 0);

  return (
    <div className="tree-node-wrapper">
      {/* Drag Position Indicators */}
      {dragPosition === "before" && (
        <div className="h-1 bg-blue-500 rounded-full mx-4 my-1" />
      )}

      <div
        ref={nodeRef}
        className={`
          flex items-center p-2 mx-2 rounded-lg transition-all duration-200
          ${dragPosition === "inside" ? "bg-blue-50 border-2 border-dashed border-blue-300" : ""}
          hover:bg-gray-50
        `}
        style={{ paddingLeft: `${level * 24 + 8}px` }}
        draggable={!isEditing}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {/* Expand/Collapse Icon */}
        <button
          onClick={handleToggle}
          disabled={node.isLoading}
          className={`
            w-5 h-5 flex items-center justify-center mr-1 rounded
            ${hasExpandableChildren ? "text-gray-500 hover:text-blue-600 hover:bg-gray-100" : "invisible"}
            ${node.isLoading ? "animate-spin" : ""}
          `}
          title={node.isExpanded ? "Collapse" : "Expand"}
        >
          {node.isLoading ? (
            "⟳"
          ) : hasExpandableChildren ? (
            <span
              className={`transition-transform ${node.isExpanded ? "rotate-90" : ""}`}
            >
              ▶
            </span>
          ) : null}
        </button>

        {/* Node Icon */}
        <span className="text-lg mr-2">
          {hasExpandableChildren ? "📁" : "📄"}
        </span>

        {/* Node Name / Edit Input */}
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            className="flex-1 px-2 py-1 text-sm border border-blue-500 rounded focus:outline-none focus:ring-2 focus:ring-blue-300"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
            onBlur={handleSaveEdit}
            onKeyDown={handleEditKeyDown}
          />
        ) : (
          <span
            className="flex-1 text-sm text-gray-800 px-2 py-1 rounded cursor-text hover:bg-gray-100"
            onDoubleClick={handleEdit}
            title="Double-click to edit"
          >
            {node.name}
          </span>
        )}

        {/* Action Buttons */}
        {!isEditing && (
          <div className="flex items-center space-x-1 ml-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleEdit}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-blue-100 text-blue-600"
              title="Edit"
            >
              ✏️
            </button>
            <button
              onClick={handleAddChild}
              className="w-7 h-7 flex items-center justify-center rounded hover:bg-green-100 text-green-600"
              title="Add child"
            >
              +
            </button>
            <button
              onClick={handleDelete}
              className={`
                w-7 h-7 flex items-center justify-center rounded transition-all
                ${
                  showDeleteConfirm
                    ? "bg-red-100 text-red-600 animate-pulse"
                    : "hover:bg-red-100 text-red-500"
                }
              `}
              title={showDeleteConfirm ? "Click again to confirm" : "Delete"}
            >
              {showDeleteConfirm ? "⚠️" : "🗑️"}
            </button>
          </div>
        )}
      </div>

      {/* Add Child Input */}
      {isAddingChild && (
        <div
          className="flex items-center p-2 mx-2 bg-gray-50 rounded-lg border-l-2 border-blue-300 ml-6"
          style={{ paddingLeft: `${level * 24 + 32}px` }}
        >
          <span className="text-lg mr-2">📄</span>
          <input
            ref={addInputRef}
            type="text"
            className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            placeholder="Enter node name..."
            value={newChildName}
            onChange={(e) => setNewChildName(e.target.value)}
            onBlur={handleCancelAddChild}
            onKeyDown={handleAddChildKeyDown}
          />
          <div className="flex items-center space-x-1 ml-2">
            <button
              onClick={handleSaveNewChild}
              className="w-6 h-6 flex items-center justify-center rounded bg-green-500 text-white hover:bg-green-600"
            >
              ✓
            </button>
            <button
              onClick={handleCancelAddChild}
              className="w-6 h-6 flex items-center justify-center rounded bg-red-500 text-white hover:bg-red-600"
            >
              ✗
            </button>
          </div>
        </div>
      )}

      {/* Children Nodes */}
      {node.isExpanded && node.children && (
        <div className="transition-all duration-200">
          {node.children.map((child) => (
            <TreeNodeComponent
              key={child.id}
              node={child}
              level={level + 1}
              onLoadChildren={onLoadChildren}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
            />
          ))}
        </div>
      )}

      {/* Drag Position Indicator After */}
      {dragPosition === "after" && (
        <div className="h-1 bg-blue-500 rounded-full mx-4 my-1" />
      )}
    </div>
  );
};
