import { z } from "zod";

export const NODE_TYPES = [
  "text",
  "header",
  "footer",
  "list",
  "table",
  "icon",
  "qrcode",
  "pageBreak",
  "image",
  "divider",
  "spacer",
  "box",
  "row",
  "column",
] as const;

export type NodeType = (typeof NODE_TYPES)[number];

export const CONTAINER_NODE_TYPES: NodeType[] = ["box", "row", "column"];

export type NodeStyle = {
  padding?: number;
  margin?: number;
  backgroundColor?: string;
  borderWidth?: number;
  borderColor?: string;
  borderRadius?: number;
  gap?: number;
  alignItems?: "flex-start" | "center" | "flex-end" | "stretch";
  justifyContent?:
    | "flex-start"
    | "center"
    | "flex-end"
    | "space-between"
    | "space-around"
    | "space-evenly";
  flexDirection?: "row" | "column";
  fontSize?: number;
  fontWeight?: "normal" | "bold" | "semibold" | "heavy" | number;
  color?: string;
  textAlign?: "left" | "center" | "right" | "justify";
  width?: number;
  height?: number;
  objectFit?: "contain" | "cover" | "fill" | "none" | "scale-down";
};

const styleSchema = z.object({
  padding: z.number().optional(),
  margin: z.number().optional(),
  backgroundColor: z.string().optional(),
  borderWidth: z.number().optional(),
  borderColor: z.string().optional(),
  borderRadius: z.number().optional(),
  gap: z.number().optional(),
  alignItems: z.enum(["flex-start", "center", "flex-end", "stretch"]).optional(),
  justifyContent: z
    .enum([
      "flex-start",
      "center",
      "flex-end",
      "space-between",
      "space-around",
      "space-evenly",
    ])
    .optional(),
  flexDirection: z.enum(["row", "column"]).optional(),
  fontSize: z.number().optional(),
  fontWeight: z.union([z.enum(["normal", "bold", "semibold", "heavy"]), z.number()]).optional(),
  color: z.string().optional(),
  textAlign: z.enum(["left", "center", "right", "justify"]).optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  objectFit: z.enum(["contain", "cover", "fill", "none", "scale-down"]).optional(),
});

const baseNodeSchema = z.object({
  id: z.string(),
  style: styleSchema.default({}),
});

const textNodeSchema = baseNodeSchema.extend({
  type: z.literal("text"),
  props: z.object({
    content: z.string().default("New text"),
  }),
});

const headerNodeSchema = baseNodeSchema.extend({
  type: z.literal("header"),
  props: z.object({
    content: z.string().default("Header"),
  }),
});

const footerNodeSchema = baseNodeSchema.extend({
  type: z.literal("footer"),
  props: z.object({
    content: z.string().default("Footer"),
  }),
});

const listNodeSchema = baseNodeSchema.extend({
  type: z.literal("list"),
  props: z.object({
    items: z.array(z.string()).default(["Item 1", "Item 2"]),
    bullet: z.enum(["disc", "dash", "number"]).default("disc"),
  }),
});

const tableNodeSchema = baseNodeSchema.extend({
  type: z.literal("table"),
  props: z.object({
    columns: z.array(z.string()).default(["Column 1", "Column 2"]),
    rows: z.array(z.array(z.string())).default([
      ["Data 1", "Data 2"],
      ["Data 3", "Data 4"],
    ]),
    header: z.boolean().default(true),
  }),
});

const iconNodeSchema = baseNodeSchema.extend({
  type: z.literal("icon"),
  props: z.object({
    name: z.enum(["check", "warning", "info", "mail"]).default("check"),
  }),
});

const qrCodeNodeSchema = baseNodeSchema.extend({
  type: z.literal("qrcode"),
  props: z.object({
    value: z.string().default("https://speedpdf.dev"),
    size: z.number().default(96),
  }),
});

const pageBreakNodeSchema = baseNodeSchema.extend({
  type: z.literal("pageBreak"),
  props: z.object({}).default({}),
});

const imageNodeSchema = baseNodeSchema.extend({
  type: z.literal("image"),
  props: z.object({
    src: z.string().default("https://placehold.co/200x100/png"),
    fit: z.enum(["contain", "cover"]).default("contain"),
  }),
});

const dividerNodeSchema = baseNodeSchema.extend({
  type: z.literal("divider"),
  props: z.object({
    thickness: z.number().default(1),
    color: z.string().default("#d4d4d8"),
    margin: z.number().default(6),
  }),
});

const spacerNodeSchema = baseNodeSchema.extend({
  type: z.literal("spacer"),
  props: z.object({
    height: z.number().default(12),
  }),
});

const containerNodeSchema = baseNodeSchema.extend({
  type: z.enum(["box", "row", "column"]),
  props: z.object({}).default({}),
  childrenIds: z.array(z.string()).default([]),
});

export const nodeSchema = z.discriminatedUnion("type", [
  textNodeSchema,
  headerNodeSchema,
  footerNodeSchema,
  listNodeSchema,
  tableNodeSchema,
  iconNodeSchema,
  qrCodeNodeSchema,
  pageBreakNodeSchema,
  imageNodeSchema,
  dividerNodeSchema,
  spacerNodeSchema,
  containerNodeSchema,
]);

export type DocumentNode = z.infer<typeof nodeSchema>;

/* ── Page size & orientation ── */
export const PAGE_SIZES = ["A3", "A4", "A5", "LETTER", "LEGAL", "TABLOID"] as const;
export type PageSize = (typeof PAGE_SIZES)[number];

export const PAGE_ORIENTATIONS = ["portrait", "landscape"] as const;
export type PageOrientation = (typeof PAGE_ORIENTATIONS)[number];

/** Dimensions in points (portrait). Swap for landscape. */
export const PAGE_SIZE_PT: Record<PageSize, { width: number; height: number }> = {
  A3: { width: 842, height: 1191 },
  A4: { width: 595, height: 842 },
  A5: { width: 420, height: 595 },
  LETTER: { width: 612, height: 792 },
  LEGAL: { width: 612, height: 1008 },
  TABLOID: { width: 792, height: 1224 },
};

/** Returns actual page dimensions in points considering orientation. */
export function getPageDimensions(
  size: PageSize,
  orientation: PageOrientation,
): { width: number; height: number } {
  const base = PAGE_SIZE_PT[size];
  if (orientation === "landscape") {
    return { width: base.height, height: base.width };
  }
  return base;
}

export const documentSchema = z.object({
  version: z.literal(1),
  page: z.object({
    size: z.enum(PAGE_SIZES).default("A4"),
    orientation: z.enum(PAGE_ORIENTATIONS).default("portrait"),
    margin: z.number().default(24),
  }),
  rootNodeId: z.string(),
  nodes: z.record(z.string(), nodeSchema),
});

export type DocumentSchema = z.infer<typeof documentSchema>;

/** @deprecated Use getPageDimensions instead */
export const A4_SIZE_PT = PAGE_SIZE_PT.A4;

export function isContainerNode(node: DocumentNode): node is Extract<DocumentNode, { childrenIds: string[] }> {
  return CONTAINER_NODE_TYPES.includes(node.type);
}

export function canNodeHaveChildren(type: NodeType): boolean {
  return CONTAINER_NODE_TYPES.includes(type);
}
