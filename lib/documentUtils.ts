import { nanoid } from "nanoid";
import type { DocumentNode, DocumentSchema, NodeStyle, NodeType } from "@/lib/schema";
import { canNodeHaveChildren, isContainerNode } from "@/lib/schema";

export function createId() {
  return nanoid(8);
}

export function createDefaultNode(type: NodeType, id = createId()): DocumentNode {
  switch (type) {
    case "text":
      return {
        id,
        type,
        props: { content: "New text" },
        style: { fontSize: 12, color: "#111827" },
      };
    case "header":
      return {
        id,
        type,
        props: { content: "Document Header" },
        style: { fontSize: 16, fontWeight: "bold", margin: 4 },
      };
    case "footer":
      return {
        id,
        type,
        props: { content: "Footer" },
        style: { fontSize: 10, color: "#71717a", margin: 4 },
      };
    case "list":
      return {
        id,
        type,
        props: { items: ["Item 1", "Item 2"], bullet: "disc" },
        style: { fontSize: 12, gap: 4 },
      };
    case "table":
      return {
        id,
        type,
        props: {
          columns: ["Column 1", "Column 2"],
          rows: [
            ["Data 1", "Data 2"],
            ["Data 3", "Data 4"],
          ],
          header: true,
        },
        style: { margin: 4, fontSize: 10 },
      };
    case "icon":
      return {
        id,
        type,
        props: { name: "check" },
        style: { fontSize: 14, color: "#16a34a" },
      };
    case "qrcode":
      return {
        id,
        type,
        props: { value: "https://speedpdf.dev", size: 96 },
        style: { width: 96, height: 96 },
      };
    case "pageBreak":
      return {
        id,
        type,
        props: {},
        style: { margin: 6 },
      };
    case "image":
      return {
        id,
        type,
        props: { src: "https://placehold.co/300x120/png", fit: "contain" },
        style: { width: 220, height: 100 },
      };
    case "divider":
      return {
        id,
        type,
        props: { thickness: 1, color: "#d4d4d8", margin: 6 },
        style: {},
      };
    case "spacer":
      return {
        id,
        type,
        props: { height: 12 },
        style: {},
      };
    case "box":
      return {
        id,
        type,
        props: {},
        style: {
          padding: 8,
          borderWidth: 1,
          borderColor: "#e4e4e7",
          borderRadius: 6,
        },
        childrenIds: [],
      };
    case "row":
      return {
        id,
        type,
        props: {},
        style: { flexDirection: "row", gap: 8 },
        childrenIds: [],
      };
    case "column":
      return {
        id,
        type,
        props: {},
        style: { flexDirection: "column", gap: 8 },
        childrenIds: [],
      };
    default: {
      const exhaustive: never = type;
      throw new Error(`Unsupported node type: ${String(exhaustive)}`);
    }
  }
}

export function createInitialDocument(): DocumentSchema {
  const rootId = createId();
  return {
    version: 1,
    page: {
      size: "A4",
      orientation: "portrait",
      margin: 24,
    },
    rootNodeId: rootId,
    nodes: {
      [rootId]: {
        id: rootId,
        type: "column",
        props: {},
        style: { gap: 8 },
        childrenIds: [],
      },
    },
  };
}

export function buildParentLookup(document: DocumentSchema): Record<string, string | null> {
  const parentByNodeId: Record<string, string | null> = {};

  Object.values(document.nodes).forEach((node) => {
    parentByNodeId[node.id] = null;
  });

  Object.values(document.nodes).forEach((node) => {
    if (!isContainerNode(node)) return;
    node.childrenIds.forEach((childId) => {
      parentByNodeId[childId] = node.id;
    });
  });

  return parentByNodeId;
}

export function setNodeProps(
  document: DocumentSchema,
  nodeId: string,
  patch: Record<string, unknown>,
): DocumentSchema {
  const node = document.nodes[nodeId];
  if (!node) return document;
  return {
    ...document,
    nodes: {
      ...document.nodes,
      [nodeId]: {
        ...node,
        props: {
          ...node.props,
          ...patch,
        },
      } as DocumentNode,
    },
  };
}

export function setNodeStyle(
  document: DocumentSchema,
  nodeId: string,
  patch: Partial<NodeStyle>,
): DocumentSchema {
  const node = document.nodes[nodeId];
  if (!node) return document;
  return {
    ...document,
    nodes: {
      ...document.nodes,
      [nodeId]: {
        ...node,
        style: {
          ...node.style,
          ...patch,
        },
      } as DocumentNode,
    },
  };
}

export function addNodeToContainer(
  document: DocumentSchema,
  containerId: string,
  node: DocumentNode,
  index?: number,
): DocumentSchema {
  const container = document.nodes[containerId];
  if (!container || !isContainerNode(container)) return document;

  const nextChildren = [...container.childrenIds];
  const safeIndex = typeof index === "number" ? Math.max(0, Math.min(index, nextChildren.length)) : nextChildren.length;
  nextChildren.splice(safeIndex, 0, node.id);

  return {
    ...document,
    nodes: {
      ...document.nodes,
      [node.id]: node,
      [containerId]: {
        ...container,
        childrenIds: nextChildren,
      },
    },
  };
}

