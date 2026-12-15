"use client";

import * as React from "react";
import {
  Activity,
  BadgeIndianRupee,
  FileCheck2,
  Layers,
  LayoutDashboard,
  Settings,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import { PortalSidebarShell, type SidebarNavItem } from "@/components/shell/PortalSidebarShell";
import { useAppStore } from "@/store/useAppStore";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const onboardingApps = useAppStore((s) => s.onboardingApps);
  const matingListings = useAppStore((s) => s.matingListings);
  const products = useAppStore((s) => s.products);
  const settlements = useAppStore((s) => s.settlements);

  const pendingVendorApps = onboardingApps.filter(
    (a) => a.status === "submitted" || a.status === "correction_requested"
  ).length;
  const pendingMating = matingListings.filter(
    (m) => m.status === "pending_approval"
  ).length;
  const pendingProducts = products.filter((p) => p.status === "pending").length;
  const pendingSettlements = settlements.filter(
    (s) => s.status === "pending"
  ).length;

  const navItems: SidebarNavItem[] = [
    {
      href: "/admin",
      label: "Executive Dashboard",
      icon: <LayoutDashboard className="h-4 w-4" />,
    },
    {
      href: "/admin/vendors",
      label: "Vendor Approvals & List",
      icon: <Store className="h-4 w-4" />,
      badge: pendingVendorApps,
    },
    {
      href: "/admin/customers",
      label: "Customers & Pets",
      icon: <Users className="h-4 w-4" />,
    },
    {
      href: "/admin/services",
      label: "Services & Commissions",
      icon: <Layers className="h-4 w-4" />,
    },
    {
      href: "/admin/catalog",
      label: "Product Approvals",
      icon: <ShoppingBag className="h-4 w-4" />,
      badge: pendingProducts,
    },
    {
      href: "/admin/operations",
      label: "Bookings & Orders",
      icon: <Activity className="h-4 w-4" />,
    },
    {
      href: "/admin/finance",
      label: "Payments & Settlements",
      icon: <BadgeIndianRupee className="h-4 w-4" />,
      badge: pendingSettlements,
    },
    {
      href: "/admin/moderation",
      label: "Mating Moderation",
      icon: <FileCheck2 className="h-4 w-4" />,
      badge: pendingMating,
    },
    {
      href: "/admin/settings",
      label: "Coupons, Audit & RBAC",
      icon: <Settings className="h-4 w-4" />,
    },
  ];

  return (
    <PortalSidebarShell
      portalTitle="MyMrSam Super Admin"
      portalSubtitle="Thane & Mumbai Marketplace Ops"
      accentBadge="Admin Control"
      navItems={navItems}
    >
      {children}
    </PortalSidebarShell>
  );
}

