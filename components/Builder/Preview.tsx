"use client";

import { PDFViewer } from "@react-pdf/renderer";
import { MonitorSmartphone } from "lucide-react";
import type { DocumentSchema } from "@/lib/schema";
import { renderToReactPdf } from "@/lib/reactPdfRenderer";

type PreviewProps = {
  document: DocumentSchema;
};

export function Preview({ document }: PreviewProps) {
  return (
    <section className="flex h-full flex-col p-4">
      {/* Preview header */}
      <div className="mb-3 flex items-center gap-2">
        <MonitorSmartphone className="h-3.5 w-3.5 text-slate-500" />
        <h2 className="text-xs font-semibold text-slate-400">Preview PDF</h2>
        <span className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] text-slate-600">
          @react-pdf/renderer
        </span>
      </div>

      {/* PDF viewer */}
      <div className="flex-1 overflow-hidden rounded-xl border border-white/6 bg-white">
        <PDFViewer width="100%" height="100%" showToolbar>
          {renderToReactPdf(document)}
        </PDFViewer>
      </div>
    </section>
  );
}
