"use client";

import * as React from "react";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default function AdminOperationsPage() {
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const updateBookingStatus = useAppStore((s) => s.updateBookingStatus);
  const pushToast = useAppStore((s) => s.pushToast);

  const [tab, setTab] = React.useState<"bookings" | "orders">("bookings");
  const [query, setQuery] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");

  const filteredBookings = bookings.filter((b) => {
    if (statusFilter !== "all" && b.status !== statusFilter) return false;
    if (
      query.trim() &&
      !b.bookingCode.toLowerCase().includes(query.toLowerCase()) &&
      !b.customerName.toLowerCase().includes(query.toLowerCase()) &&
      !b.vendorName.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (
      query.trim() &&
      !o.orderCode.toLowerCase().includes(query.toLowerCase()) &&
      !o.customerName.toLowerCase().includes(query.toLowerCase()) &&
      !o.vendorName.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-[#262324]">
          Bookings &amp; Orders Monitor
        </h1>
        <p className="text-xs text-stone-600">
          Real-time operational feed synced with Customer App and Vendor Portals
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-[#E8E2D9] bg-white p-1">
          <button
            type="button"
            onClick={() => {
              setTab("bookings");
              setStatusFilter("all");
            }}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "bookings" ? "bg-[#007A9E] text-white" : "text-stone-600"
            }`}
          >
            Service Bookings ({bookings.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setTab("orders");
              setStatusFilter("all");
            }}
            className={`rounded-lg px-4 py-1.5 text-xs font-bold cursor-pointer ${
              tab === "orders" ? "bg-[#007A9E] text-white" : "text-stone-600"
            }`}
          >
            Shop Orders ({orders.length})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search ID, customer, vendor..."
            className="min-h-[38px] text-xs w-56"
          />
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[38px] text-xs w-40"
          >
            <option value="all">All Statuses</option>
            {tab === "bookings" ? (
              <>
                <option value="confirmed">Confirmed</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </>
            ) : (
              <>
                <option value="placed">Placed</option>
                <option value="confirmed">Confirmed</option>
                <option value="packed">Packed</option>
                <option value="out_for_delivery">Out for Delivery</option>
                <option value="delivered">Delivered</option>
              </>
            )}
          </Select>
        </div>
      </div>

      {tab === "bookings" ? (
        <div className="space-y-2.5">
          {filteredBookings.map((b) => (
            <Card key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#007A9E]">
                    {b.bookingCode}
                  </span>
                  <StatusBadge status={b.status} />
                  <Badge variant="outline">{b.categorySlug}</Badge>
                </div>
                <p className="text-sm font-bold text-[#262324]">
                  {b.customerName} ({b.petName}) → {b.vendorName}
                </p>
                <p className="text-xs text-stone-500">
                  {b.packageName} • {b.date} at {b.slot}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-extrabold">{formatINR(b.total)}</span>
                {b.status !== "completed" && b.status !== "cancelled" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      updateBookingStatus(b.id, "completed", "admin");
                      pushToast({
                        title: `${b.bookingCode} marked completed`,
                        tone: "success",
                      });
                    }}
                  >
                    Mark Complete
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredOrders.map((o) => (
            <Card key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#007A9E]">
                    {o.orderCode}
                  </span>
                  <StatusBadge status={o.status} />
                  <Badge variant="outline">{o.deliveryMode}</Badge>
                </div>
                <p className="text-sm font-bold text-[#262324]">
                  {o.customerName} → {o.vendorName}
                </p>
                <p className="text-xs text-stone-500">
                  {o.items.map((i) => `${i.productName} ×${i.quantity}`).join(", ")}
                </p>
              </div>
              <span className="text-sm font-extrabold">{formatINR(o.total)}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

