"use client";

import { AlertTriangle, X } from "lucide-react";

type DeleteConfirmModalProps = {
  open: boolean;
  onConfirm: () => void;
  onClose: () => void;
};

export function DeleteConfirmModal({ open, onConfirm, onClose }: DeleteConfirmModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-md">
      <div className="w-full max-w-md rounded-2xl border border-red-500/15 bg-[#0d0f18] p-6 shadow-2xl">
        {/* Icon + title */}
        <div className="mb-4 flex items-start gap-3">
          <div className="rounded-lg bg-red-500/10 p-2">
            <AlertTriangle className="h-5 w-5 text-red-400" />
          </div>
          <div>
            <h3 className="font-display text-lg font-bold text-white">
              Confirm deletion
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-500">
              The selected node and all its children (if any) will be deleted. This action can be undone with{" "}
              <kbd className="rounded bg-white/5 px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
                Ctrl+Z
              </kbd>
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="rounded-lg border border-white/6 bg-white/3 px-4 py-2 text-xs font-medium text-slate-400 transition hover:border-white/12 hover:text-white"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="button"
            className="rounded-lg bg-red-500/80 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-500"
            onClick={onConfirm}
          >
            Delete node
          </button>
        </div>
      </div>
    </div>
  );
}
