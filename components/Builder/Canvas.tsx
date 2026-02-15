"use client";

import { useEffect, useRef, useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Heading,
  PanelBottom,
  Type,
  List,
  Table2,
  Smile,
  QrCode,
  SeparatorHorizontal,
  ImageIcon,
  Minus,
  MoveVertical,
  Square,
  Columns3,
  Rows3,
  GripVertical,
  AlertTriangle,
} from "lucide-react";
import type { DocumentNode, DocumentSchema } from "@/lib/schema";
import { getPageDimensions, isContainerNode } from "@/lib/schema";

type CanvasProps = {
  document: DocumentSchema;
  selectedNodeId: string | null;
  onSelect: (nodeId: string) => void;
};

/* ── Icon map for node types ── */
const NODE_ICON_MAP: Record<string, React.ElementType> = {
  header: Heading,
  footer: PanelBottom,
  text: Type,
  list: List,
  table: Table2,
  icon: Smile,
  qrcode: QrCode,
  pageBreak: SeparatorHorizontal,
  image: ImageIcon,
  divider: Minus,
  spacer: MoveVertical,
  box: Square,
  row: Columns3,
  column: Rows3,
};

/* ── Node label ── */
function nodeLabel(node: DocumentNode): string {
  if (node.type === "text") return `Text: "${node.props.content.slice(0, 30)}"`;
  if (node.type === "header") return `Header: "${node.props.content.slice(0, 30)}"`;
  if (node.type === "footer") return `Footer: "${node.props.content.slice(0, 30)}"`;
  if (node.type === "list") return `List (${node.props.items.length} items)`;
  if (node.type === "table") return `Table (${node.props.rows.length} rows)`;
  if (node.type === "icon") return `Icon: ${node.props.name}`;
  if (node.type === "qrcode") return `QR: ${node.props.value.slice(0, 20)}`;
  if (node.type === "pageBreak") return "Page Break";
  if (node.type === "image") return "Image";
  if (node.type === "divider") return "Divider";
  if (node.type === "spacer") return `Spacer (${node.props.height}px)`;
  if (node.type === "box") return "Box";
  if (node.type === "row") return "Row";
  if (node.type === "column") return "Column";
  return node.type;
}

/* ── Container drop zone ── */
function ContainerDropZone({
  containerId,
  children,
}: {
  containerId: string;
  children: React.ReactNode;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: `container:${containerId}`,
    data: { kind: "container", containerId },
  });

  return (
    <div
      ref={setNodeRef}
      className={`space-y-1.5 rounded-lg p-1.5 transition-colors ${
        isOver ? "bg-cyan-500/8 ring-1 ring-cyan-500/20" : "bg-transparent"
      }`}
    >
      {children}
    </div>
  );
}

