"use client";

import * as React from "react";
import Link from "next/link";
import {
  Activity,
  BadgeIndianRupee,
  CalendarCheck,
  Store,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppStore } from "@/store/useAppStore";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useHydrated } from "@/lib/useHydrated";

const CITY_SPLIT_COLORS = ["#007A9E", "#0FBAE5", "#F89733", "#93C849"];

export default function AdminDashboardPage() {
  const hydrated = useHydrated();
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const vendors = useAppStore((s) => s.vendors);
  const customers = useAppStore((s) => s.customers);
  const onboardingApps = useAppStore((s) => s.onboardingApps);
  const matingListings = useAppStore((s) => s.matingListings);

  const bookingGmv = bookings.reduce((a, b) => a + b.total, 0);
  const orderGmv = orders.reduce((a, o) => a + o.total, 0);
  const totalGmv = bookingGmv + orderGmv;
  const activeVendors = vendors.filter((v) => v.status === "active");
  const pendingApps = onboardingApps.filter(
    (a) => a.status === "submitted" || a.status === "correction_requested"
  );
  const pendingMating = matingListings.filter((m) => m.status === "pending_approval");

  const cityData = [
    {
      name: "Thane (West & GB Rd)",
      value: vendors.filter(
        (v) => v.locality === "Thane West" || v.locality === "Ghodbunder Road"
      ).length,
    },
    {
      name: "Central Suburbs (Powai)",
      value: vendors.filter((v) => v.locality === "Powai").length,
    },
    {
      name: "Western Suburbs (Andheri/Bandra)",
      value: vendors.filter((v) => v.locality === "Andheri" || v.locality === "Bandra")
        .length,
    },
    {
      name: "Dadar & Vashi",
      value: vendors.filter((v) => v.locality === "Dadar" || v.locality === "Vashi")
        .length,
    },
  ];

  const categoryChart = [
    { name: "Grooming", count: bookings.filter((b) => b.categorySlug === "grooming").length },
    { name: "Vet", count: bookings.filter((b) => b.categorySlug === "vet-consultation").length },
    { name: "Health/Vax", count: bookings.filter((b) => b.categorySlug === "health-checkup").length },
    { name: "Walk/Sit", count: bookings.filter((b) => b.categorySlug === "dog-walking" || b.categorySlug === "pet-sitting").length },
    { name: "Photo", count: bookings.filter((b) => b.categorySlug === "pet-photography").length },
    { name: "Aquarium", count: bookings.filter((b) => b.categorySlug === "aquarium-cleaning").length },
  ];

  const topVendors = [...activeVendors]
    .map((v) => {
      const rev =
        bookings.filter((b) => b.vendorId === v.id).reduce((a, b) => a + b.total, 0) +
        orders.filter((o) => o.vendorId === v.id).reduce((a, o) => a + o.total, 0);
      return { ...v, rev };
    })
    .sort((a, b) => b.rev - a.rev)
    .slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#262324]">
            Super Admin Command Center
          </h1>
          <p className="text-xs text-stone-600">
            Live marketplace telemetry across Thane &amp; Mumbai
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {pendingApps.length > 0 && (
            <Link
              href="/admin/vendors"
              className="rounded-xl bg-[#F89733] px-3.5 py-2 text-xs font-bold text-[#262324]"
            >
              {pendingApps.length} Vendor Approval(s) Pending →
            </Link>
          )}
          {pendingMating.length > 0 && (
            <Link
              href="/admin/moderation"
              className="rounded-xl bg-[#007A9E] px-3.5 py-2 text-xs font-bold text-white"
            >
              {pendingMating.length} Mating Post(s) Pending →
            </Link>
          )}
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card className="p-4 border-l-4 border-l-[#007A9E]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Gross Merchandise Value</span>
            <BadgeIndianRupee className="h-4 w-4 text-[#007A9E]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {formatINR(totalGmv)}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            Services {formatINR(bookingGmv)} + Shop {formatINR(orderGmv)}
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-[#93C849]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Bookings + Orders</span>
            <CalendarCheck className="h-4 w-4 text-[#3F6B0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {bookings.length + orders.length}
          </p>
          <p className="mt-1 text-[11px] text-[#3F6B0B] font-semibold">
            {bookings.length} service bookings • {orders.length} shop orders
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-[#F89733]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Active Vendors</span>
            <Store className="h-4 w-4 text-[#C25E00]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {activeVendors.length}
          </p>
          <p className="mt-1 text-[11px] text-stone-500">
            {pendingApps.length} in approval queue
          </p>
        </Card>

        <Card className="p-4 border-l-4 border-l-[#0FBAE5]">
          <div className="flex items-center justify-between text-xs text-stone-500">
            <span>Registered Pet Parents</span>
            <Users className="h-4 w-4 text-[#007A9E]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#262324]">
            {customers.length}
          </p>
          <p className="mt-1 text-[11px] text-[#007A9E] font-semibold">
            Thane &amp; Mumbai cohorts
          </p>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-2">
          <h2 className="text-sm font-bold text-[#262324]">
            Bookings by Proposal Service Category
          </h2>
          <p className="text-xs text-stone-500 mb-4">
            Live breakdown including new bookings from Customer App
          </p>
          <div className="h-64 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categoryChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8E2D9" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
                  <Tooltip contentStyle={{ borderRadius: "12px" }} />
                  <Bar dataKey="count" fill="#0FBAE5" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-stone-100 animate-pulse" />
            )}
          </div>
        </Card>

        <Card className="p-5">
          <h2 className="text-sm font-bold text-[#262324]">City &amp; Zone Split</h2>
          <p className="text-xs text-stone-500 mb-2">Partner supply coverage</p>
          <div className="h-48 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={cityData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={4}
                  >
                    {cityData.map((_, i) => (
                      <Cell
                        key={i}
                        fill={CITY_SPLIT_COLORS[i % CITY_SPLIT_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full rounded-xl bg-stone-100 animate-pulse" />
            )}
          </div>
          <div className="space-y-1.5 text-xs">
            {cityData.map((d, i) => (
              <div key={d.name} className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-stone-600">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: CITY_SPLIT_COLORS[i] }}
                  />
                  {d.name}
                </span>
                <span className="font-bold">{d.value}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Top Vendors */}
      <Card className="p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#262324] flex items-center gap-2">
            <Activity className="h-4 w-4 text-[#007A9E]" /> Top Performing Vendors
          </h2>
          <Link href="/admin/vendors" className="text-xs font-bold text-[#007A9E]">
            Manage All Vendors →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-5">
          {topVendors.map((v, idx) => (
            <div
              key={v.id}
              className="rounded-2xl border border-[#E8E2D9] bg-[#FFFDF9] p-3.5 text-xs space-y-1"
            >
              <div className="flex items-center justify-between">
                <Badge variant="cyan">#{idx + 1}</Badge>
                <span className="font-bold text-[#C25E00]">★ {v.rating}</span>
              </div>
              <p className="pt-1 font-bold text-[#262324] truncate">{v.name}</p>
              <p className="text-stone-500">{v.locality}</p>
              <p className="pt-1 text-sm font-extrabold text-[#007A9E]">
                {formatINR(v.rev)}
              </p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

