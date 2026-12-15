"use client";

import { Printer } from "lucide-react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/formatters";

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  vendorName: string;
  vendorLocality: string;
  customerName: string;
  customerAddress: string;
  lineItems: { label: string; qty: number; amount: number }[];
  subtotal: number;
  discount: number;
  total: number;
  commissionAmount: number;
  netVendorAmount: number;
  paymentMethod: string;
  paymentStatus: string;
}

export function InvoiceModal({
  open,
  onClose,
  invoice,
}: {
  open: boolean;
  onClose: () => void;
  invoice: InvoiceData | null;
}) {
  if (!invoice) return null;

  const gstEstimate = Math.round(invoice.total - invoice.total / 1.18);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Invoice ${invoice.invoiceNumber}`}
      subtitle="Practical finance summary — illustrative print-ready view"
      maxWidthClass="max-w-xl"
    >
      <div className="print-only-area space-y-4 text-sm text-[#262324]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E2D9] pb-4">
          <div>
            <img
              src="/images/mrsam-logo.png"
              alt="MyMrSam Logo"
              className="h-9 w-auto object-contain"
            />
            <p className="mt-2 font-semibold">{invoice.vendorName}</p>
            <p className="text-xs text-stone-500">{invoice.vendorLocality}, Maharashtra</p>
          </div>
          <div className="text-right text-xs">
            <p className="font-bold text-sm text-[#007A9E]">{invoice.invoiceNumber}</p>
            <p className="text-stone-500">Date: {invoice.date}</p>
            <p className="mt-1 inline-block rounded-full bg-[#F1F9E4] px-2 py-0.5 font-semibold text-[#3F6B0B] uppercase">
              {invoice.paymentStatus}
            </p>
          </div>
        </div>

        <div className="rounded-xl bg-[#FFFDF9] p-3 border border-[#E8E2D9] text-xs">
          <p className="text-stone-500 uppercase tracking-wider font-semibold">Billed To</p>
          <p className="mt-1 text-sm font-semibold">{invoice.customerName}</p>
          <p className="text-stone-600">{invoice.customerAddress}</p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E8E2D9]">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F5F2ec] text-stone-600">
              <tr>
                <th className="px-3 py-2.5">Description</th>
                <th className="px-3 py-2.5 text-center">Qty</th>
                <th className="px-3 py-2.5 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E2D9]">
              {invoice.lineItems.map((item, i) => (
                <tr key={i}>
                  <td className="px-3 py-2.5 font-medium">{item.label}</td>
                  <td className="px-3 py-2.5 text-center">{item.qty}</td>
                  <td className="px-3 py-2.5 text-right font-semibold">
                    {formatINR(item.amount)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-1.5 rounded-xl bg-[#F5F2EC]/60 p-3.5 text-xs">
          <div className="flex justify-between">
            <span className="text-stone-600">Subtotal</span>
            <span>{formatINR(invoice.subtotal)}</span>
          </div>
          {invoice.discount > 0 && (
            <div className="flex justify-between text-[#3F6B0B]">
              <span>Promo Discount</span>
              <span>-{formatINR(invoice.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-stone-500">
            <span>Estimated GST Component (18% incl.)</span>
            <span>{formatINR(gstEstimate)}</span>
          </div>
          <div className="flex justify-between border-t border-[#E8E2D9] pt-2 text-sm font-bold">
            <span>Total Paid ({invoice.paymentMethod})</span>
            <span>{formatINR(invoice.total)}</span>
          </div>
          <div className="flex justify-between pt-1 text-[11px] text-stone-500">
            <span>Platform Commission Deducted</span>
            <span>-{formatINR(invoice.commissionAmount)}</span>
          </div>
          <div className="flex justify-between text-xs font-semibold text-[#007A9E]">
            <span>Vendor Net Settlement Credit</span>
            <span>{formatINR(invoice.netVendorAmount)}</span>
          </div>
        </div>

        <p className="text-[11px] text-stone-500">
          Practical finance view for partner operations — not statutory tax accounting.
        </p>

        <div className="no-print flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button onClick={() => window.print()}>
            <Printer className="h-4 w-4" /> Print / Save PDF
          </Button>
        </div>
      </div>
    </Modal>
  );
}

