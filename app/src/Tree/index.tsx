import React, { useState } from "react";
import { useSelector } from "react-redux";
import { TreeNodeComponent } from "./treeNode";
import type { TreeNode } from "./types";

interface TreeViewProps {
  onLoadChildren?: (nodeId: string) => Promise<TreeNode[]>;
}

export const TreeView: React.FC<TreeViewProps> = ({ onLoadChildren }) => {
  const nodes = useSelector((state) => state.tree.nodes);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);

  const handleDragStart = (nodeId: string) => {
    setDraggedNodeId(nodeId);
  };

  const handleDragEnd = () => {
    setDraggedNodeId(null);
  };

  // Simulate lazy loading with a delay
  const defaultLoadChildren = async (nodeId: string): Promise<TreeNode[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const mockChildren: TreeNode[] = [
          {
            id: `${nodeId}-loaded-1`,
            name: "Lazily Loaded Item 1",
            hasChildren: false,
          },
          {
            id: `${nodeId}-loaded-2`,
            name: "Lazily Loaded Item 2",
            hasChildren: false,
          },
        ];
        resolve(mockChildren);
      }, 1000);
    });
  };

  return (
    <div className={`w-full ${draggedNodeId ? "dragging-active" : ""}`}>
      {/* Header */}
      <div className="mb-6">

        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
          <p className="text-sm text-blue-700">
            <span className="font-medium">Instructions:</span> Double-click to
            edit • Drag to reorder • Click buttons to manage items
          </p>
        </div>
      </div>

      {/* Tree Content */}
      <div className="border border-gray-200 rounded-lg bg-white overflow-hidden">
        {nodes.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-5xl mb-4">📁</div>
            <p className="text-gray-500 text-lg mb-2">No items to display</p>
            <p className="text-gray-400 text-sm">Start by adding a new item</p>
          </div>
        ) : (
          <div className="p-4">
            {nodes.map((node) => (
              <TreeNodeComponent
                key={node.id}
                node={node}
                level={0}
                onLoadChildren={onLoadChildren || defaultLoadChildren}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
              />
            ))}
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h4 className="font-medium text-gray-700 mb-3">Legend</h4>
        <div className="flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">📁</span>
            <span className="text-sm text-gray-600">Folder</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">📄</span>
            <span className="text-sm text-gray-600">File</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">✏️</span>
            <span className="text-sm text-gray-600">Edit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">➕</span>
            <span className="text-sm text-gray-600">Add</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg">🗑️</span>
            <span className="text-sm text-gray-600">Delete</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg text-blue-500">▶</span>
            <span className="text-sm text-gray-600">Expand/Collapse</span>
          </div>
        </div>
      </div>

    
    </div>
  );
};
