"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { z } from "zod";
import {
  addNodeToContainer,
  buildParentLookup,
  createDefaultNode,
  createInitialDocument,
  deleteNodeById,
  duplicateNodeById,
  moveNodeByOffset,
  moveNode,
  setNodeProps,
  setNodeStyle,
} from "@/lib/documentUtils";
import {
  documentSchema,
  isContainerNode,
  type DocumentSchema,
  type NodeStyle,
  type NodeType,
  type PageSize,
  type PageOrientation,
} from "@/lib/schema";
import { BUILDER_TEMPLATES } from "@/lib/templates";

type BuilderState = {
  document: DocumentSchema;
  past: DocumentSchema[];
  future: DocumentSchema[];
  canUndo: boolean;
  canRedo: boolean;
  selectedNodeId: string | null;
  activeTab: "canvas" | "preview" | "split";
  exportModalOpen: boolean;
  templatesModalOpen: boolean;
  selectNode: (nodeId: string | null) => void;
  setActiveTab: (tab: "canvas" | "preview" | "split") => void;
  setExportModalOpen: (open: boolean) => void;
  setTemplatesModalOpen: (open: boolean) => void;
  setPageMargin: (margin: number) => void;
  setPageSize: (size: PageSize) => void;
  setPageOrientation: (orientation: PageOrientation) => void;
  addNode: (type: NodeType, containerId: string, index?: number) => string | null;
  updateNodeProps: (nodeId: string, patch: Record<string, unknown>) => void;
  updateNodeStyle: (nodeId: string, patch: Partial<NodeStyle>) => void;
  reorderNode: (nodeId: string, fromContainerId: string, toContainerId: string, toIndex: number) => void;
  deleteSelectedNode: () => void;
  duplicateSelectedNode: () => void;
  moveSelectedNodeByOffset: (offset: number) => void;
  applyTemplate: (templateId: string) => void;
  undo: () => void;
  redo: () => void;
  resetDocument: () => void;
};

const persistedSchema = z.object({
  document: documentSchema,
  selectedNodeId: z.string().nullable(),
  activeTab: z.enum(["canvas", "preview", "split"]),
});

export const useBuilderStore = create<BuilderState>()(
  persist(
    (set, get) => ({
      document: createInitialDocument(),
      past: [],
      future: [],
      canUndo: false,
      canRedo: false,
      selectedNodeId: null,
      activeTab: "canvas",
      exportModalOpen: false,
      templatesModalOpen: false,
      selectNode: (nodeId) => set({ selectedNodeId: nodeId }),
      setActiveTab: (tab) => set({ activeTab: tab }),
      setExportModalOpen: (open) => set({ exportModalOpen: open }),
      setTemplatesModalOpen: (open) => set({ templatesModalOpen: open }),
      undo: () => {
        const { past, document, future } = get();
        const previous = past[past.length - 1];
        if (!previous) return;
        set({
          document: previous,
          past: past.slice(0, -1),
          future: [document, ...future],
          canUndo: past.length - 1 > 0,
          canRedo: true,
          selectedNodeId: previous.rootNodeId,
        });
      },
      redo: () => {
        const { past, document, future } = get();
        const next = future[0];
        if (!next) return;
        set({
          document: next,
          past: [...past, document],
          future: future.slice(1),
          canUndo: true,
          canRedo: future.length - 1 > 0,
          selectedNodeId: next.rootNodeId,
        });
      },
      setPageMargin: (margin) =>
        set((state) => {
          const nextDocument = {
            ...state.document,
            page: { ...state.document.page, margin: Math.max(0, margin) },
          };
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      setPageSize: (size) =>
        set((state) => {
          const nextDocument = {
            ...state.document,
            page: { ...state.document.page, size },
          };
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      setPageOrientation: (orientation) =>
        set((state) => {
          const nextDocument = {
            ...state.document,
            page: { ...state.document.page, orientation },
          };
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      addNode: (type, containerId, index) => {
        const { document, past } = get();
        const containerNode = document.nodes[containerId];
        if (!containerNode || !isContainerNode(containerNode)) return null;
        const node = createDefaultNode(type);
        const nextDocument = addNodeToContainer(document, containerId, node, index);
        set({
          document: nextDocument,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
          selectedNodeId: node.id,
        });
        return node.id;
      },
      updateNodeProps: (nodeId, patch) =>
        set((state) => {
          const nextDocument = setNodeProps(state.document, nodeId, patch);
          if (nextDocument === state.document) return {};
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      updateNodeStyle: (nodeId, patch) =>
        set((state) => {
          const nextDocument = setNodeStyle(state.document, nodeId, patch);
          if (nextDocument === state.document) return {};
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      reorderNode: (nodeId, fromContainerId, toContainerId, toIndex) =>
        set((state) => {
          const nextDocument = moveNode(state.document, nodeId, fromContainerId, toContainerId, toIndex);
          if (nextDocument === state.document) return {};
          return {
            document: nextDocument,
            past: [...state.past, state.document].slice(-50),
            future: [],
            canUndo: true,
            canRedo: false,
          };
        }),
      deleteSelectedNode: () => {
        const { selectedNodeId, document, past } = get();
        if (!selectedNodeId || selectedNodeId === document.rootNodeId) return;
        const nextDocument = deleteNodeById(document, selectedNodeId);
        if (nextDocument === document) return;
        set({
          document: nextDocument,
          selectedNodeId: nextDocument.rootNodeId,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
        });
      },
      duplicateSelectedNode: () => {
        const { selectedNodeId, document, past } = get();
        if (!selectedNodeId) return;
        const result = duplicateNodeById(document, selectedNodeId);
        if (!result) return;
        set({
          document: result.document,
          selectedNodeId: result.duplicatedNodeId,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
        });
      },
      moveSelectedNodeByOffset: (offset) => {
        const { selectedNodeId, document, past } = get();
        if (!selectedNodeId) return;
        const nextDocument = moveNodeByOffset(document, selectedNodeId, offset);
        if (nextDocument === document) return;
        set({
          document: nextDocument,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
        });
      },
      applyTemplate: (templateId) => {
        const { document, past } = get();
        const template = BUILDER_TEMPLATES.find((item) => item.id === templateId);
        if (!template) return;
        const nextDocument = structuredClone(template.document);
        set({
          document: nextDocument,
          selectedNodeId: nextDocument.rootNodeId,
          templatesModalOpen: false,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
        });
      },
      resetDocument: () => {
        const next = createInitialDocument();
        const { document, past } = get();
        set({
          document: next,
          selectedNodeId: next.rootNodeId,
          past: [...past, document].slice(-50),
          future: [],
          canUndo: true,
          canRedo: false,
        });
      },
    }),
    {
      name: "speed-pdf-builder",
      partialize: (state) => ({
        document: state.document,
        selectedNodeId: state.selectedNodeId,
        activeTab: state.activeTab,
      }),
      merge: (persisted, current) => {
        const parsed = persistedSchema.safeParse(persisted);
        if (!parsed.success) return current;

        const parentLookup = buildParentLookup(parsed.data.document);
        if (!parentLookup[parsed.data.document.rootNodeId]) {
          return {
            ...current,
            ...parsed.data,
          };
        }
        return current;
      },
    },
  ),
);
