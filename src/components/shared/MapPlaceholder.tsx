"use client";

import Link from "next/link";
import { MapPin, Star } from "lucide-react";
import { LOCALITIES } from "@/mock/locations";
import type { Vendor } from "@/mock/types";
import { cn } from "@/lib/utils";

export function MapPlaceholder({
  vendors,
  selectedVendorId,
  onSelectVendor,
}: {
  vendors: Vendor[];
  selectedVendorId?: string;
  onSelectVendor?: (v: Vendor) => void;
}) {
  const activeVendor =
    vendors.find((v) => v.id === selectedVendorId) || vendors[0];

  return (
    <div className="rounded-2xl border border-[#E8E2D9] bg-white overflow-hidden shadow-sm">
      <div className="relative h-72 w-full bg-gradient-to-br from-[#E6F8FD] via-[#F1F9E4] to-[#FFF4E6] overflow-hidden">
        {/* Illustrative Mumbai–Thane creek / road grid lines */}
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-55"
          aria-hidden="true"
        >
          <path d="M58 0 Q66 35 72 60 T68 100" stroke="#0FBAE5" strokeWidth="3.5" fill="none" strokeDasharray="1 0" opacity="0.28" />
          <path d="M18 0 L35 100" stroke="#93C849" strokeWidth="0.9" fill="none" strokeDasharray="2 2" />
          <path d="M40 0 L62 45 L46 100" stroke="#F89733" strokeWidth="1.1" fill="none" strokeDasharray="2 2" />
          <path d="M10 55 L92 65" stroke="#007A9E" strokeWidth="0.8" fill="none" strokeDasharray="1.5 2" />
        </svg>

        <div className="absolute left-3 top-3 rounded-xl bg-white/90 px-3 py-1.5 text-[11px] font-semibold text-[#262324] shadow-sm backdrop-blur">
          Thane & Mumbai Service Map (Illustrative Pins)
        </div>

        {/* Pins per vendor */}
        {vendors.map((v, idx) => {
          const loc = LOCALITIES.find((l) => l.name === v.locality) || LOCALITIES[0];
          const offsetX = ((idx % 3) - 1) * 4;
          const offsetY = (Math.floor(idx / 3) % 2 === 0 ? -1 : 1) * 3;
          const isSelected = activeVendor?.id === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => onSelectVendor?.(v)}
              style={{
                left: `${Math.min(88, Math.max(10, loc.mapX + offsetX))}%`,
                top: `${Math.min(84, Math.max(16, loc.mapY + offsetY))}%`,
              }}
              className={cn(
                "absolute -translate-x-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold shadow-md transition-transform cursor-pointer",
                isSelected
                  ? "z-20 scale-110 bg-[#007A9E] text-white ring-4 ring-[#0FBAE5]/30"
                  : "z-10 bg-white text-[#262324] hover:scale-105 border border-[#E8E2D9]"
              )}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="max-w-[92px] truncate">{v.name.split(" ")[0]}</span>
            </button>
          );
        })}
      </div>

      {activeVendor && (
        <div className="flex items-center justify-between gap-3 border-t border-[#E8E2D9] bg-white p-3.5">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base">{activeVendor.badgeEmoji}</span>
              <p className="truncate text-sm font-bold text-[#262324]">
                {activeVendor.name}
              </p>
              <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-[#C25E00]">
                <Star className="h-3.5 w-3.5 fill-[#F89733] text-[#F89733]" />
                {activeVendor.rating}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-stone-600">
              {activeVendor.locality} • {activeVendor.workingHours}
            </p>
          </div>
          <Link
            href={`/vendors/${activeVendor.id}`}
            className="shrink-0 rounded-xl bg-[#007A9E] px-3 py-2 text-xs font-semibold text-white hover:bg-[#006380]"
          >
            View
          </Link>
        </div>
      )}
    </div>
  );
}

