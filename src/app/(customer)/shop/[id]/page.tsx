"use client";

import * as React from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Check, ShoppingBag, Store, Truck } from "lucide-react";
import { useAppStore, type CartItem } from "@/store/useAppStore";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { PriceDisplay } from "@/components/shared/PriceDisplay";
import { PetIllustration } from "@/components/shared/PetArtwork";

export default function ProductDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const products = useAppStore((s) => s.products);
  const addToCart = useAppStore((s) => s.addToCart);
  const replaceCartWithItem = useAppStore((s) => s.replaceCartWithItem);
  const pushToast = useAppStore((s) => s.pushToast);

  const product = products.find((p) => p.id === params.id);
  const [variantId, setVariantId] = React.useState(product?.variants[0]?.id || "");
  const [fulfillment, setFulfillment] = React.useState<"delivery" | "pickup">("delivery");
  const [qty, setQty] = React.useState(1);
  const [conflictVendor, setConflictVendor] = React.useState<string | null>(null);
  const [pendingItem, setPendingItem] = React.useState<CartItem | null>(null);

  if (!product) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm font-semibold">Product not found.</p>
        <Button onClick={() => router.push("/shop")}>Back to Shop</Button>
      </div>
    );
  }

  const activeVariant =
    product.variants.find((v) => v.id === variantId) || product.variants[0];

  const handleAdd = () => {
    if (!activeVariant || activeVariant.stock <= 0) return;
    const item: CartItem = {
      productId: product.id,
      productName: product.name,
      vendorId: product.vendorId,
      vendorName: product.vendorName,
      variantId: activeVariant.id,
      variantLabel: activeVariant.label,
      unitPrice: activeVariant.sellingPrice,
      mrp: activeVariant.mrp,
      quantity: qty,
      deliveryAvailable: product.deliveryAvailable,
      pickupAvailable: product.pickupAvailable,
    };
    const res = addToCart(item);
    if (!res.ok) {
      setConflictVendor(res.conflictVendorName);
      setPendingItem(item);
      return;
    }
    pushToast({
      title: "Added to cart",
      description: `${product.name} (${activeVariant.label})`,
      tone: "success",
    });
  };

  return (
    <div className="space-y-4 px-4 pt-3 pb-8 @lg:px-0">
      <button
        type="button"
        onClick={() => router.back()}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Shop
      </button>

      <Card className="overflow-hidden">
        <div
          className={`flex h-44 items-center justify-center bg-gradient-to-br ${product.accentGradient} p-6 relative`}
        >
          <PetIllustration species={product.petType} className="h-24 w-24 shadow-sm" />
          <Badge variant="outline" className="absolute left-4 top-4 bg-white/90">
            {product.brand}
          </Badge>
          <Badge
            variant={activeVariant.stock > 4 ? "green" : "orange"}
            className="absolute right-4 top-4"
          >
            {activeVariant.stock > 0
              ? `${activeVariant.stock} in stock`
              : "Out of stock"}
          </Badge>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#007A9E]">
              Sold by {product.vendorName}
            </p>
            <h1 className="mt-1 text-lg font-extrabold text-[#262324]">{product.name}</h1>
            <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
              {product.description}
            </p>
          </div>

          <PriceDisplay
            price={activeVariant.sellingPrice}
            mrp={activeVariant.mrp}
            size="lg"
          />

          {/* Variant Selector */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#262324]">Select Pack / Size</p>
            <div className="flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setVariantId(v.id)}
                  className={`min-h-[40px] rounded-xl border px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                    activeVariant.id === v.id
                      ? "border-[#007A9E] bg-[#E6F8FD] text-[#005B75]"
                      : "border-[#E8E2D9] bg-white text-stone-700"
                  }`}
                >
                  {v.label} • ₹{v.sellingPrice}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery vs Pickup */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFulfillment("delivery")}
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer ${
                fulfillment === "delivery"
                  ? "border-[#007A9E] bg-[#E6F8FD]/50 text-[#005B75]"
                  : "border-[#E8E2D9]"
              }`}
            >
              <Truck className="h-4 w-4" /> Home Delivery
            </button>
            <button
              type="button"
              onClick={() => setFulfillment("pickup")}
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs font-semibold cursor-pointer ${
                fulfillment === "pickup"
                  ? "border-[#007A9E] bg-[#E6F8FD]/50 text-[#005B75]"
                  : "border-[#E8E2D9]"
              }`}
            >
              <Store className="h-4 w-4" /> Store Pickup
            </button>
          </div>

          {/* Qty + Add */}
          <div className="flex items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-xl border border-[#E8E2D9] bg-white">
              <button
                type="button"
                onClick={() => setQty(Math.max(1, qty - 1))}
                className="h-11 w-10 text-base font-bold cursor-pointer"
              >
                -
              </button>
              <span className="w-8 text-center text-sm font-bold">{qty}</span>
              <button
                type="button"
                onClick={() => setQty(Math.min(activeVariant.stock, qty + 1))}
                className="h-11 w-10 text-base font-bold cursor-pointer"
              >
                +
              </button>
            </div>
            <Button
              size="lg"
              className="flex-1"
              disabled={activeVariant.stock <= 0}
              onClick={handleAdd}
            >
              <ShoppingBag className="h-4 w-4" /> Add to Cart
            </Button>
          </div>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => router.push("/cart")}
          >
            Go to Cart & Checkout
          </Button>
        </div>
      </Card>

      {/* Single-Vendor Cart Rule Modal */}
      <Modal
        open={Boolean(conflictVendor)}
        onClose={() => setConflictVendor(null)}
        title="Single-Vendor Cart Rule"
        subtitle="Fast direct-from-store dispatch"
      >
        <div className="space-y-4 text-xs text-stone-700">
          <p className="leading-relaxed">
            Your cart currently has items from <strong>{conflictVendor}</strong>. Each order on MyMrSam 2.0 is packed and dispatched directly by one partner (here, <strong>{product.vendorName}</strong>) so chilled treats, fresh bakes & supplies stay accurate.
          </p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => setConflictVendor(null)}
            >
              Keep {conflictVendor} Cart
            </Button>
            <Button
              variant="orange"
              className="flex-1"
              onClick={() => {
                if (pendingItem) {
                  replaceCartWithItem(pendingItem);
                  pushToast({
                    title: `Switched cart to ${product.vendorName}`,
                    description: `${pendingItem.productName} added.`,
                    tone: "success",
                  });
                }
                setConflictVendor(null);
              }}
            >
              <Check className="h-4 w-4" /> Clear Cart & Add Item
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