/* ── Sortable node ── */
function SortableNode({
  node,
  document,
  selectedNodeId,
  onSelect,
}: {
  node: DocumentNode;
  document: DocumentSchema;
  selectedNodeId: string | null;
  onSelect: (nodeId: string) => void;
}) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({
    id: node.id,
    data: { kind: "node", nodeId: node.id },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isSelected = selectedNodeId === node.id;
  const container = isContainerNode(node);
  const Icon = NODE_ICON_MAP[node.type] || Square;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border transition-all ${
        isSelected
          ? "border-cyan-500/40 bg-cyan-500/8 shadow-[0_0_12px_rgba(34,211,238,0.08)]"
          : "border-white/6 bg-white/2 hover:border-white/10"
      }`}
      onClick={(event) => {
        event.stopPropagation();
        onSelect(node.id);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.stopPropagation();
          onSelect(node.id);
        }
      }}
    >
      {/* Node header */}
      <div className="flex items-center gap-2 px-2.5 py-2">
        <Icon className={`h-3.5 w-3.5 shrink-0 ${isSelected ? "text-cyan-400" : "text-slate-600"}`} />
        <p className={`flex-1 truncate text-[11px] font-medium ${isSelected ? "text-cyan-200" : "text-slate-400"}`}>
          {nodeLabel(node)}
        </p>
        <button
          type="button"
          className="rounded p-0.5 text-slate-600 transition hover:bg-white/5 hover:text-slate-400"
          {...listeners}
          {...attributes}
          onClick={(event) => event.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Container children */}
      {container ? (
        <div className="px-1.5 pb-1.5">
          <ContainerDropZone containerId={node.id}>
            <SortableContext items={node.childrenIds} strategy={verticalListSortingStrategy}>
              {node.childrenIds.length === 0 ? (
                <div className="rounded-md border border-dashed border-white/8 px-3 py-3 text-center text-[10px] text-slate-600">
                  Drop blocks here
                </div>
              ) : (
                <div className="space-y-1.5">
                  {node.childrenIds.map((childId) => {
                    const child = document.nodes[childId];
                    if (!child) return null;
                    return (
                      <SortableNode
                        key={child.id}
                        node={child}
                        document={document}
                        selectedNodeId={selectedNodeId}
                        onSelect={onSelect}
                      />
                    );
                  })}
                </div>
              )}
            </SortableContext>
          </ContainerDropZone>
        </div>
      ) : null}
    </div>
  );
}

/* ── Main Canvas component ── */
export function Canvas({ document, selectedNodeId, onSelect }: CanvasProps) {
  const rootNode = document.nodes[document.rootNodeId];
  const contentRef = useRef<HTMLDivElement | null>(null);
  const [isOverflowingPage, setIsOverflowingPage] = useState(false);
  const pageDims = getPageDimensions(document.page.size, document.page.orientation);
  const scale = 0.92;
  const canvasWidth = pageDims.width * scale;
  const canvasHeight = pageDims.height * scale;

  useEffect(() => {
    const element = contentRef.current;
    if (!element) return;

    const updateOverflowState = () => {
      const hasOverflow = element.scrollHeight > element.clientHeight + 1;
      setIsOverflowingPage(hasOverflow);
    };

    updateOverflowState();
    const observer = new ResizeObserver(updateOverflowState);
    observer.observe(element);
    return () => observer.disconnect();
  }, [document]);

  if (!rootNode || !isContainerNode(rootNode)) {
    return (
      <section className="grid h-full place-items-center p-4">
        <p className="text-sm text-red-400">The root node is not valid.</p>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col p-4">
      {/* Canvas header */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-semibold text-slate-400">Canvas</h2>
          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-600">
            {document.page.size} {document.page.orientation === "landscape" ? "↔" : "↕"} — {document.page.margin}px margin
          </span>
        </div>
        {isOverflowingPage && (
          <div className="flex items-center gap-1.5 rounded-md bg-amber-500/10 px-2 py-1">
            <AlertTriangle className="h-3 w-3 text-amber-400" />
            <span className="text-[10px] text-amber-400">Content exceeds page</span>
          </div>
        )}
      </div>

      {/* Canvas area with centered A4 page */}
      <div className="grid flex-1 place-items-center overflow-auto rounded-xl border border-white/6 bg-[#060710] dot-grid">
        <div
          className="rounded-xl border border-white/8 bg-[#0e1021] shadow-2xl shadow-black/50"
          style={{
            width: canvasWidth,
            height: canvasHeight,
            padding: document.page.margin,
            boxSizing: "border-box",
          }}
        >
          <div ref={contentRef} className="h-full overflow-y-auto pr-1">
            <ContainerDropZone containerId={rootNode.id}>
              <SortableContext items={rootNode.childrenIds} strategy={verticalListSortingStrategy}>
                {rootNode.childrenIds.length === 0 ? (
                  <div className="grid h-full place-items-center rounded-lg border border-dashed border-white/10 text-xs text-slate-600">
                    Drag a block from the left panel
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    {rootNode.childrenIds.map((childId) => {
                      const child = document.nodes[childId];
                      if (!child) return null;
                      return (
                        <SortableNode
                          key={child.id}
                          node={child}
                          document={document}
                          selectedNodeId={selectedNodeId}
                          onSelect={onSelect}
                        />
                      );
                    })}
                  </div>
                )}
              </SortableContext>
            </ContainerDropZone>
          </div>
        </div>
      </div>
    </section>
  );
}
