export interface TreeNode {
  id: string;
  name: string;
  children?: TreeNode[];
  isExpanded?: boolean;
  isLoading?: boolean;
  hasChildren?: boolean;
}

export interface TreeViewProps {
  data: TreeNode[];
  onNodeExpand?: (nodeId: string) => void;
  onNodeAdd?: (parentId: string, nodeName: string) => void;
  onNodeDelete?: (nodeId: string) => void;
  onNodeEdit?: (nodeId: string, newName: string) => void;
  onNodeMove?: (
    draggedId: string,
    targetId: string,
    position: "before" | "after" | "inside",
  ) => void;
  loadChildren?: (nodeId: string) => Promise<TreeNode[]>;
}

export type DragPosition = "before" | "after" | "inside" | null;
