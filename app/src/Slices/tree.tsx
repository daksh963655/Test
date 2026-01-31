import { createSlice } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";

import type { TreeNode } from "../Tree/types";

interface TreeState {
  nodes: TreeNode[];
}

// Mock initial data
const initialState: TreeState = {
  nodes: [
    {
      id: "1",
      name: "Root Folder",
      isExpanded: true,
      hasChildren: true,
      children: [
        {
          id: "1-1",
          name: "Documents",
          isExpanded: false,
          hasChildren: true,
          children: [
            { id: "1-1-1", name: "Resume.pdf", hasChildren: false },
            { id: "1-1-2", name: "Cover Letter.docx", hasChildren: false },
          ],
        },
        {
          id: "1-2",
          name: "Projects",
          isExpanded: false,
          hasChildren: true,
          children: [
            {
              id: "1-2-1",
              name: "Web App",
              hasChildren: true,
              isExpanded: false,
              children: [
                { id: "1-2-1-1", name: "src", hasChildren: false },
                { id: "1-2-1-2", name: "public", hasChildren: false },
              ],
            },
            { id: "1-2-2", name: "Mobile App", hasChildren: false },
          ],
        },
      ],
    },
    {
      id: "2",
      name: "Photos",
      isExpanded: false,
      hasChildren: true,
      children: [
        { id: "2-1", name: "Vacation 2024", hasChildren: false },
        { id: "2-2", name: "Family", hasChildren: false },
      ],
    },
  ],
};

const treeSlice = createSlice({
  name: "tree",
  initialState,
  reducers: {
    toggleNode: (state, action: PayloadAction<string>) => {
      const toggleNodeRecursive = (nodes: TreeNode[]): boolean => {
        for (const node of nodes) {
          if (node.id === action.payload) {
            node.isExpanded = !node.isExpanded;
            return true;
          }
          if (node.children && toggleNodeRecursive(node.children)) {
            return true;
          }
        }
        return false;
      };
      toggleNodeRecursive(state.nodes);
    },

    addNode: (
      state,
      action: PayloadAction<{ parentId: string; nodeName: string }>,
    ) => {
      const { parentId, nodeName } = action.payload;

      const addNodeRecursive = (nodes: TreeNode[]): boolean => {
        for (const node of nodes) {
          if (node.id === parentId) {
            const newNode: TreeNode = {
              id: `${parentId}-${Date.now()}`,
              name: nodeName,
              hasChildren: false,
            };

            if (!node.children) {
              node.children = [];
            }
            node.children.push(newNode);
            node.hasChildren = true;
            node.isExpanded = true;
            return true;
          }

          if (node.children && addNodeRecursive(node.children)) {
            return true;
          }
        }
        return false;
      };

      addNodeRecursive(state.nodes);
    },

    deleteNode: (state, action: PayloadAction<string>) => {
      const deleteNodeRecursive = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.filter((node) => {
          if (node.id === action.payload) {
            return false;
          }
          if (node.children) {
            node.children = deleteNodeRecursive(node.children);
            node.hasChildren = node.children.length > 0;
          }
          return true;
        });
      };

      state.nodes = deleteNodeRecursive(state.nodes);
    },

    editNode: (
      state,
      action: PayloadAction<{ nodeId: string; newName: string }>,
    ) => {
      const { nodeId, newName } = action.payload;

      const editNodeRecursive = (nodes: TreeNode[]): boolean => {
        for (const node of nodes) {
          if (node.id === nodeId) {
            node.name = newName;
            return true;
          }
          if (node.children && editNodeRecursive(node.children)) {
            return true;
          }
        }
        return false;
      };

      editNodeRecursive(state.nodes);
    },

    moveNode: (
      state,
      action: PayloadAction<{
        draggedId: string;
        targetId: string;
        position: "before" | "after" | "inside";
      }>,
    ) => {
      const { draggedId, targetId, position } = action.payload;

      // Find and extract the dragged node
      let draggedNode: TreeNode | null = null;

      const extractNode = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.filter((node) => {
          if (node.id === draggedId) {
            draggedNode = { ...node };
            return false;
          }
          if (node.children) {
            node.children = extractNode(node.children);
            node.hasChildren = node.children.length > 0;
          }
          return true;
        });
      };

      state.nodes = extractNode(state.nodes);

      if (!draggedNode) return;

      // Insert the dragged node at the target position
      const insertNode = (nodes: TreeNode[]): boolean => {
        for (let i = 0; i < nodes.length; i++) {
          const node = nodes[i];

          if (node.id === targetId) {
            if (position === "inside") {
              if (!node.children) {
                node.children = [];
              }
              node.children.push(draggedNode!);
              node.hasChildren = true;
              node.isExpanded = true;
            } else if (position === "before") {
              nodes.splice(i, 0, draggedNode!);
            } else if (position === "after") {
              nodes.splice(i + 1, 0, draggedNode!);
            }
            return true;
          }

          if (node.children && insertNode(node.children)) {
            return true;
          }
        }
        return false;
      };

      insertNode(state.nodes);
    },

    setLoading: (
      state,
      action: PayloadAction<{ nodeId: string; isLoading: boolean }>,
    ) => {
      const { nodeId, isLoading } = action.payload;

      const setLoadingRecursive = (nodes: TreeNode[]): boolean => {
        for (const node of nodes) {
          if (node.id === nodeId) {
            node.isLoading = isLoading;
            return true;
          }
          if (node.children && setLoadingRecursive(node.children)) {
            return true;
          }
        }
        return false;
      };

      setLoadingRecursive(state.nodes);
    },

    loadChildren: (
      state,
      action: PayloadAction<{ nodeId: string; children: TreeNode[] }>,
    ) => {
      const { nodeId, children } = action.payload;

      const loadChildrenRecursive = (nodes: TreeNode[]): boolean => {
        for (const node of nodes) {
          if (node.id === nodeId) {
            node.children = children;
            node.isLoading = false;
            node.isExpanded = true;
            return true;
          }
          if (node.children && loadChildrenRecursive(node.children)) {
            return true;
          }
        }
        return false;
      };

      loadChildrenRecursive(state.nodes);
    },
  },
});

export const {
  toggleNode,
  addNode,
  deleteNode,
  editNode,
  moveNode,
  setLoading,
  loadChildren,
} = treeSlice.actions;

export default treeSlice.reducer;
