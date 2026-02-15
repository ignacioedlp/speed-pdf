import type { DocumentSchema, NodeType } from "@/lib/schema";
import { createDefaultNode, createId } from "@/lib/documentUtils";

export type BuilderTemplate = {
  id: string;
  name: string;
  description: string;
  document: DocumentSchema;
};

type TemplateItem = {
  type: NodeType;
  children?: TemplateItem[];
};

function createTemplateDocument(definition: TemplateItem[]): DocumentSchema {
  const rootId = createId();
  const nodes: DocumentSchema["nodes"] = {
    [rootId]: {
      id: rootId,
      type: "column",
      props: {},
      style: { gap: 10 },
      childrenIds: [],
    },
  };

  function appendChild(parentId: string, item: TemplateItem) {
    const node = createDefaultNode(item.type);
    nodes[node.id] = node;

    const parent = nodes[parentId];
    if (parent && "childrenIds" in parent) {
      parent.childrenIds.push(node.id);
    }

    if ("childrenIds" in node && item.children?.length) {
      item.children.forEach((child) => appendChild(node.id, child));
    }

    if (node.type === "text") {
      node.props.content = `Example ${node.id}`;
    }
  }

  definition.forEach((item) => appendChild(rootId, item));

  return {
    version: 1,
    page: { size: "A4", orientation: "portrait", margin: 24 },
    rootNodeId: rootId,
    nodes,
  };
}

function nodeByType(document: DocumentSchema, type: NodeType, index = 0) {
  return Object.values(document.nodes).filter((node) => node.type === type)[index];
}

