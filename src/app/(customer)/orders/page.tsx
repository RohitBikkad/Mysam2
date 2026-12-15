"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, FileText, Package, Star } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/PetArtwork";
import { InvoiceModal, type InvoiceData } from "@/components/shared/InvoiceModal";
import type { Order } from "@/mock/types";

export default function MyOrdersPage() {
  const orders = useAppStore((s) => s.orders);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const vendors = useAppStore((s) => s.vendors);
  const submitOrderReview = useAppStore((s) => s.submitOrderReview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [reviewOrder, setReviewOrder] = React.useState<Order | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");
  const [invoice, setInvoice] = React.useState<InvoiceData | null>(null);

  const myOrders = orders.filter((o) => o.customerId === activeCustomerId);

  const openInvoice = (o: Order) => {
    const v = vendors.find((x) => x.id === o.vendorId);
    setInvoice({
      invoiceNumber: `INV-${o.orderCode}`,
      date: o.createdAt.slice(0, 10),
      vendorName: o.vendorName,
      vendorLocality: v?.locality || "Mumbai",
      customerName: o.customerName,
      customerAddress: o.addressText,
      lineItems: o.items.map((i) => ({
        label: `${i.productName} (${i.variantLabel})`,
        qty: i.quantity,
        amount: i.unitPrice * i.quantity,
      })),
      subtotal: o.subtotal,
      discount: o.discount,
      total: o.total,
      commissionAmount: o.commissionAmount,
      netVendorAmount: o.netVendorAmount,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
    });
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#262324]">My Shop Orders</h1>
          <p className="text-xs text-stone-500">Live delivery & pickup tracking</p>
        </div>
        <Link
          href="/bookings"
          className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-xs font-bold text-[#007A9E]"
        >
          ← Service Bookings
        </Link>
      </div>

      {myOrders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Explore treats, food, toys & aquarium supplies in the Shop."
          action={
            <Link
              href="/shop"
              className="inline-flex min-h-[40px] items-center rounded-xl bg-[#007A9E] px-4 text-xs font-bold text-white"
            >
              Visit Shop
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {myOrders.map((ord) => (
            <Card key={ord.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-[11px] font-mono font-bold text-[#007A9E]">
                      {ord.orderCode}
                    </p>
                    {ord.checkoutGroupId && (
                      <span className="rounded-md bg-[#F5F2EC] px-1.5 py-0.5 text-[10px] font-semibold text-stone-600">
                        Paid in {ord.checkoutGroupId}
                      </span>
                    )}
                  </div>
                  <h2 className="text-sm font-bold text-[#262324]">
                    {ord.items[0]?.productName}
                    {ord.items.length > 1 ? ` + ${ord.items.length - 1} more` : ""}
                  </h2>
                  <p className="text-xs text-stone-500">
                    {ord.vendorName} • {ord.deliveryMode === "pickup" ? "Store Pickup" : "Doorstep Delivery"}
                  </p>
                </div>
                <StatusBadge status={ord.status} />
              </div>

              {/* Order Tracking Timeline */}
              <div className="rounded-xl bg-[#FFFDF9] p-3 border border-[#E8E2D9] space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  Order Tracking Timeline
                </p>
                <div className="space-y-2">
                  {ord.timeline.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-xs">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#3F6B0B]" />
                      <div className="min-w-0 flex-1">
                        <div className="flex justify-between gap-2">
                          <span className="font-bold text-[#262324]">{step.status}</span>
                          <span className="text-[10px] text-stone-400">
                            {step.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-600">{step.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-extrabold text-[#262324]">
                  {formatINR(ord.total)}
                </span>
                <div className="flex gap-2">
                  {ord.status === "delivered" && !ord.review && (
                    <Button
                      size="sm"
                      variant="orange"
                      onClick={() => setReviewOrder(ord)}
                    >
                      <Star className="h-3.5 w-3.5" /> Rate
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => openInvoice(ord)}
                  >
                    <FileText className="h-3.5 w-3.5" /> Invoice
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(reviewOrder)}
        onClose={() => setReviewOrder(null)}
        title="Rate Your Order"
        subtitle={reviewOrder?.orderCode}
      >
        <div className="space-y-3">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border cursor-pointer ${
                  n <= rating ? "border-[#F89733] bg-[#FFF4E6]" : "border-[#E8E2D9]"
                }`}
              >
                <Star className={`h-4 w-4 ${n <= rating ? "fill-[#F89733] text-[#C25E00]" : ""}`} />
              </button>
            ))}
          </div>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="How was the product quality & delivery?"
          />
          <Button
            className="w-full"
            onClick={() => {
              if (!reviewOrder) return;
              submitOrderReview(reviewOrder.id, rating, comment || "Fast & fresh!");
              pushToast({ title: "Order review saved", tone: "success" });
              setReviewOrder(null);
              setComment("");
            }}
          >
            <Package className="h-4 w-4" /> Submit Review
          </Button>
        </div>
      </Modal>

      <InvoiceModal
        open={Boolean(invoice)}
        onClose={() => setInvoice(null)}
        invoice={invoice}
      />
    </div>
  );
}