export function moveNode(
  document: DocumentSchema,
  nodeId: string,
  fromContainerId: string,
  toContainerId: string,
  toIndex: number,
): DocumentSchema {
  const from = document.nodes[fromContainerId];
  const to = document.nodes[toContainerId];
  if (!from || !to || !isContainerNode(from) || !isContainerNode(to)) return document;
  if (nodeId === document.rootNodeId) return document;

  const nextFromChildren = from.childrenIds.filter((id) => id !== nodeId);
  const nextToChildren = fromContainerId === toContainerId ? [...nextFromChildren] : [...to.childrenIds];
  const safeIndex = Math.max(0, Math.min(toIndex, nextToChildren.length));
  nextToChildren.splice(safeIndex, 0, nodeId);

  return {
    ...document,
    nodes: {
      ...document.nodes,
      [fromContainerId]: {
        ...from,
        childrenIds: fromContainerId === toContainerId ? nextToChildren : nextFromChildren,
      },
      ...(fromContainerId === toContainerId
        ? {}
        : {
            [toContainerId]: {
              ...to,
              childrenIds: nextToChildren,
            },
          }),
    },
  };
}

function collectSubtreeIds(document: DocumentSchema, nodeId: string): string[] {
  const node = document.nodes[nodeId];
  if (!node) return [];
  if (!isContainerNode(node)) return [node.id];

  return [node.id, ...node.childrenIds.flatMap((childId) => collectSubtreeIds(document, childId))];
}

export function deleteNodeById(document: DocumentSchema, nodeId: string): DocumentSchema {
  if (nodeId === document.rootNodeId) return document;

  const parentByNodeId = buildParentLookup(document);
  const parentId = parentByNodeId[nodeId];
  if (!parentId) return document;

  const parent = document.nodes[parentId];
  if (!parent || !isContainerNode(parent)) return document;

  const subtreeIds = new Set(collectSubtreeIds(document, nodeId));
  const nextNodes: DocumentSchema["nodes"] = {};

  Object.entries(document.nodes).forEach(([id, node]) => {
    if (!subtreeIds.has(id)) {
      nextNodes[id] = node;
    }
  });

  nextNodes[parentId] = {
    ...parent,
    childrenIds: parent.childrenIds.filter((childId) => childId !== nodeId),
  };

  return {
    ...document,
    nodes: nextNodes,
  };
}

type CloneResult = {
  rootId: string;
  nodes: Record<string, DocumentNode>;
};

function cloneSubtree(document: DocumentSchema, sourceNodeId: string): CloneResult | null {
  const sourceNode = document.nodes[sourceNodeId];
  if (!sourceNode) return null;

  const clonedNodes: Record<string, DocumentNode> = {};

  function visit(nodeId: string): string {
    const current = document.nodes[nodeId];
    if (!current) return nodeId;

    const newId = createId();
    if (isContainerNode(current)) {
      const nextChildren = current.childrenIds.map((childId) => visit(childId));
      clonedNodes[newId] = {
        ...current,
        id: newId,
        childrenIds: nextChildren,
      };
    } else {
      clonedNodes[newId] = {
        ...current,
        id: newId,
      };
    }
    return newId;
  }

  const rootId = visit(sourceNodeId);
  return { rootId, nodes: clonedNodes };
}

export function duplicateNodeById(document: DocumentSchema, nodeId: string): { document: DocumentSchema; duplicatedNodeId: string } | null {
  if (nodeId === document.rootNodeId) return null;
  const parentByNodeId = buildParentLookup(document);
  const parentId = parentByNodeId[nodeId];
  if (!parentId) return null;
  const parent = document.nodes[parentId];
  if (!parent || !isContainerNode(parent)) return null;

  const sourceIndex = parent.childrenIds.indexOf(nodeId);
  if (sourceIndex === -1) return null;

  const clone = cloneSubtree(document, nodeId);
  if (!clone) return null;

  const nextChildren = [...parent.childrenIds];
  nextChildren.splice(sourceIndex + 1, 0, clone.rootId);

  return {
    duplicatedNodeId: clone.rootId,
    document: {
      ...document,
      nodes: {
        ...document.nodes,
        ...clone.nodes,
        [parentId]: {
          ...parent,
          childrenIds: nextChildren,
        },
      },
    },
  };
}

export function canDropNodeInContainer(type: NodeType, containerType: NodeType): boolean {
  if (!canNodeHaveChildren(containerType)) return false;
  if (type === "row" && containerType === "row") return true;
  return true;
}

export function moveNodeByOffset(document: DocumentSchema, nodeId: string, offset: number): DocumentSchema {
  if (offset === 0 || nodeId === document.rootNodeId) return document;

  const parentByNodeId = buildParentLookup(document);
  const parentId = parentByNodeId[nodeId];
  if (!parentId) return document;

  const parent = document.nodes[parentId];
  if (!parent || !isContainerNode(parent)) return document;

  const currentIndex = parent.childrenIds.indexOf(nodeId);
  if (currentIndex === -1) return document;

  const nextIndex = Math.max(0, Math.min(parent.childrenIds.length - 1, currentIndex + offset));
  if (nextIndex === currentIndex) return document;

  return moveNode(document, nodeId, parentId, parentId, nextIndex);
}