export const BUILDER_TEMPLATES: BuilderTemplate[] = [
  {
    id: "invoice-pro",
    name: "Invoice Pro",
    description: "Complete invoice with table, summary and payment QR.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "text" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        { type: "table" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "text" }] },
            { type: "column", children: [{ type: "qrcode" }, { type: "text" }] },
          ],
        },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Invoice INV-2026-0041";

      const textValues = Object.values(doc.nodes).filter((node) => node.type === "text");
      const contents = [
        "Demo Company Inc.",
        "Tax ID: 900.123.456-7",
        "sales@company.com",
        "Client: Maria Gomez",
        "Date: 02/14/2026",
        "Due: 02/21/2026",
        "Subtotal: $1,250.00",
        "Tax (19%): $237.50",
        "Total: $1,487.50",
        "Scan to pay online",
      ];
      textValues.forEach((node, idx) => {
        node.props.content = contents[idx] ?? node.props.content;
      });

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Item", "Qty", "Price", "Total"];
        table.props.rows = [
          ["Pro License", "1", "$900.00", "$900.00"],
          ["Premium Support", "1", "$250.00", "$250.00"],
          ["Setup", "1", "$100.00", "$100.00"],
        ];
      }

      const qr = nodeByType(doc, "qrcode");
      if (qr?.type === "qrcode") {
        qr.props.value = "https://pagos.empresa.com/invoice/INV-2026-0041";
        qr.props.size = 96;
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Thank you for your purchase. This document was generated with Speed PDF.";
      return doc;
    })(),
  },
  {
    id: "executive-report",
    name: "Executive Report",
    description: "Executive summary with KPIs, findings and recommendations.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        { type: "text" },
        {
          type: "row",
          children: [
            { type: "box", children: [{ type: "icon" }, { type: "text" }] },
            { type: "box", children: [{ type: "icon" }, { type: "text" }] },
            { type: "box", children: [{ type: "icon" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        { type: "list" },
        { type: "table" },
        { type: "image" },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Executive Report - Q1 2026";

      const textNodes = Object.values(doc.nodes).filter((node) => node.type === "text");
      const kpis = ["Revenue +21%", "NPS 62", "CAC -14%", "Summary: sustained growth with stable margin."];
      textNodes.forEach((node, idx) => {
        node.props.content = kpis[idx] ?? node.props.content;
      });

      const icons = Object.values(doc.nodes).filter((node) => node.type === "icon");
      const iconNames: Array<"check" | "info" | "warning"> = ["check", "info", "warning"];
      icons.forEach((node, idx) => {
        node.props.name = iconNames[idx] ?? "check";
      });

      const list = nodeByType(doc, "list");
      if (list?.type === "list") {
        list.props.bullet = "number";
        list.props.items = [
          "Expand B2B channel in secondary markets.",
          "Reduce onboarding time from 5 to 3 days.",
          "Automate weekly financial reconciliations.",
        ];
      }

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Metric", "Q4 2025", "Q1 2026"];
        table.props.rows = [
          ["Revenue", "$420k", "$508k"],
          ["Churn", "4.8%", "3.9%"],
          ["MRR", "$72k", "$86k"],
        ];
      }

      const image = nodeByType(doc, "image");
      if (image?.type === "image") {
        image.props.src = "https://placehold.co/520x150/png?text=Growth+Chart";
        image.style.width = 520;
        image.style.height = 150;
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Confidential - Internal use only.";
      return doc;
    })(),
  },
  {
    id: "resume-modern",
    name: "Modern Resume",
    description: "Professional profile with experience, skills and contact info.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "list" }, { type: "list" }] },
            { type: "column", children: [{ type: "image" }, { type: "text" }, { type: "text" }, { type: "qrcode" }] },
          ],
        },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Lucia Fernandez - Product Designer";

      const textNodes = Object.values(doc.nodes).filter((node) => node.type === "text");
      const texts = [
        "Professional Summary",
        "6+ years designing SaaS products, focused on UX and conversion.",
        "Contact: lucia@email.com",
        "Portfolio: lucia.design",
      ];
      textNodes.forEach((node, idx) => {
        node.props.content = texts[idx] ?? node.props.content;
      });

      const lists = Object.values(doc.nodes).filter((node) => node.type === "list");
      if (lists[0]?.type === "list") {
        lists[0].props.items = ["Sr. Product Designer - Acme (2023-2026)", "UX Designer - Nova (2020-2023)", "UI Designer - Orbit (2018-2020)"];
        lists[0].props.bullet = "dash";
      }
      if (lists[1]?.type === "list") {
        lists[1].props.items = ["Figma", "Design Systems", "Research", "Accessibility"];
        lists[1].props.bullet = "disc";
      }

      const image = nodeByType(doc, "image");
      if (image?.type === "image") {
        image.props.src = "https://placehold.co/140x140/png?text=Profile";
        image.style.width = 140;
        image.style.height = 140;
      }

      const qr = nodeByType(doc, "qrcode");
      if (qr?.type === "qrcode") qr.props.value = "https://portfolio.example.com/lucia";

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Available for remote and on-site positions.";
      return doc;
    })(),
  },
  {
    id: "certificate-premium",
    name: "Premium Certificate",
    description: "Elegant certificate template with signature and QR validation.",
    document: (() => {
      const doc = createTemplateDocument([
        {
          type: "box",
          children: [
            { type: "header" },
            { type: "text" },
            { type: "text" },
            { type: "divider" },
            { type: "text" },
            { type: "spacer" },
            { type: "row", children: [{ type: "column", children: [{ type: "text" }] }, { type: "column", children: [{ type: "qrcode" }] }] },
          ],
        },
        { type: "footer" },
      ]);

      const box = nodeByType(doc, "box");
      if (box?.type === "box") {
        box.style.padding = 24;
        box.style.borderWidth = 2;
        box.style.borderColor = "#d4af37";
      }

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Certificate of Completion";

      const textNodes = Object.values(doc.nodes).filter((node) => node.type === "text");
      const texts = ["This certifies that", "Ana Rodriguez", "has successfully completed the Advanced PDF Builder program in February 2026.", "Authorized signature"];
      textNodes.forEach((node, idx) => {
        node.props.content = texts[idx] ?? node.props.content;
      });

      const qr = nodeByType(doc, "qrcode");
      if (qr?.type === "qrcode") qr.props.value = "https://verify.example.com/cert/2026-02214";

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Certificate ID: CERT-2026-02214";
      return doc;
    })(),
  },
  {
    id: "receipt-ticket",
    name: "Receipt / Ticket",
    description: "Compact receipt with items, totals and verification QR.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        { type: "text" },
        { type: "divider" },
        { type: "table" },
        { type: "divider" },
        { type: "text" },
        { type: "row", children: [{ type: "qrcode" }, { type: "column", children: [{ type: "text" }, { type: "text" }] }] },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "POS Receipt #A-92014";

      const textNodes = Object.values(doc.nodes).filter((node) => node.type === "text");
      const texts = ["Register 03 - 02/14/2026 18:42", "Total paid: $84.90", "Scan for electronic invoice", "Thank you for your visit"];
      textNodes.forEach((node, idx) => {
        node.props.content = texts[idx] ?? node.props.content;
      });

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Product", "Qty", "Amount"];
        table.props.rows = [
          ["Cafe Latte", "2", "$9.80"],
          ["Sandwich", "1", "$6.40"],
          ["Bean Pack", "3", "$68.70"],
        ];
      }

      const qr = nodeByType(doc, "qrcode");
      if (qr?.type === "qrcode") {
        qr.props.value = "https://facturas.example.com/pos/A-92014";
        qr.props.size = 86;
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Tax ID 123456789 - Non-fiscal document.";
      return doc;
    })(),
  },
  {
    id: "formal-letter",
    name: "Formal Letter",
    description: "Professional letter with sender, recipient, body and signature.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "text" },
        { type: "text" },
        { type: "spacer" },
        { type: "text" },
        { type: "text" },
        { type: "spacer" },
        { type: "header" },
        { type: "spacer" },
        { type: "text" },
        { type: "text" },
        { type: "text" },
        { type: "spacer" },
        { type: "text" },
        { type: "text" },
        { type: "footer" },
      ]);

      const textNodes = Object.values(doc.nodes).filter((n) => n.type === "text");
      const contents = [
        "Demo Company Inc.\n1234 Liberty Ave, New York, NY\nTel: +1 555-000-0000",
        "New York, February 14, 2026",
        "Dear Director\nTarget Company LLC\n567 Example St, Chicago, IL",
        "Re: Strategic collaboration proposal",
        "Dear Director,\n\nI am writing to present our collaboration proposal between our organizations. After analyzing the potential synergies, we believe a partnership would be mutually beneficial.\n\nWe remain at your disposal to schedule a meeting where we can expand on the details of this initiative.",
        "I look forward to hearing from you soon.",
        "Best regards,",
        "____________________\nCarlos Mendez\nCommercial Director\nDemo Company Inc.",
        "Maria Lopez\nExecutive Assistant",
      ];
      textNodes.forEach((n, i) => {
        if (n.type === "text") n.props.content = contents[i] ?? n.props.content;
      });

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Strategic Collaboration Proposal";

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Confidential document - Demo Company Inc.";
      return doc;
    })(),
  },
  {
    id: "business-proposal",
    name: "Business Proposal",
    description: "Proposal with summary, scope, pricing and terms.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        { type: "text" },
        { type: "divider" },
        { type: "text" },
        { type: "text" },
        { type: "divider" },
        { type: "text" },
        { type: "list" },
        { type: "divider" },
        { type: "text" },
        { type: "table" },
        { type: "divider" },
        { type: "text" },
        { type: "list" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }] },
            { type: "column", children: [{ type: "text" }] },
          ],
        },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Business Proposal - Web Development";

      const textNodes = Object.values(doc.nodes).filter((n) => n.type === "text");
      const contents = [
        "Prepared for: XYZ Company Inc.\nDate: 02/14/2026\nValidity: 30 days",
        "1. Executive Summary",
        "We propose the development of a modern web platform with an analytics dashboard, user management and reporting module. The project will be executed in 3 sprints of 2 weeks each.",
        "2. Project Scope",
        "3. Investment",
        "4. Terms & Conditions",
        "____________________\nProvider Signature",
        "____________________\nClient Signature",
      ];
      textNodes.forEach((n, i) => {
        if (n.type === "text") n.props.content = contents[i] ?? n.props.content;
      });

      const lists = Object.values(doc.nodes).filter((n) => n.type === "list");
      if (lists[0]?.type === "list") {
        lists[0].props.bullet = "number";
        lists[0].props.items = [
          "Complete UI/UX design (Figma)",
          "Frontend Next.js + Tailwind",
          "Backend REST API with JWT auth",
          "Dashboard with interactive charts",
          "Deploy on Vercel + documentation",
        ];
      }
      if (lists[1]?.type === "list") {
        lists[1].props.bullet = "dash";
        lists[1].props.items = [
          "50% upfront, 50% on delivery",
          "Support included for 30 days post-delivery",
          "Unlimited revisions during development",
        ];
      }

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Item", "Est. Hours", "Price"];
        table.props.rows = [
          ["UI/UX Design", "40h", "$2,400"],
          ["Frontend Development", "80h", "$4,800"],
          ["Backend Development", "60h", "$3,600"],
          ["QA y Deploy", "20h", "$1,200"],
          ["TOTAL", "200h", "$12,000"],
        ];
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Speed Dev Agency — speeddev.io — Proposal v1.0";
      return doc;
    })(),
  },
  {
    id: "product-datasheet",
    name: "Product Datasheet",
    description: "Product data sheet with specs, image and features.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "image" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "list" }] },
          ],
        },
        { type: "divider" },
        { type: "text" },
        { type: "table" },
        { type: "divider" },
        { type: "text" },
        { type: "list" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "qrcode" }, { type: "text" }] },
            { type: "column", children: [{ type: "icon" }, { type: "text" }] },
          ],
        },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "ProMax 3000 - Product Datasheet";

      const image = nodeByType(doc, "image");
      if (image?.type === "image") {
        image.props.src = "https://placehold.co/240x200/png?text=ProMax+3000";
        image.style.width = 220;
        image.style.height = 180;
      }

      const textNodes = Object.values(doc.nodes).filter((n) => n.type === "text");
      const contents = [
        "ProMax 3000",
        "High-performance industrial device for automated production lines. Designed for demanding environments with IP67 certification.",
        "Technical Specifications",
        "What's in the box",
        "More info online",
        "Warranty: 3 years",
      ];
      textNodes.forEach((n, i) => {
        if (n.type === "text") n.props.content = contents[i] ?? n.props.content;
      });
      if (textNodes[0]?.type === "text") {
        textNodes[0].style.fontSize = 18;
        textNodes[0].style.fontWeight = "bold";
      }

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Parameter", "Value"];
        table.props.rows = [
          ["Dimensions", "320 x 180 x 95 mm"],
          ["Weight", "2.4 kg"],
          ["Power Supply", "110-240V AC, 50/60Hz"],
          ["Consumption", "45W nominal, 65W peak"],
          ["Connectivity", "WiFi 6, Bluetooth 5.3, Ethernet"],
          ["Certification", "IP67, CE, FCC"],
        ];
      }

      const lists = Object.values(doc.nodes).filter((n) => n.type === "list");
      if (lists[0]?.type === "list") {
        lists[0].props.bullet = "disc";
        lists[0].props.items = [
          "High precision sensor (±0.01mm)",
          "4.3\" touchscreen LCD display",
          "Modbus / MQTT communication",
        ];
      }
      if (lists[1]?.type === "list") {
        lists[1].props.bullet = "dash";
        lists[1].props.items = ["1x ProMax 3000", "1x Power cable", "1x Quick start guide", "1x Mounting kit"];
      }

      const qr = nodeByType(doc, "qrcode");
      if (qr?.type === "qrcode") qr.props.value = "https://products.example.com/promax-3000";

      const icon = nodeByType(doc, "icon");
      if (icon?.type === "icon") icon.props.name = "check";

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "TechCorp Industries — Rev. 2.1 — Feb 2026";
      return doc;
    })(),
  },
  {
    id: "purchase-order",
    name: "Purchase Order",
    description: "Purchase order with supplier data, items and terms.",
    document: (() => {
      const doc = createTemplateDocument([
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "header" }, { type: "text" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }, { type: "text" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        { type: "table" },
        { type: "divider" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        { type: "text" },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "PURCHASE ORDER #PO-2026-0087";

      const textNodes = Object.values(doc.nodes).filter((n) => n.type === "text");
      const contents = [
        "Buyer: Demo Company Inc.",
        "Date: 02/14/2026\nPO #: PO-2026-0087",
        "Status: Pending approval",
        "Supplier:",
        "Tech Supplies Ltd.\n789 Industrial St\ncontact@supplies.com",
        "Ship to:",
        "Demo Company Inc.\n1234 Liberty Ave\nMain Warehouse",
        "Payment terms:\nNet 30 days from receipt",
        "Subtotal: $3,450.00",
        "Tax (19%): $655.50",
        "Total: $4,105.50",
        "Notes: Deliver between 8am and 5pm. Include packing slip with goods.",
      ];
      textNodes.forEach((n, i) => {
        if (n.type === "text") n.props.content = contents[i] ?? n.props.content;
      });

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Code", "Description", "Qty", "Unit Price", "Total"];
        table.props.rows = [
          ["SKU-001", "Ethernet Cable Cat6 (50m)", "10", "$45.00", "$450.00"],
          ["SKU-042", "24-Port PoE Switch", "2", "$890.00", "$1,780.00"],
          ["SKU-108", "42U Server Rack", "1", "$1,220.00", "$1,220.00"],
        ];
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "Generated with Speed PDF — Valid as a purchase order with authorized signature.";
      return doc;
    })(),
  },
  {
    id: "meeting-minutes",
    name: "Meeting Minutes",
    description: "Meeting minutes with attendees, topics and agreements.",
    document: (() => {
      const doc = createTemplateDocument([
        { type: "header" },
        {
          type: "row",
          children: [
            { type: "column", children: [{ type: "text" }, { type: "text" }] },
            { type: "column", children: [{ type: "text" }, { type: "text" }] },
          ],
        },
        { type: "divider" },
        { type: "text" },
        { type: "list" },
        { type: "divider" },
        { type: "text" },
        { type: "list" },
        { type: "divider" },
        { type: "text" },
        { type: "table" },
        { type: "divider" },
        { type: "text" },
        { type: "text" },
        { type: "footer" },
      ]);

      const header = nodeByType(doc, "header");
      if (header?.type === "header") header.props.content = "Meeting Minutes - Sprint Planning";

      const textNodes = Object.values(doc.nodes).filter((n) => n.type === "text");
      const contents = [
        "Date: 02/14/2026",
        "Time: 10:00 - 11:30",
        "Location: Main Zoom Room",
        "Moderator: Ana Garcia",
        "Attendees",
        "Agenda",
        "Agreements & Action Items",
        "Next meeting: 02/21/2026 at 10:00am",
        "Signed: Ana Garcia — Scrum Master",
      ];
      textNodes.forEach((n, i) => {
        if (n.type === "text") n.props.content = contents[i] ?? n.props.content;
      });

      const lists = Object.values(doc.nodes).filter((n) => n.type === "list");
      if (lists[0]?.type === "list") {
        lists[0].props.bullet = "dash";
        lists[0].props.items = [
          "Ana Garcia (Scrum Master)",
          "Carlos Ruiz (Tech Lead)",
          "Maria Lopez (Product Owner)",
          "Pedro Santos (Backend Dev)",
          "Laura Diaz (Frontend Dev)",
        ];
      }
      if (lists[1]?.type === "list") {
        lists[1].props.bullet = "number";
        lists[1].props.items = [
          "Previous sprint review (15 min)",
          "Sprint goals definition (20 min)",
          "User story estimation (30 min)",
          "Task assignment (15 min)",
          "Miscellaneous (10 min)",
        ];
      }

      const table = nodeByType(doc, "table");
      if (table?.type === "table") {
        table.props.columns = ["Action", "Owner", "Deadline"];
        table.props.rows = [
          ["Define API endpoints v2", "Pedro Santos", "02/18/2026"],
          ["New dashboard mockups", "Laura Diaz", "02/17/2026"],
          ["Prioritize Q1 backlog", "Maria Lopez", "02/16/2026"],
          ["Setup CI/CD staging", "Carlos Ruiz", "02/19/2026"],
        ];
      }

      const footer = nodeByType(doc, "footer");
      if (footer?.type === "footer") footer.props.content = "This document is an internal record. Distribute only to participants.";
      return doc;
    })(),
  },
];
