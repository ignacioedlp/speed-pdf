"use client";

import { X, Sparkles, ArrowRight } from "lucide-react";
import type { BuilderTemplate } from "@/lib/templates";

type TemplatesModalProps = {
  open: boolean;
  templates: BuilderTemplate[];
  onClose: () => void;
  onUseTemplate: (templateId: string) => void;
};

/* ── Gradient accent colors per template ── */
const GRADIENTS = [
  "from-cyan-400 to-blue-500",
  "from-violet-400 to-purple-600",
  "from-pink-400 to-rose-500",
  "from-amber-400 to-orange-500",
  "from-green-400 to-emerald-500",
];

export function TemplatesModal({ open, templates, onClose, onUseTemplate }: TemplatesModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-3xl rounded-2xl border border-white/8 bg-[#0d0f18] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/6 px-5 py-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-400" />
            <h3 className="font-display text-lg font-bold text-white">Templates</h3>
          </div>
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 p-2 text-slate-500 transition hover:border-white/12 hover:text-white"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Template grid */}
        <div className="grid gap-3 p-5 md:grid-cols-2">
          {templates.map((template, index) => (
            <article
              key={template.id}
              className="group relative overflow-hidden rounded-xl border border-white/6 bg-white/2 p-5 transition-all hover:border-white/12"
            >
              {/* Gradient accent bar */}
              <div
                className={`mb-4 h-1 w-12 rounded-full bg-linear-to-r ${
                  GRADIENTS[index % GRADIENTS.length]
                }`}
              />

              <h4 className="mb-1.5 font-display text-base font-bold text-white">
                {template.name}
              </h4>
              <p className="mb-4 text-xs leading-relaxed text-slate-500">
                {template.description}
              </p>

              <button
                type="button"
                className="flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-slate-400 transition hover:bg-cyan-500/10 hover:text-cyan-300"
                onClick={() => onUseTemplate(template.id)}
              >
                Use template
                <ArrowRight className="h-3 w-3" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
