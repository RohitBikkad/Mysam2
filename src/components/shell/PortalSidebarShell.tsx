"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface SidebarNavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: number | string;
  hidden?: boolean;
}

export function PortalSidebarShell({
  portalTitle,
  portalSubtitle,
  accentBadge,
  headerExtra,
  navItems,
  children,
}: {
  portalTitle: string;
  portalSubtitle: string;
  accentBadge: string;
  headerExtra?: React.ReactNode;
  navItems: SidebarNavItem[];
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = React.useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

  const visibleItems = navItems.filter((i) => !i.hidden);

  const renderLinks = (compact: boolean) => (
    <nav className="flex-1 space-y-1 p-3" aria-label={portalTitle}>
      {visibleItems.map((item) => {
        const active =
          item.href === "/vendor" || item.href === "/admin"
            ? pathname === item.href
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileDrawerOpen(false)}
            className={cn(
              "flex min-h-[44px] items-center justify-between gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition",
              active
                ? "bg-[#007A9E] text-white shadow-sm"
                : "text-[#373334] hover:bg-[#FFF4E6]/70"
            )}
            title={compact ? item.label : undefined}
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="shrink-0">{item.icon}</span>
              {!compact && <span className="truncate">{item.label}</span>}
            </div>
            {!compact && item.badge !== undefined && Number(item.badge) > 0 && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-bold",
                  active ? "bg-white/20 text-white" : "bg-[#F89733] text-[#262324]"
                )}
              >
                {item.badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-[calc(100vh-56px)] flex flex-col lg:flex-row bg-[#F7F5F0]">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "no-print hidden lg:flex flex-col border-r border-[#E8E2D9] bg-white transition-all duration-200 shrink-0",
          collapsed ? "w-[76px]" : "w-[256px]"
        )}
      >
        <div className="flex items-center justify-between gap-2 border-b border-[#E8E2D9] p-4">
          {!collapsed && (
            <div className="min-w-0">
              <span className="inline-block rounded-full bg-[#E6F8FD] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#005B75]">
                {accentBadge}
              </span>
              <h2 className="mt-1 truncate text-sm font-bold text-[#262324]">
                {portalTitle}
              </h2>
              <p className="truncate text-[11px] text-stone-500">{portalSubtitle}</p>
            </div>
          )}
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E8E2D9] text-stone-600 hover:bg-stone-50 cursor-pointer"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {!collapsed && headerExtra && (
          <div className="border-b border-[#E8E2D9] p-3">{headerExtra}</div>
        )}

        {renderLinks(collapsed)}

        {!collapsed && (
          <div className="border-t border-[#E8E2D9] p-4 text-[11px] text-stone-500">
            Prototype by SolvezTech. Illustrative only, not the final design.
          </div>
        )}
      </aside>

      {/* Tablet / Mobile Top Drawer Trigger */}
      <div className="no-print flex items-center justify-between gap-3 border-b border-[#E8E2D9] bg-white px-4 py-2.5 lg:hidden">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileDrawerOpen(true)}
            aria-label="Open portal navigation"
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8E2D9] text-[#262324] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-[#262324]">{portalTitle}</p>
            <p className="truncate text-[11px] text-stone-500">{portalSubtitle}</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-[#E6F8FD] px-2.5 py-1 text-[11px] font-bold text-[#005B75]">
          {accentBadge}
        </span>
      </div>

      {/* Mobile Drawer Overlay */}
      {mobileDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex bg-black/40 lg:hidden"
          onClick={() => setMobileDrawerOpen(false)}
        >
          <div
            className="flex h-full w-72 max-w-[85vw] flex-col bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#E8E2D9] p-4">
              <div>
                <span className="rounded-full bg-[#E6F8FD] px-2 py-0.5 text-[10px] font-bold text-[#005B75]">
                  {accentBadge}
                </span>
                <h2 className="mt-1 text-sm font-bold text-[#262324]">{portalTitle}</h2>
              </div>
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(false)}
                aria-label="Close drawer"
                className="flex h-9 w-9 items-center justify-center rounded-xl hover:bg-stone-100 cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {headerExtra && (
              <div className="border-b border-[#E8E2D9] p-3">{headerExtra}</div>
            )}
            <div className="flex-1 overflow-y-auto">{renderLinks(false)}</div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
        <footer className="no-print border-t border-[#E8E2D9] bg-white px-6 py-4 text-center text-xs text-stone-500 lg:text-left">
          Prototype by SolvezTech. Illustrative only, not the final design.
        </footer>
      </div>
    </div>
  );
}

