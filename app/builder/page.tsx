"use client";

import { useEffect, useState } from "react";
import { DndContext, type DragEndEvent } from "@dnd-kit/core";
import Link from "next/link";
import {
  ArrowLeft,
  Undo2,
  Redo2,
  Copy,
  Trash2,
  RotateCcw,
  Download,
  LayoutTemplate,
  Zap,
  PanelLeft,
  Eye,
  Columns2,
} from "lucide-react";
import { Canvas } from "@/components/Builder/Canvas";
import { DeleteConfirmModal } from "@/components/Builder/DeleteConfirmModal";
import { ExportModal } from "@/components/Builder/ExportModal";
import { Inspector } from "@/components/Builder/Inspector";
import { Palette } from "@/components/Builder/Palette";
import { Preview } from "@/components/Builder/Preview";
import { TemplatesModal } from "@/components/Builder/TemplatesModal";
import { generateTemplateJson, generateTemplateTsx } from "@/lib/codegen";
import { buildParentLookup } from "@/lib/documentUtils";
import { downloadTextFile } from "@/lib/download";
import { documentSchema, isContainerNode, NODE_TYPES, type NodeType } from "@/lib/schema";
import { useBuilderStore } from "@/lib/store";
import { BUILDER_TEMPLATES } from "@/lib/templates";

/* ── Types ── */
type DropTarget =
  | { kind: "container"; containerId: string }
  | { kind: "before-node"; containerId: string; indexReferenceNodeId: string };

/* ── Helpers ── */
function isContainerLike(node: unknown): node is { childrenIds: string[] } {
  return typeof node === "object" && node !== null && "childrenIds" in node;
}

function resolveDropTarget(
  overId: string,
  parentByNodeId: Record<string, string | null>,
  rootNodeId: string,
  nodes: Record<string, unknown>,
): DropTarget {
  if (overId.startsWith("container:")) {
    return { kind: "container", containerId: overId.replace("container:", "") };
  }
  const overNode = nodes[overId];
  if (isContainerLike(overNode)) {
    return { kind: "container", containerId: overId };
  }
  const parentId = parentByNodeId[overId] ?? rootNodeId;
  return { kind: "before-node", containerId: parentId, indexReferenceNodeId: overId };
}

function isDescendantOfContainer(
  parentByNodeId: Record<string, string | null>,
  nodeId: string,
  possibleDescendantId: string,
): boolean {
  let current = parentByNodeId[possibleDescendantId] ?? null;
  while (current) {
    if (current === nodeId) return true;
    current = parentByNodeId[current] ?? null;
  }
  return false;
}

/* ── Tab config ── */
const TABS = [
  { key: "canvas" as const, label: "Canvas", icon: PanelLeft },
  { key: "preview" as const, label: "Preview", icon: Eye },
  { key: "split" as const, label: "Split", icon: Columns2 },
];

