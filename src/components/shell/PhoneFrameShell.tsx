"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Battery,
  CalendarCheck,
  Compass,
  Home,
  Laptop,
  MapPin,
  Search,
  ShoppingBag,
  Signal,
  Smartphone,
  Tablet,
  User,
  Wifi,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { DeviceMode } from "@/mock/types";

const MOBILE_TABS = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/services", label: "Services", icon: Compass },
  { href: "/shop", label: "Shop", icon: ShoppingBag },
  { href: "/bookings", label: "Bookings", icon: CalendarCheck },
  { href: "/profile", label: "Profile", icon: User },
] as const;

export function PhoneFrameShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const deviceMode = useAppStore((s) => s.deviceMode);
  const setDeviceMode = useAppStore((s) => s.setDeviceMode);
  const selectedLocality = useAppStore((s) => s.selectedLocality);
  const cart = useAppStore((s) => s.cart);
  const bookings = useAppStore((s) => s.bookings);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);

  const [isMobileScreen, setIsMobileScreen] = React.useState(false);

  React.useEffect(() => {
    const check = () => setIsMobileScreen(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const upcomingCount = bookings.filter(
    (b) =>
      b.customerId === activeCustomerId &&
      ["confirmed", "pending", "rescheduled", "in_progress"].includes(b.status)
  ).length;

  const isTabActive = (href: string) => {
    if (href === "/home") return pathname === "/home" || pathname === "/";
    if (href === "/services")
      return (
        pathname.startsWith("/services") ||
        pathname.startsWith("/book") ||
        pathname.startsWith("/vendors") ||
        pathname.startsWith("/directory") ||
        pathname.startsWith("/community")
      );
    if (href === "/shop") return pathname.startsWith("/shop") || pathname.startsWith("/cart");
    if (href === "/bookings") return pathname.startsWith("/bookings") || pathname.startsWith("/orders");
    return pathname.startsWith("/profile") || pathname.startsWith("/auth");
  };

  const BottomTabBar = (
    <nav
      aria-label="Customer app primary tabs"
      className="sticky bottom-0 z-20 flex shrink-0 items-center justify-around border-t border-[#E8E2D9] bg-white/95 px-1 py-1.5 backdrop-blur"
    >
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        const active = isTabActive(tab.href);
        const badge =
          tab.href === "/shop" && cartCount > 0
            ? cartCount
            : tab.href === "/bookings" && upcomingCount > 0
            ? upcomingCount
            : 0;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              "relative flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-semibold transition-colors",
              active ? "text-[#007A9E]" : "text-stone-500 hover:text-[#262324]"
            )}
          >
            <div className="relative">
              <Icon className={cn("h-5 w-5", active && "stroke-[2.3]")} />
              {badge > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F89733] px-1 text-[10px] font-bold text-[#262324]">
                  {badge}
                </span>
              )}
            </div>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  // Below 768px: drop bezel and render app full-screen natively
  if (isMobileScreen) {
    return (
      <div className="@container flex min-h-[calc(100vh-56px)] flex-col bg-[#FFFDF9]">
        <main className="flex-1 pb-4">{children}</main>
        <div className="border-t border-[#E8E2D9] bg-[#FFFDF9] px-4 py-2 text-center text-[11px] text-stone-500">
          Prototype by SolvezTech. Illustrative only, not the final design.
        </div>
        {BottomTabBar}
      </div>
    );
  }

  // Full desktop website view
  if (deviceMode === "desktop") {
    return (
      <div className="@container min-h-[calc(100vh-56px)] flex flex-col bg-[#FFFDF9]">
        {/* Device toggle toolbar */}
        <div className="border-b border-[#E8E2D9] bg-[#F5F2EC]/70 px-4 py-2">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
            <DeviceModeToggle deviceMode={deviceMode} setDeviceMode={setDeviceMode} />
            <p className="text-xs text-stone-600">
              Responsive Web View • Serving <span className="font-semibold">{selectedLocality}</span> & Mumbai Region
            </p>
          </div>
        </div>

        {/* Desktop Customer Navigation Header */}
        <div className="border-b border-[#E8E2D9] bg-white">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-3">
            <div className="flex items-center gap-6">
              <Link href="/home" className="text-base font-extrabold text-[#262324]">
                MyMrSam <span className="text-[#007A9E]">Marketplace</span>
              </Link>
              <div className="flex items-center gap-1 rounded-full bg-[#E6F8FD] px-3 py-1 text-xs font-semibold text-[#005B75]">
                <MapPin className="h-3.5 w-3.5" />
                <span>{selectedLocality}</span>
              </div>
              <nav className="flex items-center gap-1">
                {MOBILE_TABS.map((t) => (
                  <Link
                    key={t.href}
                    href={t.href}
                    className={cn(
                      "rounded-xl px-3 py-2 text-sm font-semibold transition",
                      isTabActive(t.href)
                        ? "bg-[#E6F8FD] text-[#005B75]"
                        : "text-stone-600 hover:bg-stone-100"
                    )}
                  >
                    {t.label}
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center gap-2">
              <Link
                href="/services"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8E2D9] px-3 py-2 text-xs font-semibold text-stone-700 hover:bg-stone-50"
              >
                <Search className="h-3.5 w-3.5" /> Search Services
              </Link>
              <Link
                href="/cart"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#007A9E] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#006380]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Cart ({cartCount})</span>
              </Link>
            </div>
          </div>
        </div>

        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-6">{children}</main>

        <footer className="border-t border-[#E8E2D9] bg-white px-6 py-6">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-3">
              <img src="/images/mrsam-logo.png" alt="MyMrSam" className="h-7 w-auto" />
              <span>Thane & Mumbai Pet-Care Marketplace</span>
            </div>
            <p className="font-medium text-stone-600">
              Prototype by SolvezTech. Illustrative only, not the final design.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Phone Frame (390x844) or Tablet Frame (768px) centered on soft warm background
  const isTablet = deviceMode === "tablet";

  return (
    <div className="min-h-[calc(100vh-56px)] bg-gradient-to-br from-[#FFFDF9] via-[#E6F8FD]/55 to-[#FFF4E6]/65 px-4 py-6 lg:px-8">
      {/* Device toggle bar */}
      <div className="mx-auto mb-6 flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <DeviceModeToggle deviceMode={deviceMode} setDeviceMode={setDeviceMode} />
        <p className="text-xs font-medium text-stone-600">
          Interactive Mobile Preview • Changes sync instantaneously with Vendor & Super Admin portals
        </p>
      </div>

      <div
        className={cn(
          "mx-auto flex max-w-6xl flex-col items-center justify-center gap-8",
          !isTablet && "lg:flex-row lg:items-start"
        )}
      >
        {/* Realistic Device Bezel */}
        <div
          className={cn(
            "relative flex flex-col overflow-hidden bg-[#1D1B1C] shadow-[0_30px_70px_-15px_rgba(38,35,36,0.38)] ring-1 ring-black/15 transition-all duration-300",
            isTablet
              ? "w-full max-w-[768px] h-[880px] rounded-[36px] p-3.5"
              : "w-[390px] h-[844px] max-w-full rounded-[50px] p-3"
          )}
        >
          {/* Side hardware buttons on phone */}
          {!isTablet && (
            <>
              <span className="pointer-events-none absolute -left-[3px] top-28 h-10 w-[3px] rounded-l bg-stone-600" />
              <span className="pointer-events-none absolute -left-[3px] top-44 h-12 w-[3px] rounded-l bg-stone-600" />
              <span className="pointer-events-none absolute -right-[3px] top-36 h-14 w-[3px] rounded-r bg-stone-600" />
            </>
          )}

          {/* Inner Screen */}
          <div
            className={cn(
              "@container flex h-full w-full flex-col overflow-hidden bg-[#FFFDF9]",
              isTablet ? "rounded-[24px]" : "rounded-[40px]"
            )}
          >
            {/* Status Bar + Dynamic Island */}
            <div className="relative flex shrink-0 items-center justify-between bg-white px-6 pt-3 pb-2 text-[11px] font-bold text-[#262324] border-b border-[#E8E2D9]/60">
              <span>9:41</span>
              {!isTablet && (
                <div
                  aria-hidden="true"
                  className="absolute left-1/2 top-2.5 h-6 w-28 -translate-x-1/2 rounded-full bg-[#181617] flex items-center justify-end pr-2.5"
                >
                  <span className="h-2 w-2 rounded-full bg-[#0FBAE5]/40 ring-1 ring-white/10" />
                </div>
              )}
              <div className="flex items-center gap-1.5 text-[#262324]">
                <Signal className="h-3.5 w-3.5" />
                <Wifi className="h-3.5 w-3.5" />
                <Battery className="h-4 w-4" />
              </div>
            </div>

            {/* Scrollable Customer App Viewport */}
            <div className="phone-scroll flex-1 overflow-y-auto overflow-x-hidden">
              <div className="min-h-full pb-4">{children}</div>
              <p className="px-4 pb-3 pt-1 text-center text-[10px] text-stone-400">
                Prototype by SolvezTech. Illustrative only, not the final design.
              </p>
            </div>

            {/* Sticky Bottom Tab Bar */}
            {BottomTabBar}

            {/* Home indicator pill */}
            {!isTablet && (
              <div className="flex justify-center bg-white pb-1.5 pt-0.5">
                <span className="h-1 w-28 rounded-full bg-stone-300" />
              </div>
            )}
          </div>
        </div>

        {/* Helpful Caption Card beside Phone Frame on Desktop */}
        {!isTablet && (
          <aside className="w-full max-w-sm space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#E8E2D9] bg-white p-5 shadow-sm">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#E6F8FD] px-3 py-1 text-xs font-bold text-[#005B75]">
                <Smartphone className="h-3.5 w-3.5" />
                <span>Customer Mobile Experience (390 × 844)</span>
              </div>
              <h2 className="mt-3 text-lg font-bold text-[#262324]">
                MyMrSam 2.0 Pet-Parent App
              </h2>
              <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                Designed mobile-first for pet parents across Thane West, Ghodbunder Road, Powai, Bandra, Andheri, Dadar & Vashi. Scroll inside the phone screen or switch to{" "}
                <button
                  type="button"
                  onClick={() => setDeviceMode("desktop")}
                  className="font-semibold text-[#007A9E] underline cursor-pointer"
                >
                  Full desktop website
                </button>{" "}
                anytime.
              </p>

              <div className="mt-4 space-y-2 border-t border-[#E8E2D9] pt-4 text-xs">
                <p className="font-semibold text-[#262324]">Try Cross-Portal Demo Flows:</p>
                <ul className="space-y-1.5 text-stone-600">
                  <li>• Book Grooming with code <code className="rounded bg-[#FFF4E6] px-1.5 py-0.5 font-mono font-bold text-[#A84D00]">PAWS20</code> → check Vendor Calendar</li>
                  <li>• Order treats from Shop → stock drops in Vendor Inventory</li>
                  <li>• Post a Pet Mating profile → approve in Admin Moderation</li>
                  <li>• Try Aquarium Cleaning or Pet Photography end-to-end</li>
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E8E2D9] bg-white/80 p-4 text-xs text-stone-600">
              <p className="font-semibold text-[#262324]">Scope Clarity</p>
              <p className="mt-1 leading-relaxed">
                The 9 core proposal services feature full interactive booking flows, while 7 additional live-site verticals (Boarding, Homestay, Pet Meals, Communicator, Adoption, Blood Donor & E-Doctor) are presented as clean <span className="font-semibold">Roadmap</span> directories with enquiry support.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

function DeviceModeToggle({
  deviceMode,
  setDeviceMode,
}: {
  deviceMode: DeviceMode;
  setDeviceMode: (m: DeviceMode) => void;
}) {
  const options: Array<{ id: DeviceMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: "phone", label: "Phone frame", icon: Smartphone },
    { id: "tablet", label: "Tablet", icon: Tablet },
    { id: "desktop", label: "Full desktop website", icon: Laptop },
  ];
  return (
    <div
      role="group"
      aria-label="Customer viewport mode"
      className="inline-flex items-center rounded-xl border border-[#E8E2D9] bg-white p-1 shadow-xs"
    >
      {options.map((opt) => {
        const Icon = opt.icon;
        const active = deviceMode === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => setDeviceMode(opt.id)}
            className={cn(
              "inline-flex min-h-[34px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold transition cursor-pointer",
              active
                ? "bg-[#373334] text-white"
                : "text-stone-600 hover:bg-stone-100"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

