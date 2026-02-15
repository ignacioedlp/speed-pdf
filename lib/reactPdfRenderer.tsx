import React from "react";
import { Document, Image, Page, Text, View } from "@react-pdf/renderer";
import type { DocumentNode, DocumentSchema, NodeStyle } from "@/lib/schema";
import { isContainerNode } from "@/lib/schema";

const ICON_TEXT: Record<"check" | "warning" | "info" | "mail", string> = {
  check: "✓",
  warning: "⚠",
  info: "i",
  mail: "✉",
};

function qrCodeUrl(value: string, size: number): string {
  const encoded = encodeURIComponent(value);
  const safeSize = Math.max(48, Math.min(512, size));
  return `https://api.qrserver.com/v1/create-qr-code/?size=${safeSize}x${safeSize}&data=${encoded}`;
}

function toReactPdfStyle(node: DocumentNode): NodeStyle {
  const base = { ...node.style };

  if (node.type === "row") {
    base.flexDirection = "row";
  }

  if (node.type === "column" || node.type === "box") {
    base.flexDirection = base.flexDirection ?? "column";
  }

  if (node.type === "divider") {
    return {
      ...base,
      borderBottomWidth: node.props.thickness,
      borderBottomColor: node.props.color,
      marginVertical: node.props.margin,
    } as NodeStyle;
  }

  if (node.type === "spacer") {
    return {
      ...base,
      height: node.props.height,
    };
  }

  return base;
}

function renderNode(document: DocumentSchema, nodeId: string): React.ReactNode {
  const node = document.nodes[nodeId];
  if (!node) return null;

  const style = toReactPdfStyle(node);

  if (node.type === "text") {
    return <Text style={style}>{node.props.content}</Text>;
  }

  if (node.type === "header") {
    return <Text style={{ fontSize: 16, fontWeight: "bold", marginBottom: 8, ...style }}>{node.props.content}</Text>;
  }

  if (node.type === "footer") {
    return <Text style={{ fontSize: 10, color: "#71717a", marginTop: 8, ...style }}>{node.props.content}</Text>;
  }

  if (node.type === "list") {
    return (
      <View style={{ ...style, flexDirection: "column", gap: style.gap ?? 3 }}>
        {node.props.items.map((item, index) => {
          const marker = node.props.bullet === "number" ? `${index + 1}.` : node.props.bullet === "dash" ? "-" : "•";
          return (
            <Text key={`${node.id}-${index}`}>
              {marker} {item}
            </Text>
          );
        })}
      </View>
    );
  }

  if (node.type === "table") {
    const columnsCount = Math.max(1, node.props.columns.length);
    const cellStyle = {
      flex: 1,
      padding: 4,
      borderRightWidth: 1,
      borderRightColor: "#d4d4d8",
    };
    return (
      <View style={{ ...style, borderWidth: 1, borderColor: "#d4d4d8", marginVertical: style.margin ?? 4 }}>
        {node.props.header ? (
          <View style={{ flexDirection: "row", backgroundColor: "#f4f4f5", borderBottomWidth: 1, borderBottomColor: "#d4d4d8" }}>
            {node.props.columns.map((column, index) => (
              <Text key={`${node.id}-header-${column}-${index}`} style={{ ...cellStyle, borderRightWidth: index === columnsCount - 1 ? 0 : 1, fontWeight: "bold" }}>
                {column}
              </Text>
            ))}
          </View>
        ) : null}
        {node.props.rows.map((row, rowIndex) => (
          <View key={`${node.id}-row-${rowIndex}`} style={{ flexDirection: "row", borderBottomWidth: rowIndex === node.props.rows.length - 1 ? 0 : 1, borderBottomColor: "#e4e4e7" }}>
            {node.props.columns.map((_, colIndex) => (
              <Text key={`${node.id}-cell-${rowIndex}-${colIndex}`} style={{ ...cellStyle, borderRightWidth: colIndex === columnsCount - 1 ? 0 : 1 }}>
                {row[colIndex] ?? ""}
              </Text>
            ))}
          </View>
        ))}
      </View>
    );
  }

  if (node.type === "icon") {
    return <Text style={{ fontSize: 14, ...style }}>{ICON_TEXT[node.props.name]}</Text>;
  }

  if (node.type === "qrcode") {
    const size = Math.max(48, Math.min(512, node.props.size));
    // eslint-disable-next-line jsx-a11y/alt-text
    return <Image style={{ width: size, height: size, ...style }} src={qrCodeUrl(node.props.value, size)} />;
  }

  if (node.type === "pageBreak") {
    return <View break style={style} />;
  }

  if (node.type === "image") {
    // eslint-disable-next-line jsx-a11y/alt-text
    return <Image style={style} src={node.props.src} />;
  }

  if (node.type === "divider" || node.type === "spacer") {
    return <View style={style} />;
  }

  if (isContainerNode(node)) {
    return (
      <View style={style}>
        {node.childrenIds.map((childId) => (
          <React.Fragment key={childId}>{renderNode(document, childId)}</React.Fragment>
        ))}
      </View>
    );
  }

  return null;
}

export function renderToReactPdf(document: DocumentSchema, data?: Record<string, unknown>) {
  void data;
  return (
    <Document>
      <Page
        size={document.page.size}
        orientation={document.page.orientation}
        style={{
          padding: document.page.margin,
        }}
      >
        {renderNode(document, document.rootNodeId)}
      </Page>
    </Document>
  );
}