export default function BuilderPage() {
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);

  const {
    document,
    selectedNodeId,
    activeTab,
    canRedo,
    canUndo,
    exportModalOpen,
    templatesModalOpen,
    selectNode,
    setActiveTab,
    setExportModalOpen,
    setTemplatesModalOpen,
    setPageMargin,
    setPageSize,
    setPageOrientation,
    addNode,
    updateNodeProps,
    updateNodeStyle,
    reorderNode,
    deleteSelectedNode,
    duplicateSelectedNode,
    moveSelectedNodeByOffset,
    applyTemplate,
    undo,
    redo,
    resetDocument,
  } = useBuilderStore();

  const parentByNodeId = buildParentLookup(document);
  const exportedTsx = generateTemplateTsx(document);
  const canEditSelectedNode = Boolean(selectedNodeId && selectedNodeId !== document.rootNodeId);

  /* ── Keyboard shortcuts ── */
  useEffect(() => {
    function isEditableTarget(target: EventTarget | null): boolean {
      if (!(target instanceof HTMLElement)) return false;
      const tag = target.tagName.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return true;
      return target.isContentEditable;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (isEditableTarget(event.target)) return;
      const key = event.key.toLowerCase();
      const withMeta = event.metaKey || event.ctrlKey;

      if (withMeta && key === "z" && !event.shiftKey) {
        event.preventDefault();
        undo();
        return;
      }
      if (withMeta && key === "z" && event.shiftKey) {
        event.preventDefault();
        redo();
        return;
      }
      if ((key === "backspace" || key === "delete") && canEditSelectedNode) {
        event.preventDefault();
        setDeleteModalOpen(true);
        return;
      }
      if (key === "arrowup" && canEditSelectedNode) {
        event.preventDefault();
        moveSelectedNodeByOffset(-1);
        return;
      }
      if (key === "arrowdown" && canEditSelectedNode) {
        event.preventDefault();
        moveSelectedNodeByOffset(1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [canEditSelectedNode, moveSelectedNodeByOffset, redo, undo]);

  /* ── Drag & drop ── */
  function handleDragEnd(event: DragEndEvent) {
    const activeId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    if (!overId) return;

    const target = resolveDropTarget(overId, parentByNodeId, document.rootNodeId, document.nodes);
    const targetContainer = document.nodes[target.containerId];
    if (!targetContainer || !("childrenIds" in targetContainer)) return;

    const index =
      target.kind === "before-node"
        ? Math.max(0, targetContainer.childrenIds.indexOf(target.indexReferenceNodeId))
        : targetContainer.childrenIds.length;

    if (activeId.startsWith("palette:")) {
      const type = activeId.replace("palette:", "") as NodeType;
      if (NODE_TYPES.includes(type)) addNode(type, target.containerId, index);
      return;
    }

    if (!document.nodes[activeId]) return;
    const sourceContainerId = parentByNodeId[activeId];
    if (!sourceContainerId) return;

    const sourceContainer = document.nodes[sourceContainerId];
    if (!sourceContainer || !("childrenIds" in sourceContainer)) return;
    if (target.kind === "before-node" && activeId === target.indexReferenceNodeId) return;
    if (target.containerId === activeId) return;
    if (isDescendantOfContainer(parentByNodeId, activeId, target.containerId)) return;

    const sourceIndex = sourceContainer.childrenIds.indexOf(activeId);
    let targetIndex = index;
    if (sourceContainerId === target.containerId && sourceIndex < targetIndex) targetIndex -= 1;
    if (sourceContainerId === target.containerId && sourceIndex === targetIndex) return;

    reorderNode(activeId, sourceContainerId, target.containerId, targetIndex);
  }

  /* ── Click-to-add handler ── */
  function handleClickAdd(type: NodeType) {
    // If the selected node is a container, add inside it.
    // Otherwise, add to the end of the root.
    const selectedNode = selectedNodeId ? document.nodes[selectedNodeId] : null;
    const targetContainerId =
      selectedNode && isContainerNode(selectedNode)
        ? selectedNodeId!
        : document.rootNodeId;

    addNode(type, targetContainerId);
  }

  /* ── Export handler ── */
  function handleExport() {
    const parsed = documentSchema.safeParse(document);
    if (!parsed.success) {
      alert("The document schema is not valid. Please check the current state.");
      return;
    }
    setExportModalOpen(true);
  }

  return (
    <main className="noise-bg relative flex h-screen flex-col overflow-hidden bg-[#06070a] text-slate-100">
      {/* ── Subtle ambient glow ── */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -left-20 -top-20 h-[300px] w-[300px] rounded-full bg-cyan-500/5 blur-[100px]" />
        <div className="absolute -bottom-20 -right-20 h-[300px] w-[300px] rounded-full bg-violet-500/5 blur-[100px]" />
      </div>

      {/* ════════════ TOP BAR ════════════ */}
      <header className="relative z-20 flex items-center justify-between border-b border-white/6 bg-[#0a0b12]/90 px-4 py-3 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/3 px-3 py-1.5 text-xs text-slate-400 transition hover:border-white/12 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Link>

          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-bold tracking-tight text-white">
              Speed PDF
            </span>
            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-medium text-slate-500">
              Builder
            </span>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center rounded-xl border border-white/6 bg-white/3 p-1">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${activeTab === tab.key
                  ? "bg-linear-to-r from-cyan-400/15 to-violet-400/15 text-white shadow-sm"
                  : "text-slate-500 hover:text-slate-300"
                }`}
              onClick={() => setActiveTab(tab.key)}
            >
              <tab.icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white disabled:opacity-30"
            onClick={() => setTemplatesModalOpen(true)}
            title="Templates"
          >
            <LayoutTemplate className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white disabled:opacity-30"
            onClick={undo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white disabled:opacity-30"
            onClick={redo}
            disabled={!canRedo}
            title="Redo (Ctrl+Shift+Z)"
          >
            <Redo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white disabled:opacity-30"
            onClick={duplicateSelectedNode}
            disabled={!selectedNodeId || selectedNodeId === document.rootNodeId}
            title="Duplicate"
          >
            <Copy className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="rounded-lg border border-red-500/10 bg-red-500/5 p-2 text-red-400/60 transition hover:border-red-500/20 hover:text-red-400 disabled:opacity-30"
            onClick={() => setDeleteModalOpen(true)}
            disabled={!canEditSelectedNode}
            title="Delete"
          >
            <Trash2 className="h-4 w-4" />
          </button>

          <div className="mx-1 h-5 w-px bg-white/8" />

          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white"
            onClick={resetDocument}
            title="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="flex items-center gap-1.5 rounded-lg bg-linear-to-r from-cyan-500 to-violet-500 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/10 transition hover:brightness-110"
            onClick={handleExport}
          >
            <Download className="h-3.5 w-3.5" />
            Export
          </button>
        </div>
      </header>

      {/* ════════════ MAIN BUILDER AREA ════════════ */}
      <DndContext onDragEnd={handleDragEnd}>
        <section className="relative z-10 grid flex-1 grid-cols-[264px_1fr_320px] gap-0 overflow-hidden">
          {/* Left — Palette */}
          <div className="border-r border-white/6 bg-[#0a0b12]/70">
            <Palette onClickAdd={handleClickAdd} />
          </div>

          {/* Center — Canvas / Preview */}
          <div className="overflow-hidden bg-[#08090e]">
            {activeTab === "canvas" ? (
              <Canvas document={document} selectedNodeId={selectedNodeId} onSelect={selectNode} />
            ) : activeTab === "preview" ? (
              <Preview document={document} />
            ) : (
              <div className="grid h-full grid-cols-2 gap-0 divide-x divide-white/6">
                <Canvas document={document} selectedNodeId={selectedNodeId} onSelect={selectNode} />
                <Preview document={document} />
              </div>
            )}
          </div>

          {/* Right — Inspector */}
          <div className="border-l border-white/6 bg-[#0a0b12]/70">
            <Inspector
              document={document}
              selectedNodeId={selectedNodeId}
              onUpdateProps={updateNodeProps}
              onUpdateStyle={updateNodeStyle}
              onPageMarginChange={setPageMargin}
              onPageSizeChange={setPageSize}
              onPageOrientationChange={setPageOrientation}
            />
          </div>
        </section>
      </DndContext>

      {/* ── Modals ── */}
      <ExportModal
        open={exportModalOpen}
        code={exportedTsx}
        onClose={() => setExportModalOpen(false)}
        onDownloadTsx={() => downloadTextFile("Template.tsx", exportedTsx, "text/plain;charset=utf-8")}
        onDownloadJson={() => downloadTextFile("template.json", generateTemplateJson(document), "application/json;charset=utf-8")}
      />
      <TemplatesModal
        open={templatesModalOpen}
        templates={BUILDER_TEMPLATES}
        onClose={() => setTemplatesModalOpen(false)}
        onUseTemplate={applyTemplate}
      />
      <DeleteConfirmModal
        open={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        onConfirm={() => {
          deleteSelectedNode();
          setDeleteModalOpen(false);
        }}
      />
    </main>
  );
}
