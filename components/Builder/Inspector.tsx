"use client";

import { Settings2, Paintbrush } from "lucide-react";
import type { DocumentNode, DocumentSchema, NodeStyle, PageSize, PageOrientation } from "@/lib/schema";
import { PAGE_SIZES, PAGE_ORIENTATIONS } from "@/lib/schema";

type InspectorProps = {
  document: DocumentSchema;
  selectedNodeId: string | null;
  onUpdateProps: (nodeId: string, patch: Record<string, unknown>) => void;
  onUpdateStyle: (nodeId: string, patch: Partial<NodeStyle>) => void;
  onPageMarginChange: (value: number) => void;
  onPageSizeChange: (size: PageSize) => void;
  onPageOrientationChange: (orientation: PageOrientation) => void;
};

/* ── Reusable field wrapper ── */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="space-y-1">
      <span className="text-[10px] font-semibold uppercase tracking-wide text-slate-600">
        {label}
      </span>
      {children}
    </label>
  );
}

/* ── Styled input ── */
function Input({
  value,
  onChange,
  type = "text",
}: {
  value: string | number | undefined;
  onChange: (value: string) => void;
  type?: "text" | "number" | "color";
}) {
  if (type === "color") {
    return (
      <div className="flex items-center gap-2">
        <input
          type="color"
          className="h-8 w-8 cursor-pointer rounded-lg border border-white/12 bg-[#0f1120] p-0.5"
          value={value ?? "#000000"}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          className="builder-input flex-1"
          type="text"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    );
  }
  return (
    <input
      className="builder-input"
      type={type}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
    />
  );
}

