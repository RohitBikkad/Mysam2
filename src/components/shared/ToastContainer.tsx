"use client";

import { CheckCircle2, Info, AlertTriangle, X } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const dismissToast = useAppStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="no-print fixed bottom-4 right-4 z-[70] flex max-w-sm flex-col gap-2"
      aria-live="polite"
    >
      {toasts.map((t) => {
        const tone = t.tone || "info";
        return (
          <div
            key={t.id}
            className={cn(
              "flex items-start gap-3 rounded-2xl border bg-white p-3.5 shadow-lg transition-all",
              tone === "success" && "border-[#93C849]/60 bg-[#F1F9E4]/95",
              tone === "warning" && "border-[#F89733]/60 bg-[#FFF4E6]/95",
              tone === "error" && "border-rose-300 bg-rose-50",
              tone === "info" && "border-[#0FBAE5]/40 bg-white"
            )}
          >
            {tone === "success" && (
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#3F6B0B]" />
            )}
            {tone === "warning" && (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#C25E00]" />
            )}
            {tone === "error" && (
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            )}
            {tone === "info" && (
              <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#007A9E]" />
            )}
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-[#262324]">{t.title}</p>
              {t.description && (
                <p className="mt-0.5 text-xs text-stone-600">{t.description}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(t.id)}
              aria-label="Dismiss notification"
              className="rounded-lg p-1 text-stone-400 hover:bg-black/5 hover:text-stone-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

