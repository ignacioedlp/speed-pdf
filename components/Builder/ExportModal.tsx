"use client";

import { X, Download, Copy, Check } from "lucide-react";
import { useState } from "react";

type ExportModalProps = {
  open: boolean;
  code: string;
  onClose: () => void;
  onDownloadTsx: () => void;
  onDownloadJson: () => void;
};

export function ExportModal({ open, code, onClose, onDownloadTsx, onDownloadJson }: ExportModalProps) {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  function handleCopy() {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md">
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/8 bg-[#0d0f18] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/6 px-5 py-4">
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Generated Template.tsx
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Production-ready React-PDF code
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Code area */}
        <div className="flex-1 overflow-hidden p-5">
          <textarea
            className="h-[55vh] w-full rounded-xl border border-white/6 bg-[#060710] p-4 font-mono text-xs leading-relaxed text-cyan-200/80 outline-none"
            value={code}
            readOnly
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between border-t border-white/6 px-5 py-4">
          <button
            type="button"
            className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/3 px-4 py-2 text-xs font-medium text-slate-400 transition hover:border-white/12 hover:text-white"
            onClick={handleCopy}
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-green-400" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy code
              </>
            )}
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg border border-white/6 bg-white/3 px-4 py-2 text-xs font-medium text-slate-400 transition hover:border-white/12 hover:text-white"
              onClick={onDownloadJson}
            >
              <Download className="h-3.5 w-3.5" />
              JSON
            </button>
            <button
              type="button"
              className="flex items-center gap-2 rounded-lg bg-linear-to-r from-cyan-500 to-violet-500 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/10 transition hover:brightness-110"
              onClick={onDownloadTsx}
            >
              <Download className="h-3.5 w-3.5" />
              Template.tsx
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
