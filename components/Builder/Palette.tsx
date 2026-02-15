"use client";

import { useDraggable } from "@dnd-kit/core";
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
  Plus,
} from "lucide-react";
import type { NodeType } from "@/lib/schema";

/* ── Block definitions with icons ── */
const BLOCKS: Array<{
  type: NodeType;
  label: string;
  description: string;
  icon: React.ElementType;
  category: "content" | "layout" | "media";
}> = [
  { type: "header", label: "Header", description: "Main title", icon: Heading, category: "content" },
  { type: "footer", label: "Footer", description: "Footer text", icon: PanelBottom, category: "content" },
  { type: "text", label: "Text", description: "Text block", icon: Type, category: "content" },
  { type: "list", label: "List", description: "Bulleted or numbered list", icon: List, category: "content" },
  { type: "table", label: "Table", description: "Simple data table", icon: Table2, category: "content" },
  { type: "icon", label: "Icon", description: "Basic icon (check/info...)", icon: Smile, category: "media" },
  { type: "qrcode", label: "QRCode", description: "QR code from URL/text", icon: QrCode, category: "media" },
  { type: "image", label: "Image", description: "Image from URL", icon: ImageIcon, category: "media" },
  { type: "divider", label: "Divider", description: "Separator line", icon: Minus, category: "layout" },
  { type: "spacer", label: "Spacer", description: "Vertical space", icon: MoveVertical, category: "layout" },
  { type: "pageBreak", label: "PageBreak", description: "Page break", icon: SeparatorHorizontal, category: "layout" },
  { type: "box", label: "Box", description: "Generic container", icon: Square, category: "layout" },
  { type: "row", label: "Row", description: "Horizontal container", icon: Columns3, category: "layout" },
  { type: "column", label: "Column", description: "Vertical container", icon: Rows3, category: "layout" },
];

/* ── Group blocks by category ── */
const CATEGORIES = [
  { key: "content" as const, label: "Content" },
  { key: "media" as const, label: "Media" },
  { key: "layout" as const, label: "Layout" },
];

/* ── Draggable palette item (click to add OR drag) ── */
function PaletteItem({
  type,
  label,
  description,
  icon: Icon,
  onClickAdd,
}: {
  type: NodeType;
  label: string;
  description: string;
  icon: React.ElementType;
  onClickAdd: (type: NodeType) => void;
}) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: `palette:${type}`,
    data: { source: "palette", type },
  });

  return (
    <div
      ref={setNodeRef}
      className="group flex w-full items-center gap-2 rounded-xl border border-white/4 bg-white/2 text-left transition-all hover:border-cyan-500/20 hover:bg-cyan-500/5"
      style={{ opacity: isDragging ? 0.4 : 1 }}
    >
      {/* Clickable area — click to add */}
      <button
        type="button"
        className="flex flex-1 items-center gap-3 px-3 py-2.5"
        onClick={() => onClickAdd(type)}
      >
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/6 bg-white/3 transition group-hover:border-cyan-500/20 group-hover:bg-cyan-500/8">
          <Icon className="h-4 w-4 text-slate-500 transition group-hover:text-cyan-400" />
        </div>
        <div className="min-w-0 flex flex-col items-start">
          <p className="truncate text-xs font-semibold text-slate-300 group-hover:text-white">
            {label}
          </p>
          <p className="truncate text-[10px] text-slate-600 group-hover:text-slate-400">
            {description}
          </p>
        </div>
      </button>

      {/* Drag handle — hold to drag */}
      <button
        type="button"
        className="flex h-full shrink-0 items-center rounded-r-xl px-2 text-slate-700 transition hover:bg-white/5 hover:text-slate-400"
        title="Drag to position"
        {...listeners}
        {...attributes}
      >
        <GripVertical className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ── Component props ── */
type PaletteProps = {
  onClickAdd: (type: NodeType) => void;
};

export function Palette({ onClickAdd }: PaletteProps) {
  return (
    <aside className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-white/6 px-4 py-3">
        <h2 className="font-display text-sm font-bold text-white">Blocks</h2>
        <p className="mt-0.5 text-[10px] text-slate-600">
          Click to add or drag with <GripVertical className="inline h-3 w-3" />
        </p>
      </div>

      {/* Block list */}
      <div className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {CATEGORIES.map((cat) => {
          const blocks = BLOCKS.filter((b) => b.category === cat.key);
          return (
            <div key={cat.key}>
              <p className="mb-2 px-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-600">
                {cat.label}
              </p>
              <div className="space-y-1">
                {blocks.map((block) => (
                  <PaletteItem
                    key={block.type}
                    type={block.type}
                    label={block.label}
                    description={block.description}
                    icon={block.icon}
                    onClickAdd={onClickAdd}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
