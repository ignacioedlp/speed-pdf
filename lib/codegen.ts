import type { DocumentNode, DocumentSchema } from "@/lib/schema";
import { isContainerNode } from "@/lib/schema";

function escapeText(value: string): string {
  return value.replaceAll("\\", "\\\\").replaceAll("`", "\\`").replaceAll("${", "\\${");
}

function styleKeyFromNode(nodeId: string) {
  return `node_${nodeId.replaceAll("-", "_")}`;
}

function getNodeStyle(node: DocumentNode): Record<string, unknown> {
  const style: Record<string, unknown> = { ...node.style };

  if (node.type === "row") style.flexDirection = "row";
  if (node.type === "column" || node.type === "box") {
    style.flexDirection = style.flexDirection ?? "column";
  }
  if (node.type === "spacer") {
    style.height = node.props.height;
  }
  if (node.type === "divider") {
    style.borderBottomWidth = node.props.thickness;
    style.borderBottomColor = node.props.color;
    style.marginVertical = node.props.margin;
  }

  return style;
}

function styleObjectToString(stylesByNode: Record<string, Record<string, unknown>>): string {
  const entries = Object.entries(stylesByNode).map(([styleKey, styleObj]) => {
    const text = JSON.stringify(styleObj, null, 2)
      .split("\n")
      .map((line, index) => (index === 0 ? line : `  ${line}`))
      .join("\n");
    return `  ${styleKey}: ${text},`;
  });

  return entries.join("\n");
}

function renderNodeTsx(document: DocumentSchema, nodeId: string, depth = 3): string {
  const node = document.nodes[nodeId];
  if (!node) return "";
  const styleKey = styleKeyFromNode(node.id);
  const indent = "  ".repeat(depth);

  if (node.type === "text") {
    return `${indent}<Text style={styles.${styleKey}}>${escapeText(node.props.content)}</Text>`;
  }

  if (node.type === "header") {
    return `${indent}<Text style={[{ fontSize: 16, fontWeight: "bold", marginBottom: 8 }, styles.${styleKey}]}>${escapeText(node.props.content)}</Text>`;
  }

  if (node.type === "footer") {
    return `${indent}<Text style={[{ fontSize: 10, color: "#71717a", marginTop: 8 }, styles.${styleKey}]}>${escapeText(node.props.content)}</Text>`;
  }

  if (node.type === "list") {
    const marker = node.props.bullet === "number" ? null : node.props.bullet === "dash" ? "-" : "•";
    const lines = node.props.items
      .map((item, index) => {
        const prefix = marker ? `${marker} ` : `${index + 1}. `;
        return `${indent}  <Text key="${node.id}_item_${index}">${escapeText(prefix + item)}</Text>`;
      })
      .join("\n");
    return `${indent}<View style={[{ flexDirection: "column", gap: 3 }, styles.${styleKey}]}>
${lines}
${indent}</View>`;
  }

  if (node.type === "table") {
    const headerCells = node.props.columns
      .map(
        (column, index) =>
          `${indent}    <Text key="${node.id}_header_${index}" style={{ flex: 1, padding: 4, borderRightWidth: ${index === node.props.columns.length - 1 ? 0 : 1}, borderRightColor: "#d4d4d8", fontWeight: "bold" }}>${escapeText(column)}</Text>`,
      )
      .join("\n");
    const rows = node.props.rows
      .map((row, rowIndex) => {
        const cells = node.props.columns
          .map(
            (_, colIndex) =>
              `${indent}      <Text key="${node.id}_cell_${rowIndex}_${colIndex}" style={{ flex: 1, padding: 4, borderRightWidth: ${colIndex === node.props.columns.length - 1 ? 0 : 1}, borderRightColor: "#d4d4d8" }}>${escapeText(row[colIndex] ?? "")}</Text>`,
          )
          .join("\n");
        return `${indent}    <View key="${node.id}_row_${rowIndex}" style={{ flexDirection: "row", borderBottomWidth: ${rowIndex === node.props.rows.length - 1 ? 0 : 1}, borderBottomColor: "#e4e4e7" }}>
${cells}
${indent}    </View>`;
      })
      .join("\n");

    return `${indent}<View style={[{ borderWidth: 1, borderColor: "#d4d4d8", marginVertical: 4 }, styles.${styleKey}]}>
${node.props.header ? `${indent}  <View style={{ flexDirection: "row", backgroundColor: "#f4f4f5", borderBottomWidth: 1, borderBottomColor: "#d4d4d8" }}>
${headerCells}
${indent}  </View>` : ""}
${rows}
${indent}</View>`;
  }

  if (node.type === "icon") {
    const icon = node.props.name === "check" ? "✓" : node.props.name === "warning" ? "⚠" : node.props.name === "mail" ? "✉" : "i";
    return `${indent}<Text style={styles.${styleKey}}>${icon}</Text>`;
  }

  if (node.type === "qrcode") {
    const safeSize = Math.max(48, Math.min(512, node.props.size));
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=${safeSize}x${safeSize}&data=${encodeURIComponent(node.props.value)}`;
    return `${indent}<Image style={[{ width: ${safeSize}, height: ${safeSize} }, styles.${styleKey}]} src="${qrUrl}" />`;
  }

  if (node.type === "pageBreak") {
    return `${indent}<View break style={styles.${styleKey}} />`;
  }

  if (node.type === "image") {
    return `${indent}<Image style={styles.${styleKey}} src="${node.props.src}" />`;
  }

  if (node.type === "spacer" || node.type === "divider") {
    return `${indent}<View style={styles.${styleKey}} />`;
  }

  if (isContainerNode(node)) {
    const children = node.childrenIds.map((childId) => renderNodeTsx(document, childId, depth + 1)).join("\n");
    if (!children) {
      return `${indent}<View style={styles.${styleKey}} />`;
    }
    return `${indent}<View style={styles.${styleKey}}>\n${children}\n${indent}</View>`;
  }

  return "";
}

export function generateTemplateTsx(document: DocumentSchema): string {
  const stylesByNode: Record<string, Record<string, unknown>> = {};

  Object.values(document.nodes).forEach((node) => {
    stylesByNode[styleKeyFromNode(node.id)] = getNodeStyle(node);
  });

  const stylesCode = styleObjectToString(stylesByNode);
  const nodeTreeCode = renderNodeTsx(document, document.rootNodeId, 3);

  return `import React from "react";
import { Document, Page, Text, View, Image, StyleSheet } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: {
    padding: ${document.page.margin},
  },
${stylesCode}
});

type TemplateProps = {
  data?: Record<string, unknown>;
};

export default function Template({ data }: TemplateProps) {
  return (
    <Document>
      <Page size="${document.page.size}" orientation="${document.page.orientation}" style={styles.page}>
${nodeTreeCode}
      </Page>
    </Document>
  );
}
`;
}

export function generateTemplateJson(document: DocumentSchema): string {
  return JSON.stringify(document, null, 2);
}
