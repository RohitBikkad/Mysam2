"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  IndianRupee,
  MessageSquare,
  Package,
  Sparkles,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { useHydrated } from "@/lib/useHydrated";

const WEEKLY_DATA = [
  { day: "Mon", bookings: 4, orders: 3, revenue: 5400 },
  { day: "Tue", bookings: 6, orders: 4, revenue: 7900 },
  { day: "Wed", bookings: 5, orders: 6, revenue: 8100 },
  { day: "Thu", bookings: 7, orders: 5, revenue: 9600 },
  { day: "Fri", bookings: 9, orders: 7, revenue: 12400 },
  { day: "Sat", bookings: 12, orders: 9, revenue: 16200 },
  { day: "Sun", bookings: 10, orders: 8, revenue: 14100 },
];

export default function VendorDashboardPage() {
  const hydrated = useHydrated();
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const enquiries = useAppStore((s) => s.enquiries);
  const activeOnboardingDraft = useAppStore((s) => s.activeOnboardingDraft);

  const vendor = vendors.find((v) => v.id === activeVendorId) || vendors[0];
  const showServices =
    vendor.businessType === "service_provider" || vendor.businessType === "both";
  const showProducts =
    vendor.businessType === "product_seller" || vendor.businessType === "both";

  const vendorBookings = bookings.filter((b) => b.vendorId === vendor.id);
  const vendorOrders = orders.filter((o) => o.vendorId === vendor.id);
  const vendorProducts = products.filter((p) => p.vendorId === vendor.id);
  const lowStockVariants = vendorProducts.flatMap((p) =>
    p.variants
      .filter((v) => v.stock < 5)
      .map((v) => ({ productName: p.name, label: v.label, stock: v.stock }))
  );
  const vendorEnquiries = enquiries.filter(
    (e) => e.vendorId === vendor.id || !e.vendorId
  );

  const totalRevenue =
    (showServices ? vendorBookings.reduce((a, b) => a + b.total, 0) : 0) +
    (showProducts ? vendorOrders.reduce((a, o) => a + o.total, 0) : 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-extrabold text-[#262324]">
              {vendor.badgeEmoji} {vendor.name}
            </h1>
            <Badge variant="cyan">
              {vendor.businessType === "service_provider"
                ? "Service Provider View"
                : vendor.businessType === "product_seller"
                ? "Product Seller View"
                : "Services + Shop View"}
            </Badge>
          </div>
          <p className="mt-1 text-xs text-stone-600">
            {vendor.locality} • Adaptive dashboard tailored to your business model
          </p>
        </div>

        <Link
          href="/vendor/onboarding"
          className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#0FBAE5] bg-[#E6F8FD] px-4 py-2 text-xs font-bold text-[#005B75] hover:bg-[#d2f2fc]"
        >
          <Sparkles className="h-4 w-4" />
          {activeOnboardingDraft.status === "submitted"
            ? "Onboarding Status: Pending Review"
            : activeOnboardingDraft.status === "correction_requested"
            ? "Action Needed on Onboarding!"
            : "Test 9-Step Onboarding"}
        </Link>
      </div>

      {/* KPI Grid (strictly adapts to businessType) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {showServices && (
          <Card className="p-4 border-l-4 border-l-[#007A9E]">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>Appointments</span>
              <CalendarDays className="h-4 w-4 text-[#007A9E]" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#262324]">
              {vendorBookings.length}
            </p>
            <p className="mt-1 text-[11px] text-[#3F6B0B] font-semibold">
              {
                vendorBookings.filter((b) =>
                  ["confirmed", "pending", "in_progress"].includes(b.status)
                ).length
              }{" "}
              upcoming / active
            </p>
          </Card>
        )}

        <Card className="p-4 border-l-4 border-l-[#93C849]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Gross Revenue</span>
            <IndianRupee className="h-4 w-4 text-[#3F6B0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {formatINR(totalRevenue)}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            Practical finance tracking
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-[#F89733]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>New Enquiries</span>
            <MessageSquare className="h-4 w-4 text-[#C25E00]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {vendorEnquiries.length}
          </p>
          <p className="mt-1 text-[11px] text-[#C25E00] font-semibold">
            Synced to Customer CRM
          </p>
        </Card>

        {showProducts && (
          <Card className="p-4 border-l-4 border-l-rose-500">
            <div className="flex items-center justify-between text-xs text-stone-500">
              <span>Low-Stock Alerts</span>
              <Package className="h-4 w-4 text-rose-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-[#262324]">
              {lowStockVariants.length}
            </p>
            <p className="mt-1 text-[11px] text-rose-600 font-semibold">
              {vendorOrders.length} total online orders
            </p>
          </Card>
        )}
      </div>

      {/* Charts + Quick Feed */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#262324]">
                7-Day Revenue Trend (INR)
              </h2>
              <p className="text-xs text-stone-500">
                Combined activity for {vendor.name}
              </p>
            </div>
            <Badge variant="green">+18% WoW</Badge>
          </div>
          <div className="h-64 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={WEEKLY_DATA}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D9" />
                  <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(val) => formatINR(Number(val))}
                    contentStyle={{ borderRadius: "12px", borderColor: "#E8E2D9" }}
                  />
                  <Bar dataKey="revenue" fill="#007A9E" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-stone-100 animate-pulse" />
            )}
          </div>
        </Card>

        <Card className="p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#262324]">Action Center</h2>

          {showProducts && lowStockVariants.length > 0 && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs space-y-1.5">
              <p className="flex items-center gap-1.5 font-bold text-rose-700">
                <AlertTriangle className="h-4 w-4" /> Low Stock Items
              </p>
              {lowStockVariants.map((item, i) => (
                <p key={i} className="text-rose-800">
                  • {item.productName} ({item.label}):{" "}
                  <strong>{item.stock} left</strong>
                </p>
              ))}
              <Link
                href="/vendor/catalog"
                className="inline-flex items-center gap-1 font-bold text-rose-700 underline pt-1"
              >
                Restock Inventory <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          )}

          {showServices && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#262324]">Latest Appointments</span>
                <Link href="/vendor/calendar" className="font-semibold text-[#007A9E]">
                  Open Calendar →
                </Link>
              </div>
              {vendorBookings.slice(0, 3).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#262324]">
                      {b.customerName} ({b.petName})
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {b.date} • {b.slot}
                    </p>
                  </div>
                  <StatusBadge status={b.status} />
                </div>
              ))}
            </div>
          )}

          {showProducts && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#262324]">Recent Shop Orders</span>
                <Link href="/vendor/catalog" className="font-semibold text-[#007A9E]">
                  Orders Queue →
                </Link>
              </div>
              {vendorOrders.slice(0, 3).map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between rounded-xl border border-[#E8E2D9] p-2.5 text-xs"
                >
                  <div className="min-w-0">
                    <p className="truncate font-bold text-[#262324]">
                      {o.orderCode} • {o.customerName}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {formatINR(o.total)}
                    </p>
                  </div>
                  <StatusBadge status={o.status} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