/* ── Styled select ── */
function Select({
  value,
  options,
  onChange,
  allowEmpty = true,
}: {
  value: string | undefined;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  allowEmpty?: boolean;
}) {
  return (
    <select
      className="builder-select"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
    >
      {allowEmpty && <option value="">(none)</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

/* ── Styled textarea ── */
function TextArea({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <textarea
      className="builder-input min-h-20 resize-y"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/* ── Helpers ── */
function parseMaybeNumber(value: string): number | undefined {
  if (value.trim() === "") return undefined;
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
}

function parseListItems(value: string): string[] {
  return value
    .split("\n")
    .map((item) => item.trim())
    .filter(Boolean);
}

function rowsToText(rows: string[][]): string {
  return rows.map((row) => row.join(" | ")).join("\n");
}

function parseRows(value: string): string[][] {
  return value
    .split("\n")
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .filter((row) => row.length > 0 && row.some(Boolean));
}

/* ── Style fields section ── */
function StyleFields({
  node,
  onUpdateStyle,
}: {
  node: DocumentNode;
  onUpdateStyle: (patch: Partial<NodeStyle>) => void;
}) {
  return (
    <div className="space-y-3 border-t border-white/6 pt-3">
      <div className="flex items-center gap-2">
        <Paintbrush className="h-3.5 w-3.5 text-violet-400" />
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500">
          Style
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Field label="Padding">
          <Input value={node.style.padding} type="number" onChange={(v) => onUpdateStyle({ padding: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Margin">
          <Input value={node.style.margin} type="number" onChange={(v) => onUpdateStyle({ margin: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Background">
          <Input value={node.style.backgroundColor} type="color" onChange={(v) => onUpdateStyle({ backgroundColor: v })} />
        </Field>
        <Field label="Border Width">
          <Input value={node.style.borderWidth} type="number" onChange={(v) => onUpdateStyle({ borderWidth: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Border Color">
          <Input value={node.style.borderColor} type="color" onChange={(v) => onUpdateStyle({ borderColor: v })} />
        </Field>
        <Field label="Border Radius">
          <Input value={node.style.borderRadius} type="number" onChange={(v) => onUpdateStyle({ borderRadius: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Gap">
          <Input value={node.style.gap} type="number" onChange={(v) => onUpdateStyle({ gap: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Align Items">
          <Select
            value={node.style.alignItems}
            onChange={(v) => onUpdateStyle({ alignItems: (v || undefined) as NodeStyle["alignItems"] })}
            options={[
              { value: "flex-start", label: "flex-start" },
              { value: "center", label: "center" },
              { value: "flex-end", label: "flex-end" },
              { value: "stretch", label: "stretch" },
            ]}
          />
        </Field>
        <Field label="Justify">
          <Select
            value={node.style.justifyContent}
            onChange={(v) => onUpdateStyle({ justifyContent: (v || undefined) as NodeStyle["justifyContent"] })}
            options={[
              { value: "flex-start", label: "flex-start" },
              { value: "center", label: "center" },
              { value: "flex-end", label: "flex-end" },
              { value: "space-between", label: "space-between" },
              { value: "space-around", label: "space-around" },
              { value: "space-evenly", label: "space-evenly" },
            ]}
          />
        </Field>
        <Field label="Flex Direction">
          <Select
            value={node.style.flexDirection}
            onChange={(v) => onUpdateStyle({ flexDirection: (v || undefined) as NodeStyle["flexDirection"] })}
            options={[
              { value: "row", label: "row" },
              { value: "column", label: "column" },
            ]}
          />
        </Field>
        <Field label="Width">
          <Input value={node.style.width} type="number" onChange={(v) => onUpdateStyle({ width: parseMaybeNumber(v) })} />
        </Field>
        <Field label="Height">
          <Input value={node.style.height} type="number" onChange={(v) => onUpdateStyle({ height: parseMaybeNumber(v) })} />
        </Field>
      </div>
    </div>
  );
}

/* ══════════════ MAIN INSPECTOR ══════════════ */
export function Inspector({
  document,
  selectedNodeId,
  onUpdateProps,
  onUpdateStyle,
  onPageMarginChange,
  onPageSizeChange,
  onPageOrientationChange,
}: InspectorProps) {
  const node = selectedNodeId ? document.nodes[selectedNodeId] : null;

  return (
    <aside className="flex h-full flex-col overflow-hidden">
      {/* Header */}
      <div className="border-b border-white/6 px-4 py-3">
        <div className="flex items-center gap-2">
          <Settings2 className="h-4 w-4 text-slate-500" />
          <h2 className="font-display text-sm font-bold text-white">Inspector</h2>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 py-3">
        {/* Page settings */}
        <div className="space-y-2">
          <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-600">
            Page
          </p>
          <div className="grid grid-cols-2 gap-2">
            <Field label="Size">
              <Select
                value={document.page.size}
                options={PAGE_SIZES.map((s) => ({ value: s, label: s }))}
                onChange={(v) => onPageSizeChange(v as PageSize)}
                allowEmpty={false}
              />
            </Field>
            <Field label="Orientation">
              <Select
                value={document.page.orientation}
                options={PAGE_ORIENTATIONS.map((o) => ({
                  value: o,
                  label: o === "portrait" ? "Portrait" : "Landscape",
                }))}
                onChange={(v) => onPageOrientationChange(v as PageOrientation)}
                allowEmpty={false}
              />
            </Field>
          </div>
          <Field label="Margin">
            <Input
              value={document.page.margin}
              type="number"
              onChange={(value) => onPageMarginChange(Number(value) || 0)}
            />
          </Field>
        </div>

        {!node ? (
          <div className="rounded-lg border border-dashed border-white/6 px-3 py-6 text-center">
            <p className="text-xs text-slate-600">
              Select a node on the canvas to edit its properties.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Node info badge */}
            <div className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/2 px-3 py-2">
              <div className="h-2 w-2 rounded-full bg-cyan-400" />
              <div className="text-[11px]">
                <span className="font-medium text-slate-300">{node.type}</span>
                <span className="ml-2 text-slate-600">{node.id.slice(0, 8)}</span>
              </div>
            </div>

            {/* ── Type-specific property editors ── */}
            {node.type === "text" && (
              <div className="space-y-3">
                <Field label="Content">
                  <TextArea
                    value={node.props.content}
                    onChange={(v) => onUpdateProps(node.id, { content: v })}
                  />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Font size">
                    <Input value={node.style.fontSize} type="number" onChange={(v) => onUpdateStyle(node.id, { fontSize: parseMaybeNumber(v) })} />
                  </Field>
                  <Field label="Font weight">
                    <Select
                      value={typeof node.style.fontWeight === "string" ? node.style.fontWeight : String(node.style.fontWeight ?? "")}
                      onChange={(v) => onUpdateStyle(node.id, { fontWeight: (v || undefined) as NodeStyle["fontWeight"] })}
                      options={[
                        { value: "normal", label: "normal" },
                        { value: "bold", label: "bold" },
                        { value: "semibold", label: "semibold" },
                        { value: "heavy", label: "heavy" },
                      ]}
                    />
                  </Field>
                  <Field label="Color">
                    <Input value={node.style.color} type="color" onChange={(v) => onUpdateStyle(node.id, { color: v })} />
                  </Field>
                  <Field label="Text align">
                    <Select
                      value={node.style.textAlign}
                      onChange={(v) => onUpdateStyle(node.id, { textAlign: (v || undefined) as NodeStyle["textAlign"] })}
                      options={[
                        { value: "left", label: "left" },
                        { value: "center", label: "center" },
                        { value: "right", label: "right" },
                        { value: "justify", label: "justify" },
                      ]}
                    />
                  </Field>
                </div>
              </div>
            )}

            {(node.type === "header" || node.type === "footer") && (
              <Field label="Content">
                <TextArea
                  value={node.props.content}
                  onChange={(v) => onUpdateProps(node.id, { content: v })}
                />
              </Field>
            )}

            {node.type === "list" && (
              <div className="space-y-3">
                <Field label="Items (one per line)">
                  <TextArea
                    value={node.props.items.join("\n")}
                    onChange={(v) => onUpdateProps(node.id, { items: parseListItems(v) })}
                  />
                </Field>
                <Field label="Bullet">
                  <Select
                    value={node.props.bullet}
                    onChange={(v) => onUpdateProps(node.id, { bullet: v })}
                    options={[
                      { value: "disc", label: "disc" },
                      { value: "dash", label: "dash" },
                      { value: "number", label: "number" },
                    ]}
                  />
                </Field>
              </div>
            )}

            {node.type === "table" && (
              <div className="space-y-3">
                <Field label="Columns (comma separated)">
                  <Input
                    value={node.props.columns.join(", ")}
                    onChange={(v) =>
                      onUpdateProps(node.id, {
                        columns: v
                          .split(",")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </Field>
                <Field label="Rows (use | for cells)">
                  <TextArea
                    value={rowsToText(node.props.rows)}
                    onChange={(v) => onUpdateProps(node.id, { rows: parseRows(v) })}
                  />
                </Field>
                <Field label="Header row">
                  <Select
                    value={node.props.header ? "yes" : "no"}
                    onChange={(v) => onUpdateProps(node.id, { header: v === "yes" })}
                    options={[
                      { value: "yes", label: "Yes" },
                      { value: "no", label: "No" },
                    ]}
                  />
                </Field>
              </div>
            )}

            {node.type === "icon" && (
              <Field label="Icon">
                <Select
                  value={node.props.name}
                  onChange={(v) => onUpdateProps(node.id, { name: v })}
                  options={[
                    { value: "check", label: "check" },
                    { value: "warning", label: "warning" },
                    { value: "info", label: "info" },
                    { value: "mail", label: "mail" },
                  ]}
                />
              </Field>
            )}

            {node.type === "qrcode" && (
              <div className="space-y-3">
                <Field label="Value">
                  <Input value={node.props.value} onChange={(v) => onUpdateProps(node.id, { value: v })} />
                </Field>
                <Field label="Size">
                  <Input value={node.props.size} type="number" onChange={(v) => onUpdateProps(node.id, { size: Number(v) || 96 })} />
                </Field>
              </div>
            )}

            {node.type === "image" && (
              <div className="space-y-3">
                <Field label="Image URL">
                  <Input value={node.props.src} onChange={(v) => onUpdateProps(node.id, { src: v })} />
                </Field>
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Fit">
                    <Select
                      value={node.props.fit}
                      onChange={(v) => onUpdateProps(node.id, { fit: v })}
                      options={[
                        { value: "contain", label: "contain" },
                        { value: "cover", label: "cover" },
                      ]}
                    />
                  </Field>
                  <Field label="Width">
                    <Input value={node.style.width} type="number" onChange={(v) => onUpdateStyle(node.id, { width: parseMaybeNumber(v) })} />
                  </Field>
                  <Field label="Height">
                    <Input value={node.style.height} type="number" onChange={(v) => onUpdateStyle(node.id, { height: parseMaybeNumber(v) })} />
                  </Field>
                </div>
              </div>
            )}

            {node.type === "divider" && (
              <div className="grid grid-cols-2 gap-2">
                <Field label="Thickness">
                  <Input value={node.props.thickness} type="number" onChange={(v) => onUpdateProps(node.id, { thickness: Number(v) || 1 })} />
                </Field>
                <Field label="Color">
                  <Input value={node.props.color} type="color" onChange={(v) => onUpdateProps(node.id, { color: v })} />
                </Field>
                <Field label="Margin">
                  <Input value={node.props.margin} type="number" onChange={(v) => onUpdateProps(node.id, { margin: Number(v) || 0 })} />
                </Field>
              </div>
            )}

            {node.type === "spacer" && (
              <Field label="Height">
                <Input value={node.props.height} type="number" onChange={(v) => onUpdateProps(node.id, { height: Number(v) || 0 })} />
              </Field>
            )}

            {/* Style fields (always shown) */}
            <StyleFields node={node} onUpdateStyle={(patch) => onUpdateStyle(node.id, patch)} />
          </div>
        )}
      </div>
    </aside>
  );
}
