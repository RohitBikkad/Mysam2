"use client";

import * as React from "react";
import Link from "next/link";
import { Heart, Search, ShoppingBag, Star } from "lucide-react";
import { useAppStore } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PriceDisplay } from "@/components/shared/PriceDisplay";
import { PetIllustration, EmptyState } from "@/components/shared/PetArtwork";

const PET_TABS = [
  { id: "all", label: "All Pets" },
  { id: "dog", label: "Dogs" },
  { id: "cat", label: "Cats" },
  { id: "bird", label: "Birds" },
  { id: "fish", label: "Fish" },
  { id: "wishlist", label: "Saved Wishlist" },
] as const;

export default function ShopPage() {
  const products = useAppStore((s) => s.products);
  const cart = useAppStore((s) => s.cart);
  const wishlistProductIds = useAppStore((s) => s.wishlistProductIds);
  const toggleWishlistProduct = useAppStore((s) => s.toggleWishlistProduct);
  const pushToast = useAppStore((s) => s.pushToast);

  const [petType, setPetType] = React.useState<string>("all");
  const [brand, setBrand] = React.useState<string>("all");
  const [query, setQuery] = React.useState("");

  const approvedProducts = products.filter((p) => p.status === "approved");
  const brands = Array.from(new Set(approvedProducts.map((p) => p.brand)));
  const cartCount = cart.reduce((acc, c) => acc + c.quantity, 0);
  const cartVendorCount = new Set(cart.map((c) => c.vendorId)).size;
  const savedCount = approvedProducts.filter((p) =>
    wishlistProductIds.includes(p.id)
  ).length;

  const filtered = approvedProducts.filter((p) => {
    if (petType === "wishlist" && !wishlistProductIds.includes(p.id)) {
      return false;
    }
    if (petType !== "all" && petType !== "wishlist" && p.petType !== petType) {
      return false;
    }
    if (brand !== "all" && p.brand !== brand) return false;
    if (
      query.trim() &&
      !p.name.toLowerCase().includes(query.toLowerCase()) &&
      !p.brand.toLowerCase().includes(query.toLowerCase()) &&
      !p.vendorName.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-[#262324]">MyMrSam Pet Shop</h1>
          <p className="text-xs text-stone-500">
            {approvedProducts.length} curated items from Thane & Mumbai partners
          </p>
        </div>
        <Link
          href="/cart"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#007A9E] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#006380]"
        >
          <ShoppingBag className="h-4 w-4" /> Cart ({cartCount})
        </Link>
      </div>

      {/* Multi-vendor cart status banner */}
      {cart.length > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#0FBAE5]/40 bg-[#E6F8FD]/70 px-3.5 py-2.5 text-xs">
          <p className="font-medium text-[#005B75]">
            {cartVendorCount > 1 ? (
              <>
                Shopping from <strong>{cartVendorCount} stores</strong> — pay once, split automatically per vendor.
              </>
            ) : (
              <>
                <strong>{cartCount} item(s)</strong> from <strong>{cart[0].vendorName}</strong> — add from any other store too!
              </>
            )}
          </p>
          <Link href="/cart" className="shrink-0 font-bold text-[#007A9E] underline">
            Checkout
          </Link>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search food, barkday cakes, shampoo, aquarium..."
          className="min-h-[44px] w-full rounded-2xl border border-[#E8E2D9] bg-white pl-10 pr-4 text-sm focus:border-[#007A9E] focus:outline-none"
        />
      </div>

      {/* Pet Type & Wishlist Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {PET_TABS.map((t) => {
          const isWishlist = t.id === "wishlist";
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setPetType(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition cursor-pointer ${
                petType === t.id
                  ? isWishlist
                    ? "bg-rose-600 text-white"
                    : "bg-[#373334] text-white"
                  : "border border-[#E8E2D9] bg-white text-stone-700"
              }`}
            >
              {isWishlist && (
                <Heart
                  className={`h-3.5 w-3.5 ${
                    petType === t.id ? "fill-white" : "text-rose-500 fill-rose-500"
                  }`}
                />
              )}
              <span>
                {t.label}
                {isWishlist ? ` (${savedCount})` : ""}
              </span>
            </button>
          );
        })}
      </div>

      {/* Brand Pills */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setBrand("all")}
          className={`shrink-0 rounded-xl px-3 py-1 text-[11px] font-semibold cursor-pointer ${
            brand === "all"
              ? "bg-[#F89733] text-[#262324]"
              : "bg-[#F5F2EC] text-stone-600"
          }`}
        >
          All Brands
        </button>
        {brands.map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => setBrand(b)}
            className={`shrink-0 rounded-xl px-3 py-1 text-[11px] font-semibold cursor-pointer ${
              brand === b
                ? "bg-[#F89733] text-[#262324]"
                : "bg-[#F5F2EC] text-stone-600 hover:bg-stone-200/70"
            }`}
          >
            {b}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          title={
            petType === "wishlist"
              ? "Your wishlist is empty"
              : "No products match those filters"
          }
          description={
            petType === "wishlist"
              ? "Tap the heart icon on any product to save it for later."
              : "Clear your brand or pet-type filter to view all items."
          }
        />
      ) : (
        <div className="grid grid-cols-2 gap-3 @lg:grid-cols-3">
          {filtered.map((p) => {
            const v = p.variants[0];
            const totalStock = p.variants.reduce((acc, x) => acc + x.stock, 0);
            const wishlisted = wishlistProductIds.includes(p.id);

            return (
              <Link key={p.id} href={`/shop/${p.id}`}>
                <Card className="h-full p-3 flex flex-col justify-between transition hover:border-[#0FBAE5] hover:shadow-md relative">
                  <div>
                    <div
                      className={`relative mb-2.5 flex h-24 items-center justify-between rounded-xl bg-gradient-to-br ${p.accentGradient} p-3`}
                    >
                      <PetIllustration species={p.petType} className="h-12 w-12" />
                      <div className="flex flex-col items-end justify-between h-full">
                        <button
                          type="button"
                          aria-label={
                            wishlisted
                              ? `Remove ${p.name} from wishlist`
                              : `Save ${p.name} to wishlist`
                          }
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            const added = toggleWishlistProduct(p.id);
                            pushToast({
                              title: added ? "Saved to Wishlist" : "Removed from Wishlist",
                              description: p.name,
                              tone: added ? "success" : "info",
                            });
                          }}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-xs hover:scale-105 transition cursor-pointer"
                        >
                          <Heart
                            className={`h-4 w-4 ${
                              wishlisted
                                ? "fill-rose-500 text-rose-500"
                                : "text-stone-400"
                            }`}
                          />
                        </button>
                        <div className="text-right space-y-0.5">
                          <Badge variant="outline" className="text-[10px]">
                            {p.brand}
                          </Badge>
                          {totalStock <= 4 && (
                            <p className="text-[10px] font-bold text-rose-600">
                              Only {totalStock} left
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-[#007A9E]">
                      {p.category}
                    </p>
                    <h2 className="mt-0.5 line-clamp-2 text-xs font-bold text-[#262324]">
                      {p.name}
                    </h2>
                    <p className="mt-0.5 truncate text-[11px] text-stone-500">
                      {p.vendorName}
                    </p>
                  </div>

                  <div className="mt-2.5 pt-2 border-t border-[#E8E2D9] flex items-center justify-between gap-1">
                    <PriceDisplay
                      price={v?.sellingPrice || 0}
                      mrp={v?.mrp}
                      size="sm"
                    />
                    <span className="text-[11px] font-bold text-[#C25E00] shrink-0">
                      <Star className="inline h-3 w-3 fill-[#F89733] text-[#F89733]" />{" "}
                      {p.rating}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
