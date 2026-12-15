"use client";

import * as React from "react";
import Link from "next/link";
import { List, Map as MapIcon, Star } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { LOCALITIES } from "@/mock/locations";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/input";
import { MapPlaceholder } from "@/components/shared/MapPlaceholder";
import { EmptyState } from "@/components/shared/PetArtwork";
import type { ServiceSlug } from "@/mock/types";

export default function ServicesListingPage() {
  const services = useAppStore((s) => s.services);
  const vendors = useAppStore((s) => s.vendors);
  const selectedLocality = useAppStore((s) => s.selectedLocality);

  const [categoryFilter, setCategoryFilter] = React.useState<string>("all");
  const [localityFilter, setLocalityFilter] = React.useState<string>("all");
  const [minRating, setMinRating] = React.useState<number>(0);
  const [homeVisitOnly, setHomeVisitOnly] = React.useState(false);
  const [maxPrice, setMaxPrice] = React.useState<number>(5000);
  const [sortBy, setSortBy] = React.useState<"recommended" | "rating" | "price_asc">("recommended");
  const [viewMode, setViewMode] = React.useState<"list" | "map">("list");
  const [selectedMapVendorId, setSelectedMapVendorId] = React.useState<string | undefined>();

  const proposalServices = services.filter((s) => s.inProposal && s.active);
  const roadmapServices = services.filter((s) => s.isRoadmap && s.active);

  const filteredVendors = React.useMemo(() => {
    const active = vendors.filter((v) => v.status === "active");
    return active
      .filter((v) => {
        if (
          categoryFilter !== "all" &&
          !v.categories.includes(categoryFilter as ServiceSlug)
        ) {
          return false;
        }
        if (localityFilter !== "all" && v.locality !== localityFilter) {
          return false;
        }
        if (v.rating < minRating) return false;
        if (homeVisitOnly && !v.homeVisitSupported) return false;
        const minPkg = v.packages.length
          ? Math.min(...v.packages.map((p) => p.price))
          : 500;
        if (minPkg > maxPrice) return false;
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return b.rating - a.rating;
        if (sortBy === "price_asc") {
          const ap = a.packages[0]?.price ?? 9999;
          const bp = b.packages[0]?.price ?? 9999;
          return ap - bp;
        }
        const aLoc = a.locality === selectedLocality ? 1 : 0;
        const bLoc = b.locality === selectedLocality ? 1 : 0;
        if (aLoc !== bLoc) return bLoc - aLoc;
        return b.rating - a.rating;
      });
  }, [
    vendors,
    categoryFilter,
    localityFilter,
    minRating,
    homeVisitOnly,
    maxPrice,
    sortBy,
    selectedLocality,
  ]);

  return (
    <div className="space-y-5 px-4 pt-4 pb-6 @lg:px-0">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#262324]">
            Pet Services & Providers
          </h1>
          <p className="text-xs text-stone-500">
            {filteredVendors.length} verified providers across Thane & Mumbai
          </p>
        </div>

        {/* List / Map Toggle */}
        <div className="inline-flex rounded-xl border border-[#E8E2D9] bg-white p-1">
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "list"
                ? "bg-[#007A9E] text-white"
                : "text-stone-600 hover:bg-stone-50"
            }`}
          >
            <List className="h-3.5 w-3.5" /> List
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "map"
                ? "bg-[#007A9E] text-white"
                : "text-stone-600 hover:bg-stone-50"
            }`}
          >
            <MapIcon className="h-3.5 w-3.5" /> Map View
          </button>
        </div>
      </div>

      {/* Category Quick Scroll Chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setCategoryFilter("all")}
          className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
            categoryFilter === "all"
              ? "bg-[#373334] text-white"
              : "border border-[#E8E2D9] bg-white text-stone-700"
          }`}
        >
          All Services
        </button>
        {proposalServices.map((srv) => (
          <button
            key={srv.id}
            type="button"
            onClick={() => setCategoryFilter(srv.slug)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
              categoryFilter === srv.slug
                ? "bg-[#007A9E] text-white"
                : "border border-[#E8E2D9] bg-white text-stone-700 hover:bg-[#E6F8FD]"
            }`}
          >
            {srv.shortName}
          </button>
        ))}
      </div>

      {/* Filters Row */}
      <Card className="p-3.5 space-y-3">
        <div className="grid grid-cols-2 gap-2.5 @lg:grid-cols-4">
          <Select
            aria-label="Filter by locality"
            value={localityFilter}
            onChange={(e) => setLocalityFilter(e.target.value)}
            className="min-h-[38px] text-xs"
          >
            <option value="all">All Localities</option>
            {LOCALITIES.map((l) => (
              <option key={l.name} value={l.name}>
                {l.name}
              </option>
            ))}
          </Select>

          <Select
            aria-label="Sort providers"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="min-h-[38px] text-xs"
          >
            <option value="recommended">Recommended</option>
            <option value="rating">Highest Rated</option>
            <option value="price_asc">Price: Low to High</option>
          </Select>

          <Select
            aria-label="Minimum rating"
            value={String(minRating)}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="min-h-[38px] text-xs"
          >
            <option value="0">Any Rating</option>
            <option value="4.5">4.5★ & up</option>
            <option value="4.8">4.8★ & up</option>
          </Select>

          <Select
            aria-label="Maximum starting price"
            value={String(maxPrice)}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="min-h-[38px] text-xs"
          >
            <option value="5000">Any Budget</option>
            <option value="1000">Under ₹1,000</option>
            <option value="2000">Under ₹2,000</option>
          </Select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <label className="inline-flex items-center gap-2 font-medium text-stone-700 cursor-pointer">
            <input
              type="checkbox"
              checked={homeVisitOnly}
              onChange={(e) => setHomeVisitOnly(e.target.checked)}
              className="h-4 w-4 rounded accent-[#007A9E]"
            />
            Home visit available
          </label>
          <span className="text-[11px] text-stone-500">
            Slot availability verified today
          </span>
        </div>
      </Card>

      {/* Map View */}
      {viewMode === "map" && (
        <MapPlaceholder
          vendors={filteredVendors}
          selectedVendorId={selectedMapVendorId}
          onSelectVendor={(v) => setSelectedMapVendorId(v.id)}
        />
      )}

      {/* Vendor List */}
      {filteredVendors.length === 0 ? (
        <EmptyState
          title="No matching providers found"
          description="Try widening your locality or budget filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 @lg:grid-cols-2">
          {filteredVendors.map((v) => {
            const minPrice = v.packages.length
              ? Math.min(...v.packages.map((p) => p.price))
              : undefined;
            return (
              <Card key={v.id} className="p-4 flex flex-col justify-between gap-3">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF4E6] text-xl">
                        {v.badgeEmoji}
                      </span>
                      <div className="min-w-0">
                        <h2 className="truncate text-sm font-bold text-[#262324]">
                          {v.name}
                        </h2>
                        <p className="truncate text-xs text-stone-500">
                          {v.locality} • {v.workingHours.split("(")[0].trim()}
                        </p>
                      </div>
                    </div>
                    <Badge variant="orange" className="shrink-0">
                      <Star className="h-3 w-3 fill-[#F89733] text-[#F89733]" />
                      {v.rating}
                    </Badge>
                  </div>

                  <p className="text-xs text-stone-600">{v.tagline}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {v.categories.map((cat) => (
                      <Badge key={cat} variant="cyan" className="capitalize">
                        {cat.replace("-", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#E8E2D9] pt-3">
                  <div className="text-xs">
                    {minPrice ? (
                      <>
                        <span className="text-stone-500">Starts at </span>
                        <span className="font-bold text-[#262324]">
                          {formatINR(minPrice)}
                        </span>
                      </>
                    ) : (
                      <span className="text-stone-500">Product Store</span>
                    )}
                  </div>
                  <Link
                    href={`/vendors/${v.id}`}
                    className="inline-flex min-h-[38px] items-center rounded-xl bg-[#007A9E] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#006380]"
                  >
                    View & Book
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Roadmap Directories */}
      <div className="pt-2 space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-stone-500">
          Additional Directories (Enquiry Only)
        </p>
        <div className="flex flex-wrap gap-2">
          {roadmapServices.map((r) => (
            <Link
              key={r.id}
              href={`/directory/${r.slug}`}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8E2D9] bg-white px-3 py-1.5 text-xs font-semibold text-[#262324] hover:border-[#007A9E]"
            >
              <span>{r.shortName}</span>
              <Badge variant="muted" className="text-[10px] px-1.5 py-0">
                Roadmap
              </Badge>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

