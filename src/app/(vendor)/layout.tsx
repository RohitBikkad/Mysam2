"use client";

import * as React from "react";
import {
  CalendarDays,
  ClipboardCheck,
  IndianRupee,
  LayoutDashboard,
  Package,
  Users,
  UserCog,
} from "lucide-react";
import { PortalSidebarShell, type SidebarNavItem } from "@/components/shell/PortalSidebarShell";
import { useAppStore } from "@/store/useAppStore";
import { Select } from "@/components/ui/input";
import type { BusinessType } from "@/mock/types";

export default function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const vendors = useAppStore((s) => s.vendors);
  const activeVendorId = useAppStore((s) => s.activeVendorId);
  const setActiveVendorId = useAppStore((s) => s.setActiveVendorId);
  const bookings = useAppStore((s) => s.bookings);
  const orders = useAppStore((s) => s.orders);
  const products = useAppStore((s) => s.products);
  const activeOnboardingDraft = useAppStore((s) => s.activeOnboardingDraft);

  const activeVendor =
    vendors.find((v) => v.id === activeVendorId) || vendors[0];

  const businessType: BusinessType = activeVendor?.businessType || "both";
  const showServicesUI =
    businessType === "service_provider" || businessType === "both";
  const showProductsUI =
    businessType === "product_seller" || businessType === "both";

  const todayBookingsCount = bookings.filter(
    (b) =>
      b.vendorId === activeVendor?.id &&
      ["pending", "confirmed", "rescheduled", "in_progress"].includes(b.status)
  ).length;

  const pendingOrdersCount = orders.filter(
    (o) =>
      o.vendorId === activeVendor?.id &&
      ["placed", "confirmed", "packed"].includes(o.status)
  ).length;

  const lowStockCount = products
    .filter((p) => p.vendorId === activeVendor?.id)
    .flatMap((p) => p.variants)
    .filter((v) => v.stock < 5).length;

  const navItems: SidebarNavItem[] = [
    {
      href: "/vendor",
      label: "Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: "/vendor/onboarding",
      label: "9-Step Onboarding",
      icon: <ClipboardCheck className="h-4 w-4" />,
      badge: activeOnboardingDraft.status === "correction_requested" ? "!" : undefined,
    },
    {
      href: "/vendor/calendar",
      label: "Appointments & Staff",
      icon: <CalendarDays className="h-4 w-4" />,
      badge: todayBookingsCount,
      hidden: !showServicesUI,
    },
    {
      href: "/vendor/crm",
      label: "Customer & Pet CRM",
      icon: <Users className="h-4 w-4" />,
    },
    {
      href: "/vendor/catalog",
      label: "Products, Stock & Orders",
      icon: <Package className="h-4 w-4" />,
      badge: pendingOrdersCount + lowStockCount,
      hidden: !showProductsUI,
    },
    {
      href: "/vendor/finance",
      label: "Practical Finance",
      icon: <IndianRupee className="h-4 w-4" />,
    },
    {
      href: "/vendor/team",
      label: "Team & Branches",
      icon: <UserCog className="h-4 w-4" />,
    },
  ];

  const businessLabel =
    businessType === "service_provider"
      ? "Service Provider"
      : businessType === "product_seller"
      ? "Product Seller"
      : "Services + Shop";

  return (
    <PortalSidebarShell
      portalTitle={activeVendor?.name || "Vendor Partner"}
      portalSubtitle={`${activeVendor?.locality || "Thane"} • ${businessLabel}`}
      accentBadge="Vendor Portal"
      headerExtra={
        <div className="space-y-1.5">
          <label
            htmlFor="vendor-switcher-select"
            className="block text-[11px] font-semibold uppercase tracking-wider text-stone-500"
          >
            Preview Storefront
          </label>
          <Select
            id="vendor-switcher-select"
            value={activeVendor?.id}
            onChange={(e) => setActiveVendorId(e.target.value)}
            className="min-h-[38px] text-xs font-semibold"
          >
            {vendors
              .filter((v) => v.status === "active")
              .map((v) => (
                <option key={v.id} value={v.id}>
                  {v.name} (
                  {v.businessType === "service_provider"
                    ? "Service"
                    : v.businessType === "product_seller"
                    ? "Product"
                    : "Both"}
                  )
                </option>
              ))}
          </Select>
          <p className="text-[11px] text-stone-500">
            Menu adapts automatically to business type.
          </p>
        </div>
      }
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

