"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  ChevronRight,
  Heart,
  MapPin,
  Search,
  Sparkles,
  Star,
  Tag,
} from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { LOCALITIES } from "@/mock/locations";
import { api } from "@/lib/api";
import { formatINR } from "@/lib/formatters";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/modal";
import { ServiceIcon } from "@/components/shared/ServiceIcon";
import { PriceDisplay } from "@/components/shared/PriceDisplay";
import { PetIllustration } from "@/components/shared/PetArtwork";
import type { Vendor } from "@/mock/types";

export default function CustomerHomePage() {
  const selectedLocality = useAppStore((s) => s.selectedLocality);
  const setSelectedLocality = useAppStore((s) => s.setSelectedLocality);
  const services = useAppStore((s) => s.services);
  const vendors = useAppStore((s) => s.vendors);
  const products = useAppStore((s) => s.products);
  const recentlyViewedIds = useAppStore((s) => s.recentlyViewedVendorIds);
  const customers = useAppStore((s) => s.customers);
  const activeCustomerId = useAppStore((s) => s.activeCustomerId);
  const notifications = useAppStore((s) => s.notifications);
  const wishlistProductIds = useAppStore((s) => s.wishlistProductIds);
  const toggleWishlistProduct = useAppStore((s) => s.toggleWishlistProduct);
  const pushToast = useAppStore((s) => s.pushToast);

  const [query, setQuery] = React.useState("");
  const [loadingNearby, setLoadingNearby] = React.useState(false);
  const [nearbyVendors, setNearbyVendors] = React.useState<Vendor[]>(() =>
    vendors.filter((v) => v.status === "active")
  );

  const activeCustomer =
    customers.find((c) => c.id === activeCustomerId) || customers[0];

  const unreadCount = notifications.filter(
    (n) => (n.audience === "customer" || n.audience === "all") && !n.read
  ).length;

  React.useEffect(() => {
    let alive = true;
    api.listVendors().then((list) => {
      if (!alive) return;
      const sorted = [...list].sort((a, b) => {
        const aLocal = a.locality === selectedLocality ? 1 : 0;
        const bLocal = b.locality === selectedLocality ? 1 : 0;
        if (aLocal !== bLocal) return bLocal - aLocal;
        return b.rating - a.rating;
      });
      setNearbyVendors(sorted);
      setLoadingNearby(false);
    });
    return () => {
      alive = false;
    };
  }, [selectedLocality, vendors]);

  const handleLocalityChange = (nextLoc: typeof selectedLocality) => {
    setLoadingNearby(true);
    setSelectedLocality(nextLoc);
  };

  // 9 proposal services — NO scope badges shown to customers
  const proposalServices = services.filter((s) => s.active && s.inProposal);
  // 7 roadmap directories
  const roadmapServices = services.filter((s) => s.active && s.isRoadmap);

  const trimmedQuery = query.trim().toLowerCase();
  const matchingVendors = trimmedQuery
    ? vendors.filter(
        (v) =>
          v.status === "active" &&
          (v.name.toLowerCase().includes(trimmedQuery) ||
            v.locality.toLowerCase().includes(trimmedQuery) ||
            v.categories.some((c) => c.includes(trimmedQuery)))
      )
    : [];
  const matchingProducts = trimmedQuery
    ? products.filter(
        (p) =>
          p.status === "approved" &&
          (p.name.toLowerCase().includes(trimmedQuery) ||
            p.brand.toLowerCase().includes(trimmedQuery))
      )
    : [];

  const recentlyViewed = recentlyViewedIds
    .map((id) => vendors.find((v) => v.id === id && v.status === "active"))
    .filter((v): v is Vendor => Boolean(v));

  const featuredProducts = products
    .filter((p) => p.status === "approved")
    .slice(0, 6);

  return (
    <div className="space-y-6 px-4 pt-3 pb-6 @lg:px-0">
      {/* Top Location & Account Strip */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#E6F8FD] text-[#007A9E]">
            <MapPin className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <label
              htmlFor="home-locality-select"
              className="block text-[10px] font-semibold uppercase tracking-wider text-stone-500"
            >
              Serving Location
            </label>
            <select
              id="home-locality-select"
              value={selectedLocality}
              onChange={(e) => handleLocalityChange(e.target.value as typeof selectedLocality)}
              className="bg-transparent text-sm font-bold text-[#262324] focus:outline-none cursor-pointer"
            >
              {LOCALITIES.map((loc) => (
                <option key={loc.name} value={loc.name}>
                  {loc.name}, {loc.city}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/profile#notifications"
            aria-label="Notifications"
            className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-[#E8E2D9] bg-white text-[#262324] hover:bg-stone-50"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#F89733]" />
            )}
          </Link>
          <Link
            href="/auth"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border border-[#E8E2D9] bg-white px-3 text-xs font-semibold text-[#262324] hover:bg-stone-50"
          >
            <span className="h-2 w-2 rounded-full bg-[#93C849]" />
            <span className="max-w-[82px] truncate">{activeCustomer?.name.split(" ")[0]}</span>
          </Link>
        </div>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search grooming, Dr Chariar, aquarium, treats..."
          aria-label="Search services, vendors, and products"
          className="min-h-[46px] w-full rounded-2xl border border-[#E8E2D9] bg-white pl-10 pr-4 text-sm text-[#262324] shadow-xs placeholder:text-stone-400 focus:border-[#007A9E] focus:outline-none focus:ring-2 focus:ring-[#0FBAE5]/25"
        />
      </div>

      {/* Live Search Results Overlay Panel */}
      {trimmedQuery && (
        <Card className="p-4 border-[#0FBAE5]/40 bg-[#E6F8FD]/30 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#005B75]">
              Results for &ldquo;{query}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs font-semibold text-[#007A9E] cursor-pointer"
            >
              Clear
            </button>
          </div>
          {matchingVendors.length === 0 && matchingProducts.length === 0 ? (
            <p className="text-xs text-stone-600">
              No direct match found. Try &ldquo;Kross Paaws&rdquo;, &ldquo;Aquarium&rdquo;, or &ldquo;Royal Canin&rdquo;.
            </p>
          ) : (
            <div className="space-y-2">
              {matchingVendors.slice(0, 4).map((v) => (
                <Link
                  key={v.id}
                  href={`/vendors/${v.id}`}
                  className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-[#E8E2D9] hover:border-[#007A9E]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#262324]">
                      {v.badgeEmoji} {v.name}
                    </p>
                    <p className="text-[11px] text-stone-500">
                      {v.locality} • {v.categories.join(", ")}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-stone-400" />
                </Link>
              ))}
              {matchingProducts.slice(0, 3).map((p) => (
                <Link
                  key={p.id}
                  href={`/shop/${p.id}`}
                  className="flex items-center justify-between rounded-xl bg-white p-2.5 border border-[#E8E2D9] hover:border-[#007A9E]"
                >
                  <div>
                    <p className="text-xs font-bold text-[#262324]">{p.name}</p>
                    <p className="text-[11px] text-stone-500">
                      Shop • {p.vendorName} • {formatINR(p.variants[0]?.sellingPrice || 0)}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-stone-400" />
                </Link>
              ))}
            </div>
          )}
        </Card>
      )}

      {/* Promo Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#007A9E] via-[#0FBAE5] to-[#F89733] p-5 text-white shadow-md">
        <div className="relative z-10 flex flex-col gap-3 @lg:flex-row @lg:items-center @lg:justify-between">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold backdrop-blur">
              <Sparkles className="h-3 w-3" /> Thane & Mumbai Special
            </span>
            <h1 className="text-xl font-extrabold tracking-tight">
              Up to 20% off grooming
            </h1>
            <p className="text-xs text-white/95 max-w-md">
              Book at-home mobile vans or Kross Paaws spa studios using code{" "}
              <strong className="rounded bg-black/25 px-1.5 py-0.5 font-mono">
                PAWS20
              </strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText("PAWS20");
                pushToast({
                  title: "Copied PAWS20",
                  description: "Apply at Grooming checkout for 20% off!",
                  tone: "success",
                });
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-white/20 px-3 py-2 text-xs font-bold text-white backdrop-blur hover:bg-white/30 cursor-pointer"
            >
              <Tag className="h-3.5 w-3.5" /> Copy PAWS20
            </button>
            <Link
              href="/book/grooming?coupon=PAWS20"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#262324] px-4 py-2 text-xs font-bold text-white hover:bg-black"
            >
              Book Now <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Core 9 Services Grid (No scope tags shown to customers!) */}
      <section aria-labelledby="core-services-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="core-services-heading"
              className="text-base font-bold text-[#262324]"
            >
              Book Pet Care Services
            </h2>
            <p className="text-xs text-stone-500">
              Verified specialists in {selectedLocality} & Mumbai
            </p>
          </div>
          <Link
            href="/services"
            className="text-xs font-bold text-[#007A9E] hover:underline"
          >
            All Vendors →
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-2.5 @md:grid-cols-4 @lg:grid-cols-5">
          {proposalServices.map((srv) => (
            <Link
              key={srv.id}
              href={srv.bookRoute || `/services/${srv.slug}`}
              className="group flex flex-col items-center justify-between rounded-2xl border border-[#E8E2D9] bg-white p-3 text-center shadow-2xs transition hover:-translate-y-0.5 hover:border-[#0FBAE5] hover:shadow-md min-h-[104px]"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl ${srv.accentBg} ${srv.accentText} transition group-hover:scale-105`}
              >
                <ServiceIcon name={srv.iconName} className="h-5 w-5" />
              </div>
              <div className="mt-2">
                <p className="text-xs font-bold leading-tight text-[#262324]">
                  {srv.shortName}
                </p>
                {srv.startingPrice && (
                  <p className="mt-0.5 text-[10px] font-medium text-stone-500">
                    From {formatINR(srv.startingPrice)}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Top-Rated Nearby Vendors */}
      <section aria-labelledby="nearby-vendors-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="nearby-vendors-heading"
              className="text-base font-bold text-[#262324]"
            >
              Top-Rated Near {selectedLocality}
            </h2>
            <p className="text-xs text-stone-500">
              Trusted clinics, groomers, photographers & aquarists
            </p>
          </div>
          <Link
            href="/services"
            className="text-xs font-bold text-[#007A9E] hover:underline"
          >
            Explore Map →
          </Link>
        </div>

        {loadingNearby ? (
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-36 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 @md:grid-cols-2 @lg:grid-cols-3">
            {nearbyVendors.slice(0, 6).map((v) => (
              <Link key={v.id} href={`/vendors/${v.id}`}>
                <Card className="h-full overflow-hidden transition hover:border-[#0FBAE5] hover:shadow-md">
                  <div className={`bg-gradient-to-r ${v.heroGradient} px-4 py-3 flex items-center justify-between`}>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-xs">
                        {v.badgeEmoji}
                      </span>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-[#262324]">
                          {v.name}
                        </h3>
                        <p className="truncate text-[11px] font-medium text-stone-600">
                          {v.locality}
                        </p>
                      </div>
                    </div>
                    <Badge variant="orange" className="shrink-0">
                      <Star className="h-3 w-3 fill-[#F89733] text-[#F89733]" />
                      {v.rating} ({v.reviewCount})
                    </Badge>
                  </div>
                  <div className="p-3.5 space-y-2">
                    <p className="line-clamp-2 text-xs text-stone-600">{v.tagline}</p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {v.homeVisitSupported && (
                        <Badge variant="cyan">Home Visit</Badge>
                      )}
                      {v.studioVisitSupported && (
                        <Badge variant="green">Studio / Clinic</Badge>
                      )}
                      {v.businessType === "product_seller" && (
                        <Badge variant="muted">Shop Store</Badge>
                      )}
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Shop Strip */}
      <section aria-labelledby="shop-strip-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="shop-strip-heading"
              className="text-base font-bold text-[#262324]"
            >
              MyMrSam Pet Shop
            </h2>
            <p className="text-xs text-stone-500">
              Artisan bakery, kibble, aquarium care & grooming kits
            </p>
          </div>
          <Link href="/shop" className="text-xs font-bold text-[#007A9E] hover:underline">
            View All 30+ →
          </Link>
        </div>

        <div className="flex gap-3 overflow-x-auto pb-2 @lg:grid @lg:grid-cols-3 @lg:overflow-visible">
          {featuredProducts.map((prod) => {
            const firstVar = prod.variants[0];
            const wishlisted = wishlistProductIds.includes(prod.id);
            return (
              <Link
                key={prod.id}
                href={`/shop/${prod.id}`}
                className="w-56 shrink-0 @lg:w-auto"
              >
                <Card className="h-full p-3.5 transition hover:border-[#0FBAE5] hover:shadow-md flex flex-col justify-between">
                  <div>
                    <div
                      className={`relative mb-3 flex h-24 items-center justify-between rounded-xl bg-gradient-to-br ${prod.accentGradient} px-4`}
                    >
                      <PetIllustration species={prod.petType} className="h-14 w-14" />
                      <div className="flex flex-col items-end justify-between h-full py-2">
                        <button
                          type="button"
                          aria-label={
                            wishlisted
                              ? `Remove ${prod.name} from wishlist`
                              : `Save ${prod.name} to wishlist`
                          }
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const added = toggleWishlistProduct(prod.id);
                            pushToast({
                              title: added ? "Saved to Wishlist" : "Removed from Wishlist",
                              description: prod.name,
                              tone: added ? "success" : "info",
                            });
                          }}
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 shadow-xs cursor-pointer"
                        >
                          <Heart
                            className={`h-3.5 w-3.5 ${
                              wishlisted ? "fill-rose-500 text-rose-500" : "text-stone-400"
                            }`}
                          />
                        </button>
                        <Badge variant="outline" className="text-[10px]">
                          {prod.brand}
                        </Badge>
                      </div>
                    </div>
                    <p className="line-clamp-2 text-xs font-bold text-[#262324]">
                      {prod.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-stone-500 truncate">
                      by {prod.vendorName}
                    </p>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between">
                    <PriceDisplay
                      price={firstVar.sellingPrice}
                      mrp={firstVar.mrp}
                      size="sm"
                    />
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <section aria-labelledby="recent-heading" className="space-y-2.5">
          <h2 id="recent-heading" className="text-sm font-bold text-[#262324]">
            Recently Viewed
          </h2>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {recentlyViewed.map((v) => (
              <Link
                key={v.id}
                href={`/vendors/${v.id}`}
                className="flex shrink-0 items-center gap-2.5 rounded-2xl border border-[#E8E2D9] bg-white px-3.5 py-2.5 hover:border-[#007A9E]"
              >
                <span className="text-lg">{v.badgeEmoji}</span>
                <div>
                  <p className="text-xs font-bold text-[#262324]">{v.name}</p>
                  <p className="text-[10px] text-stone-500">{v.locality}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Out-of-Quote Roadmap Directories */}
      <section aria-labelledby="roadmap-dir-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2
              id="roadmap-dir-heading"
              className="text-sm font-bold text-[#262324]"
            >
              More Pet Directories
            </h2>
            <p className="text-[11px] text-stone-500">
              Browse community listings & send direct enquiries
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 @md:grid-cols-3 @lg:grid-cols-4">
          {roadmapServices.map((srv) => (
            <Link
              key={srv.id}
              href={`/directory/${srv.slug}`}
              className="flex items-start justify-between gap-2 rounded-2xl border border-[#E8E2D9] bg-white p-3 hover:border-[#007A9E] transition"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <ServiceIcon name={srv.iconName} className="h-4 w-4 text-stone-600 shrink-0" />
                  <p className="truncate text-xs font-bold text-[#262324]">
                    {srv.shortName}
                  </p>
                </div>
                <p className="mt-1 line-clamp-1 text-[10px] text-stone-500">
                  Directory & enquiry
                </p>
              </div>
              <Badge variant="muted" className="shrink-0 text-[10px] px-2 py-0">
                Roadmap
              </Badge>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

