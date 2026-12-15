"use client";

import * as React from "react";
import Link from "next/link";
import { Calendar, FileText, Star } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState } from "@/components/shared/PetArtwork";
import { InvoiceModal, type InvoiceData } from "@/components/shared/InvoiceModal";
import type { Booking } from "@/mock/types";

export default function MyBookingsPage() {
  const bookings = useAppStore((s) => s.bookings);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const vendors = useAppStore((s) => s.vendors);
  const rescheduleBooking = useAppStore((s) => s.rescheduleBooking);
  const cancelBooking = useAppStore((s) => s.cancelBooking);
  const submitBookingReview = useAppStore((s) => s.submitBookingReview);
  const pushToast = useAppStore((s) => s.pushToast);

  const [tab, setTab] = React.useState<"upcoming" | "past">("upcoming");
  const [rescheduleTarget, setRescheduleTarget] = React.useState<Booking | null>(null);
  const [newDate, setNewDate] = React.useState("2026-12-21");
  const [newSlot, setNewSlot] = React.useState("11:00 AM");

  const [reviewTarget, setReviewTarget] = React.useState<Booking | null>(null);
  const [rating, setRating] = React.useState(5);
  const [comment, setComment] = React.useState("");

  const [invoice, setInvoice] = React.useState<InvoiceData | null>(null);

  const myBookings = bookings.filter((b) => b.customerId === activeCustomerId);
  const upcoming = myBookings.filter((b) =>
    ["pending", "confirmed", "in_progress", "rescheduled"].includes(b.status)
  );
  const past = myBookings.filter((b) =>
    ["completed", "cancelled"].includes(b.status)
  );

  const list = tab === "upcoming" ? upcoming : past;

  const openReceipt = (b: Booking) => {
    const vendor = vendors.find((v) => v.id === b.vendorId);
    setInvoice({
      invoiceNumber: `INV-${b.bookingCode}`,
      date: b.date,
      vendorName: b.vendorName,
      vendorLocality: vendor?.locality || "Thane / Mumbai",
      customerName: b.customerName,
      customerAddress: b.addressText,
      lineItems: [
        { label: `${b.packageName} (${b.petName})`, qty: 1, amount: b.subtotal },
      ],
      subtotal: b.subtotal,
      discount: b.discount,
      total: b.total,
      commissionAmount: b.commissionAmount,
      netVendorAmount: b.netVendorAmount,
      paymentMethod: b.paymentMethod,
      paymentStatus: b.paymentStatus,
    });
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-[#262324]">My Bookings</h1>
          <p className="text-xs text-stone-500">Manage appointments & shop orders</p>
        </div>
        <Link
          href="/orders"
          className="rounded-xl border border-[#E8E2D9] bg-white px-3 py-2 text-xs font-bold text-[#007A9E] hover:bg-[#E6F8FD]"
        >
          My Orders →
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-[#E8E2D9] bg-[#F5F2EC] p-1">
        <button
          type="button"
          onClick={() => setTab("upcoming")}
          className={`min-h-[38px] rounded-xl text-xs font-bold cursor-pointer ${
            tab === "upcoming" ? "bg-white text-[#007A9E] shadow-xs" : "text-stone-600"
          }`}
        >
          Upcoming ({upcoming.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("past")}
          className={`min-h-[38px] rounded-xl text-xs font-bold cursor-pointer ${
            tab === "past" ? "bg-white text-[#007A9E] shadow-xs" : "text-stone-600"
          }`}
        >
          Past ({past.length})
        </button>
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={`No ${tab} bookings`}
          description="Book grooming, vet consultations, photography or aquarium care from the Services tab."
          action={
            <Link
              href="/services"
              className="inline-flex min-h-[40px] items-center rounded-xl bg-[#007A9E] px-4 text-xs font-bold text-white"
            >
              Browse Services
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {list.map((b) => (
            <Card key={b.id} className="p-4 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[11px] font-mono font-bold text-[#007A9E]">
                    {b.bookingCode}
                  </p>
                  <h2 className="text-sm font-bold text-[#262324]">{b.packageName}</h2>
                  <p className="text-xs text-stone-600">
                    {b.vendorName} • Pet: <strong>{b.petName}</strong>
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFFDF9] p-2.5 border border-[#E8E2D9] text-xs">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-[#007A9E]" />
                  {b.date} • {b.slot}
                </span>
                <span className="font-extrabold text-[#262324]">
                  {formatINR(b.total)} ({b.paymentMethod})
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {tab === "upcoming" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setRescheduleTarget(b);
                        setNewDate(b.date);
                        setNewSlot(b.slot);
                      }}
                    >
                      Reschedule
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-rose-600 hover:bg-rose-50"
                      onClick={() => {
                        cancelBooking(b.id, "Plan changed by customer");
                        pushToast({
                          title: `${b.bookingCode} cancelled`,
                          description: "Refund status updated if prepaid.",
                          tone: "warning",
                        });
                      }}
                    >
                      Cancel
                    </Button>
                  </>
                )}

                {b.status === "completed" && !b.review && (
                  <Button
                    size="sm"
                    variant="orange"
                    onClick={() => setReviewTarget(b)}
                  >
                    <Star className="h-3.5 w-3.5" /> Rate & Review
                  </Button>
                )}

                {b.review && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#C25E00]">
                    ★ {b.review.rating}/5 Reviewed
                  </span>
                )}

                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openReceipt(b)}
                >
                  <FileText className="h-3.5 w-3.5" /> Receipt
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Reschedule Modal */}
      <Modal
        open={Boolean(rescheduleTarget)}
        onClose={() => setRescheduleTarget(null)}
        title="Reschedule Appointment"
        subtitle={rescheduleTarget?.bookingCode}
      >
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">New Date</label>
            <Input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">New Time Slot</label>
            <Select value={newSlot} onChange={(e) => setNewSlot(e.target.value)}>
              <option>09:30 AM</option>
              <option>11:00 AM</option>
              <option>01:00 PM</option>
              <option>03:30 PM</option>
              <option>05:30 PM</option>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setRescheduleTarget(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!rescheduleTarget) return;
                rescheduleBooking(rescheduleTarget.id, newDate, newSlot);
                pushToast({
                  title: "Appointment rescheduled",
                  description: `Moved to ${newDate} at ${newSlot}.`,
                  tone: "success",
                });
                setRescheduleTarget(null);
              }}
            >
              Confirm Slot
            </Button>
          </div>
        </div>
      </Modal>

      {/* Review Modal */}
      <Modal
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        title={`Review ${reviewTarget?.vendorName}`}
        subtitle={reviewTarget?.packageName}
      >
        <div className="space-y-3">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                className={`flex h-10 w-10 items-center justify-center rounded-xl border cursor-pointer ${
                  n <= rating
                    ? "border-[#F89733] bg-[#FFF4E6] text-[#C25E00]"
                    : "border-[#E8E2D9]"
                }`}
              >
                <Star className={`h-4 w-4 ${n <= rating ? "fill-[#F89733]" : ""}`} />
              </button>
            ))}
          </div>
          <Textarea
            placeholder="Share how your pet liked the care..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <Button
            className="w-full"
            onClick={() => {
              if (!reviewTarget) return;
              submitBookingReview(
                reviewTarget.id,
                rating,
                comment || "Wonderful pet care experience!"
              );
              pushToast({
                title: "Thank you for reviewing!",
                description: "Vendor rating updated across the marketplace.",
                tone: "success",
              });
              setReviewTarget(null);
              setComment("");
            }}
          >
            Submit Review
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

