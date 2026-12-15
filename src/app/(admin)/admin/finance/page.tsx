"use client";

import * as React from "react";
import { BadgeIndianRupee, CheckCircle2, RotateCcw } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function AdminFinancePage() {
  const settlements = useAppStore((s) => s.settlements);
  const bookings = useAppStore((s) => s.bookings);
  const processBookingRefund = useAppStore((s) => s.processBookingRefund);
  const pushToast = useAppStore((s) => s.pushToast);

  const [settlingId, setSettlingId] = React.useState<string | null>(null);

  const totalCommissionEarned = settlements.reduce(
    (acc, s) => acc + s.commissionAmount,
    0
  );
  const pendingPayoutTotal = settlements
    .filter((s) => s.status === "pending")
    .reduce((acc, s) => acc + s.netPayout, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Payments, Refunds &amp; Vendor Settlements
        </h1>
        <p className="text-xs text-stone-600">
          Settling a batch generates a UTR reference and updates Vendor → Practical Finance instantaneously
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="p-4">
          <p className="text-xs text-stone-500">Total Platform Commission</p>
          <p className="mt-1 text-2xl font-extrabold text-[#007A9E]">
            {formatINR(totalCommissionEarned)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Pending Vendor Payouts</p>
          <p className="mt-1 text-2xl font-extrabold text-[#C25E00]">
            {formatINR(pendingPayoutTotal)}
          </p>
        </Card>
        <Card className="p-4">
          <p className="text-xs text-stone-500">Settled Batches</p>
          <p className="mt-1 text-2xl font-extrabold text-[#3F6B0B]">
            {settlements.filter((s) => s.status === "settled").length}
          </p>
        </Card>
      </div>

      {/* Vendor Settlements Queue */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#262324] flex items-center gap-2">
          <BadgeIndianRupee className="h-4 w-4 text-[#007A9E]" /> Vendor Settlements
        </h2>
        <div className="space-y-2.5">
          {settlements.map((st) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E8E2D9] p-3.5 text-xs"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-bold text-[#262324]">{st.vendorName}</p>
                  <StatusBadge status={st.status} />
                </div>
                <p className="text-stone-500">
                  Cycle: {st.periodLabel} • Gross {formatINR(st.grossAmount)} • Commission -
                  {formatINR(st.commissionAmount)}
                  {st.referenceUtr ? ` • UTR ${st.referenceUtr}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-base font-extrabold text-[#262324]">
                  {formatINR(st.netPayout)}
                </span>
                {st.status === "pending" ? (
                  <Button
                    size="sm"
                    disabled={settlingId === st.id}
                    onClick={async () => {
                      setSettlingId(st.id);
                      await api.settleVendorPayout(st.id);
                      setSettlingId(null);
                      pushToast({
                        title: `Settled ${formatINR(st.netPayout)} to ${st.vendorName}`,
                        description: "Vendor Finance & Audit Log updated.",
                        tone: "success",
                      });
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {settlingId === st.id ? "Processing..." : "Settle Payout"}
                  </Button>
                ) : (
                  <span className="text-[11px] font-semibold text-[#3F6B0B]">
                    Settled {st.settledAt}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Payments & Refunds */}
      <Card className="p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#262324]">
          Recent Payments &amp; Mock Refunds
        </h2>
        <div className="space-y-2">
          {bookings.slice(0, 8).map((b) => (
            <div
              key={b.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E8E2D9] p-3 text-xs"
            >
              <div>
                <p className="font-bold">
                  {b.bookingCode} • {b.customerName} → {b.vendorName}
                </p>
                <p className="text-stone-500">
                  {b.paymentMethod} • {formatINR(b.total)}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={b.paymentStatus} />
                {b.paymentStatus === "paid" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      processBookingRefund(b.id);
                      pushToast({
                        title: `Refund issued for ${b.bookingCode}`,
                        description: "Recorded in Audit Log.",
                        tone: "warning",
                      });
                    }}
                  >
                    <RotateCcw className="h-3.5 w-3.5" /> Issue Refund
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

