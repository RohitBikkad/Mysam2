"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BookOpen,
  Play,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { cn } from "@/lib/utils";
import type { PortalRole } from "@/mock/types";

export function GlobalTopBar() {
  const pathname = usePathname();
  const router = useRouter();
  const startGuidedDemo = useAppStore((s) => s.startGuidedDemo);
  const resetDemoData = useAppStore((s) => s.resetDemoData);
  const pushToast = useAppStore((s) => s.pushToast);

  const activeRole: PortalRole = pathname?.startsWith("/admin")
    ? "admin"
    : pathname?.startsWith("/vendor")
    ? "vendor"
    : "customer";

  const isGuide = pathname === "/demo-guide";

  const switchPortal = (role: PortalRole) => {
    if (role === "customer") router.push("/home");
    if (role === "vendor") router.push("/vendor");
    if (role === "admin") router.push("/admin");
  };

  const handleReset = () => {
    resetDemoData();
    pushToast({
      title: "Demo data reset",
      description: "All bookings, orders, vendor approvals & edits restored to fresh state.",
      tone: "info",
    });
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-[#E8E2D9] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-2 px-3 py-2 sm:px-5">
        {/* Brand */}
        <Link
          href="/home"
          className="flex items-center gap-2.5 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007A9E]"
        >
          <img
            src="/images/mrsam-logo.png"
            alt="MyMrSam — Special Animals Market"
            className="h-8 w-auto object-contain sm:h-9"
          />
          <span className="hidden rounded-full bg-[#E6F8FD] px-2 py-0.5 text-[11px] font-bold text-[#005B75] sm:inline-block">
            2.0 Prototype
          </span>
        </Link>

        {/* View As Switcher */}
        <nav
          aria-label="View as portal switcher"
          className="flex items-center rounded-xl border border-[#E8E2D9] bg-[#F5F2EC] p-1"
        >
          <span className="hidden px-2 text-[11px] font-semibold uppercase tracking-wider text-stone-500 md:inline">
            View as
          </span>
          {(
            [
              { id: "customer", label: "Customer", icon: Smartphone },
              { id: "vendor", label: "Vendor", icon: Store },
              { id: "admin", label: "Super Admin", icon: ShieldCheck },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = !isGuide && activeRole === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchPortal(item.id)}
                className={cn(
                  "flex min-h-[34px] items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer sm:px-3",
                  active
                    ? "bg-[#007A9E] text-white shadow-sm"
                    : "text-[#373334] hover:bg-white/80"
                )}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              startGuidedDemo();
              router.push("/vendor/onboarding");
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#F89733] px-3 py-1.5 text-xs font-bold text-[#262324] shadow-sm transition hover:bg-[#e8851d] cursor-pointer"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            <span>Guided demo</span>
          </button>

          <Link
            href="/demo-guide"
            className={cn(
              "inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition",
              isGuide
                ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                : "border-[#E8E2D9] bg-white text-[#373334] hover:bg-stone-50"
            )}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Pitch script</span>
          </Link>

          <button
            type="button"
            onClick={handleReset}
            title="Reset all demo data to initial seed state"
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[#E8E2D9] bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Reset demo data</span>
          </button>
        </div>
      </div>
    </header>
  );
}

