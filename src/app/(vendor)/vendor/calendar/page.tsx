"use client";

import * as React from "react";
import { CalendarDays, GripVertical, Plus, UserCheck } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { StatusBadge } from "@/components/shared/StatusBadge";
import type { Booking, ProposalServiceSlug } from "@/mock/types";

const SLOTS = ["09:30 AM", "11:00 AM", "12:30 PM", "03:00 PM", "04:30 PM", "06:00 PM"];

export default function VendorCalendarPage() {
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const bookings = useAppStore((s) => s.bookings);
  const rescheduleBooking = useAppStore((s) => s.rescheduleBooking);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const createBooking = useAppStore((s) => s.createBooking);
  const pushToast = useAppStore((s) => s.pushToast);

  const vendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];
  const vendorBookings = bookings.filter((b) => b.vendorId === vendor.id);

  const [view, setView] = React.useState<"day" | "week">("week");
  const [draggedId, setDraggedId] = React.useState<string | null>(null);
  const [walkinOpen, setWalkinOpen] = React.useState(false);

  const [walkinName, setWalkinName] = React.useState("Siddharth Menon");
  const [walkinDate, setWalkinDate] = React.useState("2026-12-16");
  const [walkinSlot, setWalkinSlot] = React.useState("03:00 PM");
  const [walkinPkgId, setWalkinPkgId] = React.useState(vendor.packages[0]?.id || "");

  const handleDropSlot = (targetSlot: string) => {
    if (!draggedId) return;
    const bk = vendorBookings.find((b) => b.id === draggedId);
    if (!bk) return;
    rescheduleBooking(bk.id, bk.date, targetSlot);
    pushToast({
      title: `Moved ${bk.bookingCode} to ${targetSlot}`,
      description: "Customer & Admin calendar updated.",
      tone: "success",
    });
    setDraggedId(null);
  };

  const handleAddWalkin = (e: React.FormEvent) => {
    e.preventDefault();
    const pkg = vendor.packages.find((p) => p.id === walkinPkgId) || vendor.packages[0];
    const cat = (pkg?.categorySlug || vendor.categories[0] || "grooming") as ProposalServiceSlug;
    createBooking({
      customerName: walkinName,
      petId: "pet-1",
      vendorId: vendor.id,
      categorySlug: cat,
      packageId: pkg?.id || "walkin",
      packageName: pkg?.name || "Walk-In Service Session",
      addons: [],
      mode: "studio_visit",
      date: walkinDate,
      slot: walkinSlot,
      addressText: vendor.address,
      paymentMethod: "Cash on Service",
      subtotal: pkg?.price || 999,
      discount: 0,
      notes: "Manual walk-in entry",
    });
    setWalkinOpen(false);
    pushToast({ title: "Walk-in appointment added", tone: "success" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#262324]">
            Appointment Calendar &amp; Staff
          </h1>
          <p className="text-xs text-stone-600">
            Online bookings sync automatically • Drag any appointment chip to reschedule slot
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-[#E8E2D9] bg-white p-1">
            <button
              type="button"
              onClick={() => setView("day")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${view === "day" ? "bg-[#007A9E] text-white" : "text-stone-600"
                }`}
            >
              Day Grid
            </button>
            <button
              type="button"
              onClick={() => setView("week")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold cursor-pointer ${view === "week" ? "bg-[#007A9E] text-white" : "text-stone-600"
                }`}
            >
              All Upcoming
            </button>
          </div>
          <Button onClick={() => setWalkinOpen(true)}>
            <Plus className="h-4 w-4" /> Manual / Walk-In
          </Button>
        </div>
      </div>

      {/* Staff & Branch Strip */}
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-stone-500">Staff Roster:</span>
          {vendor.staff.map((st) => (
            <Badge key={st.id} variant="cyan">
              <UserCheck className="h-3 w-3" /> {st.name} ({st.branch})
            </Badge>
          ))}
        </div>
        <span className="text-xs text-stone-500">
          {vendor.branches.length} Branch(es) Active
        </span>
      </Card>

      {view === "day" ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {SLOTS.map((slot) => {
            const slotBookings = vendorBookings.filter((b) => b.slot === slot);
            return (
              <Card
                key={slot}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropSlot(slot)}
                className="p-4 min-h-[150px] border-dashed hover:border-[#0FBAE5] transition"
              >
                <div className="mb-3 flex items-center justify-between border-b border-[#E8E2D9] pb-2">
                  <span className="text-xs font-extrabold text-[#007A9E]">
                    <CalendarDays className="mr-1 inline h-3.5 w-3.5" />
                    {slot}
                  </span>
                  <span className="text-[11px] text-stone-400">Drop here to reschedule</span>
                </div>

                {slotBookings.length === 0 ? (
                  <p className="text-xs text-stone-400 py-4 text-center">Open slot</p>
                ) : (
                  <div className="space-y-2">
                    {slotBookings.map((b) => (
                      <BookingSlotCard
                        key={b.id}
                        b={b}
                        onDragStart={() => setDraggedId(b.id)}
                        onStatus={(st) => {
                          updateBookingStatus(b.id, st, "vendor");
                          pushToast({ title: `${b.bookingCode} → ${st}`, tone: "info" });
                        }}
                      />
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {vendorBookings.map((b) => (
            <Card key={b.id} className="p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold text-[#007A9E]">
                    {b.bookingCode} • {b.date} at {b.slot}
                  </p>
                  <p className="text-sm font-bold text-[#262324]">{b.packageName}</p>
                  <p className="text-xs text-stone-600">
                    {b.customerName} • Pet: <strong>{b.petName}</strong> • {b.mode.replace("_", " ")}
                  </p>
                </div>
                <StatusBadge status={b.status} />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E8E2D9] pt-2.5 text-xs">
                <span className="font-bold">
                  {formatINR(b.total)} ({b.paymentMethod})
                </span>
                <div className="flex gap-1.5">
                  {b.status === "pending" && (
                    <Button
                      size="sm"
                      onClick={() => updateBookingStatus(b.id, "confirmed", "vendor")}
                    >
                      Confirm
                    </Button>
                  )}
                  {(b.status === "confirmed" || b.status === "rescheduled") && (
                    <Button
                      size="sm"
                      variant="orange"
                      onClick={() => updateBookingStatus(b.id, "completed", "vendor")}
                    >
                      Mark Complete
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={walkinOpen}
        onClose={() => setWalkinOpen(false)}
        title="Add Manual / Walk-In Appointment"
      >
        <form onSubmit={handleAddWalkin} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-semibold">Customer Name</label>
            <Input
              value={walkinName}
              onChange={(e) => setWalkinName(e.target.value)}
              required
            />
          </div>
          {vendor.packages.length > 0 && (
            <div>
              <label className="mb-1 block text-xs font-semibold">Package</label>
              <Select
                value={walkinPkgId}
                onChange={(e) => setWalkinPkgId(e.target.value)}
              >
                {vendor.packages.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatINR(p.price)})
                  </option>
                ))}
              </Select>
            </div>
          )}
          <div className="grid grid-cols-2 gap-2">
            <Input
              type="date"
              value={walkinDate}
              onChange={(e) => setWalkinDate(e.target.value)}
            />
            <Select value={walkinSlot} onChange={(e) => setWalkinSlot(e.target.value)}>
              {SLOTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <Button type="submit" className="w-full">
            Save Walk-In Booking
          </Button>
        </form>
      </Modal>
    </div>
  );
}

function BookingSlotCard({
  b,
  onDragStart,
  onStatus,
}: {
  b: Booking;
  onDragStart: () => void;
  onStatus: (st: Booking["status"]) => void;
}) {
  return (
    <div
      draggable
      onDragStart={onDragStart}
      className="cursor-grab active:cursor-grabbing rounded-xl border border-[#E8E2D9] bg-[#FFFDF9] p-2.5 text-xs space-y-1.5 shadow-2xs"
    >
      <div className="flex items-center justify-between gap-1">
        <span className="inline-flex items-center gap-1 font-bold text-[#262324]">
          <GripVertical className="h-3.5 w-3.5 text-stone-400" />
          {b.customerName}
        </span>
        <StatusBadge status={b.status} />
      </div>
      <p className="text-[11px] text-stone-600">
        {b.petName} • {b.packageName}
      </p>
      <div className="flex justify-between items-center pt-1">
        <span className="text-[11px] font-bold">{formatINR(b.total)}</span>
        {b.status !== "completed" && b.status !== "cancelled" && (
          <button
            type="button"
            onClick={() => onStatus("completed")}
            className="text-[11px] font-bold text-[#007A9E] hover:underline cursor-pointer"
          >
            Complete ✓
          </button>
        )}
      </div>
    </div>
  );
}

