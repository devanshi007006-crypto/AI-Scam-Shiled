import React from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmationDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmationDialog({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-xl border border-[#303030] bg-[#181818] p-6 shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#B51225]/20 ring-1 ring-[#E32636]/50">
            <AlertTriangle className="h-5 w-5 text-[#E32636]" />
          </div>
          <div>
            <h3 className="text-base font-bold text-[#F5F5F5]">{title}</h3>
            <p className="text-xs text-[#AEB4BE]">This action cannot be undone.</p>
          </div>
        </div>
        <p className="mt-4 text-xs leading-relaxed text-[#AEB4BE]">{message}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[#AEB4BE]/40 bg-[#222222] px-4 py-2 text-xs font-semibold text-[#F5F5F5] transition hover:border-[#AEB4BE]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-lg bg-[#E32636] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#B51225]"
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
