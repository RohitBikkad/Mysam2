"use client";

import { Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/store/useAppStore";

export function ComingSoonModal() {
  const comingSoonTitle = useAppStore((s) => s.comingSoonTitle);
  const openComingSoon = useAppStore((s) => s.openComingSoon);

  return (
    <Modal
      open={Boolean(comingSoonTitle)}
      onClose={() => openComingSoon(null)}
      title="Coming in the full build"
      subtitle={comingSoonTitle || undefined}
      maxWidthClass="max-w-md"
    >
      <div className="space-y-4">
        <div className="flex items-start gap-3 rounded-2xl border border-[#0FBAE5]/30 bg-[#E6F8FD]/70 p-4">
          <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-[#007A9E]" />
          <div className="text-sm text-[#262324]">
            <p className="font-semibold">{comingSoonTitle}</p>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              This interactive prototype showcases the core MyMrSam 2.0 marketplace workflows with simulated data. Live third-party integrations (Razorpay webhook callbacks, WhatsApp Cloud API, GST e-invoicing, and real-time GPS courier tracking) are wired in the production build.
            </p>
          </div>
        </div>
        <div className="flex justify-end">
          <Button onClick={() => openComingSoon(null)}>Got it</Button>
        </div>
      </div>
    </Modal>
  );
}

