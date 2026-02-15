"use client";

import type { NodeType } from "@/lib/schema";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

type CommandPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onAddNode: (type: NodeType) => void;
  onUndo: () => void;
  onRedo: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onExport: () => void;
  onOpenTemplates: () => void;
  onReset: () => void;
  onSwitchTab: (tab: "canvas" | "preview") => void;
};

const nodeCommands: Array<{ type: NodeType; label: string }> = [
  { type: "header", label: "Header" },
  { type: "footer", label: "Footer" },
  { type: "text", label: "Text" },
  { type: "list", label: "List" },
  { type: "table", label: "Table" },
  { type: "icon", label: "Icon" },
  { type: "qrcode", label: "QRCode" },
  { type: "pageBreak", label: "PageBreak" },
  { type: "image", label: "Image" },
  { type: "divider", label: "Divider" },
  { type: "spacer", label: "Spacer" },
  { type: "box", label: "Box" },
  { type: "row", label: "Row" },
  { type: "column", label: "Column" },
];

export function CommandPalette({
  open,
  onOpenChange,
  onAddNode,
  onUndo,
  onRedo,
  onDuplicate,
  onDelete,
  onMoveUp,
  onMoveDown,
  onExport,
  onOpenTemplates,
  onReset,
  onSwitchTab,
}: CommandPaletteProps) {
  const run = (action: () => void) => {
    action();
    onOpenChange(false);
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange} title="PDF Builder Commands">
      <CommandInput placeholder="Type a command..." />
      <CommandList>
        <CommandEmpty>No commands found matching that text.</CommandEmpty>

        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => run(onUndo)}>
            Undo
            <CommandShortcut>Ctrl/Cmd+Z</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onRedo)}>
            Redo
            <CommandShortcut>Ctrl/Cmd+Shift+Z</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onMoveUp)}>
            Move node up
            <CommandShortcut>↑</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onMoveDown)}>
            Move node down
            <CommandShortcut>↓</CommandShortcut>
          </CommandItem>
          <CommandItem onSelect={() => run(onDuplicate)}>Duplicate node</CommandItem>
          <CommandItem onSelect={() => run(onDelete)}>Delete node</CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="View & File">
          <CommandItem onSelect={() => run(() => onSwitchTab("canvas"))}>Go to Canvas</CommandItem>
          <CommandItem onSelect={() => run(() => onSwitchTab("preview"))}>Go to Preview</CommandItem>
          <CommandItem onSelect={() => run(onOpenTemplates)}>Open Templates</CommandItem>
          <CommandItem onSelect={() => run(onExport)}>Export template</CommandItem>
          <CommandItem onSelect={() => run(onReset)}>Reset document</CommandItem>
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Add nodes">
          {nodeCommands.map((item) => (
            <CommandItem key={item.type} onSelect={() => run(() => onAddNode(item.type))}>
              Add {item.label}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
